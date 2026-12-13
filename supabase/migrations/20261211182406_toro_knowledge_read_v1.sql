-- Candidate only. Apply atomically after independent review.
-- No table grants, role assignments, policies, source rows or legacy functions change.
-- The projection is curated reference data, never an authorization or execution grant.
BEGIN;
CREATE FUNCTION public.toro_knowledge_read_v1(
  p_org_id uuid,
  p_actor_id uuid,
  p_property_id uuid DEFAULT NULL,
  p_query text DEFAULT NULL,
  p_knowledge_key text DEFAULT NULL,
  p_limit integer DEFAULT 10
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_query text := nullif(btrim(p_query), '');
  v_key text := nullif(btrim(p_knowledge_key), '');
  v_limit integer := coalesce(p_limit, 10);
  v_detail boolean := nullif(btrim(p_knowledge_key), '') IS NOT NULL;
  v_body_limit integer;
  v_rows jsonb := '[]'::jsonb;
  v_properties jsonb;
  v_properties_more boolean := false;
  v_has_more boolean := false;
  v_row record;
  v_projection jsonb;
  v_ref jsonb;
  v_section jsonb;
  v_item jsonb;
  v_refs jsonb;
  v_sections jsonb;
  v_items jsonb;
  v_status text;
  v_projected_at text;
  v_ref_truncated boolean;
  v_content_truncated boolean;
  v_source_path text;
  v_fingerprint text;
  v_section_seen integer;
  v_item_seen integer;
BEGIN
  IF current_user <> 'authenticated' OR auth.uid() IS NULL
     OR p_actor_id IS DISTINCT FROM auth.uid() OR p_org_id IS NULL
     OR private.has_org_role(p_org_id, ARRAY['ADMIN','GERENCIA']::text[]) IS NOT TRUE
     OR NOT EXISTS (
       SELECT 1 FROM identity.organization_memberships m
       JOIN public.organizations o ON o.id=m.org_id
       WHERE m.org_id=p_org_id AND m.user_id=auth.uid()
         AND m.status='active' AND m.offboarded_at IS NULL
         AND m.joined_at <= statement_timestamp()
         AND o.status='active' AND o.deleted_at IS NULL
     )
  THEN
    RAISE EXCEPTION USING errcode='42501', message='Knowledge read unavailable';
  END IF;
  IF p_property_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.properties p
    WHERE p.id=p_property_id AND p.org_id=p_org_id
      AND p.status='active' AND p.deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION USING errcode='42501', message='Knowledge read unavailable';
  END IF;
  IF v_limit < 1 OR v_limit > 25 OR length(v_query) > 500 OR length(v_key) > 240
  THEN
    RAISE EXCEPTION USING errcode='22023', message='Knowledge read input invalid';
  END IF;
  v_body_limit := CASE WHEN v_detail THEN 20000 ELSE 1200 END;
  SELECT coalesce(jsonb_agg(jsonb_build_object('id',p.id,'orgId',p.org_id,'name',left(p.name,200)) ORDER BY p.name,p.id),'[]'::jsonb)
  INTO v_properties
  FROM (
    SELECT id,org_id,name FROM public.properties
    WHERE org_id=p_org_id AND status='active' AND deleted_at IS NULL
    ORDER BY name,id LIMIT 26
  ) p;
  IF jsonb_array_length(v_properties)>25 THEN
    v_properties_more := true;
    v_properties := v_properties - 25;
  END IF;

  FOR v_row IN
    WITH candidates AS MATERIALIZED (
      SELECT k.id,k.org_id,k.property_id,k.knowledge_key,k.knowledge_class,k.title,
        k.content_es,k.content_en,k.visibility,k.audience,k.verified_status,k.risk_level,
        k.requires_human_verification,k.effective_from,k.effective_to,k.last_verified,
        k.next_review,k.updated_at,k.source_system,k.source_table,k.source_record_id,
        k.structured_content->'knowledge_reader_projection_v1' AS projection,
        CASE WHEN jsonb_typeof(k.structured_content#>'{knowledge_reader_projection_v1,historicalReferences}')='array'
          AND octet_length((k.structured_content->'knowledge_reader_projection_v1')::text)<=65536
        THEN (
          SELECT coalesce(jsonb_object_agg(r.value->>'sourcePath',md5((k.structured_content->(r.value->>'sourcePath'))::text)),'{}'::jsonb)
          FROM jsonb_array_elements(CASE WHEN jsonb_typeof(k.structured_content#>'{knowledge_reader_projection_v1,historicalReferences}')='array'
              THEN k.structured_content#>'{knowledge_reader_projection_v1,historicalReferences}' ELSE '[]'::jsonb END) WITH ORDINALITY r(value,ord)
          WHERE r.ord<=4 AND jsonb_typeof(r.value)='object'
            AND (r.value->>'sourcePath') ~ '^[A-Za-z][A-Za-z0-9_]{0,159}$'
            AND r.value->>'sourcePath'<>'knowledge_reader_projection_v1'
        ) ELSE '{}'::jsonb END AS source_fingerprints
      FROM operations.knowledge_items k
      WHERE k.org_id=p_org_id AND k.property_id IS NOT DISTINCT FROM p_property_id
        AND k.active=true AND k.visibility IN ('internal','guest_safe')
        AND (v_key IS NULL OR k.knowledge_key=v_key)
    ), validated AS (
      SELECT c.*,
        coalesce(
          jsonb_typeof(c.projection)='object'
          AND octet_length(c.projection::text)<=65536
          AND c.projection->>'contract'='knowledge-reader-projection-v1'
          AND c.projection->>'orgId'=c.org_id::text
          AND c.projection ? 'propertyId'
          AND (c.projection->>'propertyId') IS NOT DISTINCT FROM c.property_id::text
          AND jsonb_typeof(c.projection->'projectedAt')='string'
          AND (c.projection->>'projectedAt') ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](\.[0-9]{1,6})?(Z|[+-]([01][0-9]|2[0-3]):[0-5][0-9])$'
          AND pg_catalog.pg_input_is_valid(c.projection->>'projectedAt','pg_catalog.timestamptz')
          AND jsonb_typeof(c.projection->'historicalReferences')='array'
          AND jsonb_array_length(CASE WHEN jsonb_typeof(c.projection->'historicalReferences')='array'
            THEN c.projection->'historicalReferences' ELSE '[]'::jsonb END) BETWEEN 1 AND 4
          AND NOT EXISTS (
            SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(c.projection->'historicalReferences')='array'
              THEN c.projection->'historicalReferences' ELSE '[]'::jsonb END) vr(value)
            WHERE jsonb_typeof(vr.value) IS DISTINCT FROM 'object'
              OR coalesce((vr.value->>'sourcePath') !~ '^[A-Za-z][A-Za-z0-9_]{0,159}$',true)
              OR coalesce((vr.value->>'sourceFingerprint') !~ '^[0-9a-f]{32}$',true)
              OR (c.source_fingerprints->>(vr.value->>'sourcePath')) IS DISTINCT FROM (vr.value->>'sourceFingerprint')
              OR jsonb_typeof(vr.value->'sections') IS DISTINCT FROM 'array'
              OR NOT EXISTS (
                SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(vr.value->'sections')='array'
                  THEN vr.value->'sections' ELSE '[]'::jsonb END) vs(value)
                WHERE jsonb_typeof(vs.value)='object' AND jsonb_typeof(vs.value->'title')='string'
                  AND EXISTS (SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(vs.value->'items')='array'
                    THEN vs.value->'items' ELSE '[]'::jsonb END) vi(value) WHERE jsonb_typeof(vi.value)='string')
              )
              OR (vr.value->'recordedAt' IS NOT NULL AND vr.value->'recordedAt'<>'null'::jsonb
                AND NOT coalesce(jsonb_typeof(vr.value->'recordedAt')='string'
                  AND (vr.value->>'recordedAt') ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](\.[0-9]{1,6})?(Z|[+-]([01][0-9]|2[0-3]):[0-5][0-9])$'
                  AND pg_catalog.pg_input_is_valid(vr.value->>'recordedAt','pg_catalog.timestamptz'),false))
          ),
          false
        ) AS projection_valid
      FROM candidates c
    )
    SELECT c.* FROM validated c
    WHERE v_query IS NULL
      OR strpos(lower(concat_ws(' ',c.title,c.knowledge_key,c.content_es,c.content_en)),lower(v_query))>0
      OR (
        c.projection_valid AND EXISTS (
          SELECT 1
          FROM jsonb_array_elements(CASE WHEN jsonb_typeof(c.projection->'historicalReferences')='array'
            THEN c.projection->'historicalReferences' ELSE '[]'::jsonb END) r(value)
          WHERE jsonb_typeof(r.value)='object'
            AND r.value->>'sourceFingerprint' ~ '^[0-9a-f]{32}$'
            AND c.source_fingerprints->>(r.value->>'sourcePath') = r.value->>'sourceFingerprint'
            AND EXISTS (
              SELECT 1
              FROM jsonb_array_elements(CASE WHEN jsonb_typeof(r.value->'sections')='array'
                THEN r.value->'sections' ELSE '[]'::jsonb END) s(value)
              WHERE jsonb_typeof(s.value)='object'
                AND (
                  (jsonb_typeof(s.value->'title')='string' AND strpos(lower(s.value->>'title'),lower(v_query))>0)
                  OR EXISTS (
                    SELECT 1
                    FROM jsonb_array_elements(CASE WHEN jsonb_typeof(s.value->'items')='array'
                      THEN s.value->'items' ELSE '[]'::jsonb END) i(value)
                    WHERE jsonb_typeof(i.value)='string'
                      AND strpos(lower(i.value#>>'{}'),lower(v_query))>0
                  )
                )
            )
        )
      )
    ORDER BY c.updated_at DESC,c.id
    LIMIT v_limit+1
  LOOP
    IF jsonb_array_length(v_rows)>=v_limit THEN
      v_has_more:=true;
      EXIT;
    END IF;
    v_projection:=v_row.projection;
    v_refs:='[]'::jsonb;
    v_projected_at:=NULL;
    v_status:=CASE WHEN v_projection IS NULL THEN 'absent' ELSE 'needs_review' END;
    IF v_row.projection_valid THEN
      v_status:='ready';
      v_projected_at:=left(v_projection->>'projectedAt',64);
      FOR v_ref IN SELECT value FROM jsonb_array_elements(v_projection->'historicalReferences')
      LOOP
        v_source_path:=v_ref->>'sourcePath';
        v_fingerprint:=v_ref->>'sourceFingerprint';
        IF jsonb_typeof(v_ref)<>'object'
          OR v_source_path IS NULL OR v_source_path !~ '^[A-Za-z][A-Za-z0-9_]{0,159}$'
          OR v_fingerprint IS NULL OR v_fingerprint !~ '^[0-9a-f]{32}$'
          OR (v_row.source_fingerprints->>v_source_path) IS DISTINCT FROM v_fingerprint
          OR jsonb_typeof(v_ref->'sections') IS DISTINCT FROM 'array'
        THEN
          v_status:='needs_review';
          CONTINUE;
        END IF;
        v_ref_truncated:=coalesce(v_ref->'contentTruncated'='true'::jsonb,false);
        v_sections:='[]'::jsonb;
        v_section_seen:=0;
        FOR v_section IN SELECT value FROM jsonb_array_elements(v_ref->'sections')
        LOOP
          v_section_seen:=v_section_seen+1;
          IF v_section_seen>8 THEN v_ref_truncated:=true; EXIT; END IF;
          IF jsonb_typeof(v_section)<>'object' OR jsonb_typeof(v_section->'title') IS DISTINCT FROM 'string'
            OR jsonb_typeof(v_section->'items') IS DISTINCT FROM 'array'
          THEN v_ref_truncated:=true; CONTINUE; END IF;
          IF length(v_section->>'title')>120 THEN v_ref_truncated:=true; END IF;
          v_items:='[]'::jsonb;
          v_item_seen:=0;
          FOR v_item IN SELECT value FROM jsonb_array_elements(v_section->'items')
          LOOP
            v_item_seen:=v_item_seen+1;
            IF v_item_seen>20 THEN v_ref_truncated:=true; EXIT; END IF;
            IF jsonb_typeof(v_item)<>'string' THEN v_ref_truncated:=true; CONTINUE; END IF;
            IF length(v_item#>>'{}')>500 THEN v_ref_truncated:=true; END IF;
            v_items:=v_items || jsonb_build_array(left(v_item#>>'{}',500));
          END LOOP;
          IF jsonb_array_length(v_items)>0 THEN
            v_sections:=v_sections || jsonb_build_array(jsonb_build_object('title',left(v_section->>'title',120),'items',v_items));
          END IF;
        END LOOP;
        IF jsonb_array_length(v_sections)=0 THEN v_status:='needs_review'; CONTINUE; END IF;
        v_refs:=v_refs || jsonb_build_array(jsonb_build_object(
          'sourcePath',v_source_path,'sourceFingerprint',v_fingerprint,
          'receiptKey',CASE WHEN jsonb_typeof(v_ref->'receiptKey')='string' THEN left(v_ref->>'receiptKey',160) ELSE NULL END,'recordedAt',CASE WHEN jsonb_typeof(v_ref->'recordedAt')='string' THEN left(v_ref->>'recordedAt',64) ELSE NULL END,
          'kind','historical_reference','status','historical_reference_needs_review',
          'runtimeEnabled',false,'sourceOfTruth',false,'requiresHumanVerification',true,
          'source',jsonb_build_object(
            'provider',CASE WHEN jsonb_typeof(v_ref#>'{source,provider}')='string' THEN left(v_ref#>>'{source,provider}',100) ELSE NULL END,
            'filename',CASE WHEN jsonb_typeof(v_ref#>'{source,filename}')='string' THEN left(v_ref#>>'{source,filename}',200) ELSE NULL END,
            'version',CASE WHEN jsonb_typeof(v_ref#>'{source,version}')='string' THEN left(v_ref#>>'{source,version}',100) ELSE NULL END,
            'date',CASE WHEN jsonb_typeof(v_ref#>'{source,date}')='string' THEN left(v_ref#>>'{source,date}',64) ELSE NULL END,
            'canonicalRelease',CASE WHEN jsonb_typeof(v_ref#>'{source,canonicalRelease}')='string' THEN left(v_ref#>>'{source,canonicalRelease}',160) ELSE NULL END
          ),
          'sections',v_sections,'contentTruncated',v_ref_truncated
        ));
      END LOOP;
      IF jsonb_array_length(v_refs)=0 THEN v_status:='needs_review'; END IF;
      IF v_status='needs_review' THEN v_refs:='[]'::jsonb; v_projected_at:=NULL; END IF;
    END IF;
    v_content_truncated:=coalesce(length(v_row.content_es)>v_body_limit,false)
      OR coalesce(length(v_row.content_en)>v_body_limit,false);
    v_rows:=v_rows || jsonb_build_array(jsonb_build_object(
      'id',v_row.id,'orgId',v_row.org_id,'propertyId',v_row.property_id,
      'knowledgeKey',v_row.knowledge_key,'knowledgeClass',v_row.knowledge_class,
      'title',left(v_row.title,300),'contentEs',left(v_row.content_es,v_body_limit),
      'contentEn',left(v_row.content_en,v_body_limit),'contentTruncated',v_content_truncated,
      'active',true,'visibility',v_row.visibility,
      'audience',(SELECT coalesce(jsonb_agg(left(a.audience,80)),'[]'::jsonb) FROM (SELECT unnest(v_row.audience) audience LIMIT 32)a),
      'verifiedStatus',v_row.verified_status,'riskLevel',v_row.risk_level,
      'requiresHumanVerification',v_row.requires_human_verification,
      'effectiveFrom',v_row.effective_from,'effectiveTo',v_row.effective_to,
      'lastVerified',v_row.last_verified,'nextReview',v_row.next_review,'updatedAt',v_row.updated_at,
      'source',jsonb_build_object('system',left(v_row.source_system,100),'table',left(v_row.source_table,200),'recordId',left(v_row.source_record_id,200)),
      'hasHistoricalReferences',jsonb_array_length(v_refs)>0,
      'historicalProjectionStatus',v_status,'historicalProjectedAt',v_projected_at,
      'historicalReferences',CASE WHEN v_detail THEN v_refs ELSE '[]'::jsonb END
    ));
  END LOOP;
  RETURN jsonb_build_object(
    'contract','toro-knowledge-read-v1','actorId',auth.uid(),'orgId',p_org_id,'propertyId',p_property_id,
    'generatedAt',statement_timestamp(),'mode',CASE WHEN v_detail THEN 'detail' ELSE 'catalog' END,
    'limit',v_limit,'hasMore',v_has_more,'properties',v_properties,'propertiesHasMore',v_properties_more,'rows',v_rows
  );
END;
$function$;
REVOKE ALL ON FUNCTION public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer) TO authenticated;
COMMENT ON FUNCTION public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer)
  IS 'Read-only scoped knowledge projection for current authenticated management. Invoker RLS preserved; curated historical references do not grant execution or inherit parent approval.';
COMMIT;
