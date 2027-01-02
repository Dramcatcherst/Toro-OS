-- R08. Extend only the existing administrative evidence writer for one reviewed batch.
-- The exact evidence body and originals stay in private custody.
DO $migration$
DECLARE
  writer regprocedure := 'private.toro_admit_evidence_v1(uuid,uuid,text,text,text,timestamptz,jsonb)'::regprocedure;
  ddl text := pg_get_functiondef(writer);
  body_hash text;
  anchor text := $a$ ELSE RAISE EXCEPTION 'Unsupported evidence capability' USING ERRCODE='22023';$a$;
  delta text := $d$ ELSIF p_kind='restaurant_pdf_evidence_r08' THEN
   -- Private documentary intake only. The payload fingerprint fixes all three originals.
   DECLARE
     item jsonb;
     proof jsonb;
     sample finance.evidence_documents%ROWTYPE;
     saved finance.evidence_documents%ROWTYPE;
     meta jsonb;
     hits integer;
     added_docs integer := 0;
     checked integer := 0;
     task_version timestamptz;
   BEGIN
     IF p_property IS NULL OR p_target_key IS DISTINCT FROM 'fnb_settlement_invoicing_sop_2026_09'
       OR p_evidence_key IS DISTINCT FROM 'TORO-PLAZA-20261231-R07-RESTAURANTE'
       OR encode(sha256(convert_to(p_payload::text,'UTF8')),'hex') <> 'efb1ef4378c73d758d97836be9ac43bbdbc8611c3c5d0eb83f1701444fbe68b9'
     THEN RAISE EXCEPTION 'Unreviewed restaurant PDF batch' USING ERRCODE='42501'; END IF;
     SELECT t.updated_at INTO STRICT task_version FROM operations.tasks t
       WHERE t.org_id=p_org AND t.property_id=p_property AND t.task_key=p_target_key AND t.active FOR SHARE;
     IF task_version IS DISTINCT FROM p_expected_updated_at THEN
       RAISE EXCEPTION 'Stale restaurant task' USING ERRCODE='40001';
     END IF;
     SELECT ki.structured_content#>array['evidence_admissions_v1',p_evidence_key,'metrics']
       INTO STRICT proof FROM operations.knowledge_items ki
       WHERE ki.org_id=p_org AND ki.property_id IS NULL AND ki.active AND ki.visibility='private'
         AND ki.knowledge_key='toro_master_execution_contract_v1' FOR SHARE;
     IF proof->>'property_id' IS DISTINCT FROM p_property::text OR proof->>'service_key' IS DISTINCT FROM 'dreamland-menu'
     THEN RAISE EXCEPTION 'Wrong property or service' USING ERRCODE='42501'; END IF;
     SELECT ed.* INTO STRICT sample FROM finance.evidence_documents ed
       WHERE ed.org_id=p_org AND ed.status='active' AND ed.source_system='gmail'
         AND ed.document_type='supplier_e_invoice' AND ed.invoice_direction='purchase'
         AND ed.business_scope='dreamcatcher' AND ed.metadata->>'posting'='false'
         AND ed.metadata->>'issuer_identifier'=p_payload#>>'{documents,0,issuer_identifier}'
         AND ed.metadata#>>'{supplier_enrichment_r05,receiver_identity_basis}' =
             'original sample recipient ID '||(p_payload#>>'{documents,0,receiver_identifier}')
         AND ed.document_number=left(p_payload#>>'{documents,0,number}',18)||'21'
         AND ed.issuer_name IS NOT NULL AND ed.receiver_name IS NOT NULL FOR SHARE;
     FOR item IN SELECT value FROM jsonb_array_elements(p_payload->'documents') LOOP
       PERFORM pg_advisory_xact_lock(hashtextextended('fe:'||(item->>'tax_key'),0));
       IF NOT EXISTS (SELECT FROM jsonb_array_elements(proof->'documentos') z
         WHERE z->>'gmail'=item->>'message_id' AND z->>'fecha'=item->>'day'
           AND z->>'numero'=item->>'number' AND z->>'moneda'=item->>'currency'
           AND z->'importe'=item->'amount')
         OR NOT EXISTS (SELECT FROM integrations.source_row_archive ar
           WHERE ar.org_id=p_org AND ar.property_id=p_property AND ar.canonical_hint=p_target_key
           AND ar.source_system='gmail' AND ar.source_table_name='supplier_invoice_pdf'
           AND ar.source_record_id=item->>'archive' AND (ar.source_payload->'source_refs') ? (item->>'source_ref'))
         OR EXISTS (SELECT FROM finance.invoices inv WHERE inv.org_id=p_org AND
           (inv.tax_key=item->>'tax_key' OR inv.message_id=item->>'message_id'))
         OR EXISTS (SELECT FROM finance.invoice_sources ins WHERE ins.org_id=p_org AND ins.message_id=item->>'message_id')
       THEN RAISE EXCEPTION 'Original unavailable or already invoiced' USING ERRCODE='23505'; END IF;
       meta:=jsonb_build_object('source','PDF','posting',false,'bank_reconciled',false,
         'receipt_key',p_evidence_key,'tax_key',item->>'tax_key','issuer_identifier',item->>'issuer_identifier',
         'receiver_identifier',item->>'receiver_identifier','message_id',item->>'message_id',
         'filename',item->>'filename','document_code','01','amount_observed',item->'amount',
         'xml_verified',false,'source_archive',item->>'archive');
       SELECT count(*) INTO hits FROM finance.evidence_documents ed WHERE ed.org_id=p_org AND
         (ed.source_key='fe:'||(item->>'tax_key') OR ed.metadata->>'tax_key'=item->>'tax_key'
          OR ed.source_ref=item->>'source_ref' OR ed.metadata->>'message_id'=item->>'message_id'
          OR (ed.document_number=item->>'number' AND ed.issuer_name=sample.issuer_name));
       IF hits=0 THEN
         INSERT INTO finance.evidence_documents(org_id,source_system,source_key,source_ref,document_type,
           document_number,issue_date,amount,currency,issuer_name,receiver_name,business_scope,
           invoice_direction,verification_status,metadata)
         VALUES(p_org,'gmail','fe:'||(item->>'tax_key'),item->>'source_ref','supplier_e_invoice',
           item->>'number',(item->>'day')::date,(item->>'amount')::numeric,item->>'currency',
           sample.issuer_name,sample.receiver_name,'dreamcatcher','purchase',
           'source_extracted_reconciliation_pending',meta);
         added_docs:=added_docs+1;
       ELSIF hits>1 THEN RAISE EXCEPTION 'Ambiguous PDF evidence' USING ERRCODE='23505'; END IF;
       SELECT ed.* INTO STRICT saved FROM finance.evidence_documents ed WHERE ed.org_id=p_org
         AND ed.source_system='gmail' AND ed.source_key='fe:'||(item->>'tax_key') AND ed.status='active'
         AND ed.metadata=meta AND ed.source_ref=item->>'source_ref' AND ed.document_type='supplier_e_invoice'
         AND ed.issuer_name=sample.issuer_name AND ed.receiver_name=sample.receiver_name
         AND ed.document_number=item->>'number' AND ed.issue_date=(item->>'day')::date
         AND ed.amount=(item->>'amount')::numeric AND ed.currency=item->>'currency'
         AND ed.business_scope='dreamcatcher' AND ed.property_scope IS NULL AND ed.invoice_direction='purchase'
         AND ed.verification_status='source_extracted_reconciliation_pending' FOR SHARE;
       checked:=checked+1;
     END LOOP;
     IF checked<>3 THEN RAISE EXCEPTION 'Missing PDF evidence'; END IF;
     RETURN jsonb_build_object('status',CASE WHEN added_docs=0 THEN 'NO_CHANGE' ELSE 'APPLIED' END,
        'verified',checked,'added',added_docs,'posting',false,'bank_reconciled',false);
   END;
$d$;
BEGIN
  SELECT md5(prosrc) INTO STRICT body_hash FROM pg_proc
    WHERE oid=writer AND NOT prosecdef AND proacl::text='{postgres=X/postgres}'
      AND proconfig=ARRAY['search_path=""'] AND pg_get_userbyid(proowner)='postgres';
  IF body_hash='516ef3f042e909fd553baa974677711e' THEN RETURN; END IF;
  IF body_hash<>'c34fe02f9d4066692f6da81c6774fb38' THEN RAISE EXCEPTION 'Evidence writer changed'; END IF;
  EXECUTE replace(ddl,delta||anchor,anchor);
  IF NOT EXISTS (SELECT FROM pg_proc WHERE oid=writer AND md5(prosrc)='516ef3f042e909fd553baa974677711e'
         AND NOT prosecdef AND proacl::text='{postgres=X/postgres}' AND proconfig=ARRAY['search_path=""']) THEN
    RAISE EXCEPTION 'Evidence writer verification failed';
  END IF;
END
$migration$;
