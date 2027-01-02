import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { KnowledgePanel } from "./knowledge-panel";
import type { KnowledgeReadData } from "./contract";

function data():KnowledgeReadData{return {metadataCompleteness:"bounded_not_guaranteed",contract:"toro-knowledge-read-v1",actorId:"00000000-0000-4000-8000-000000000001",orgId:"00000000-0000-4000-8000-000000000002",propertyId:null,generatedAt:"2026-12-11T12:00:00Z",mode:"detail",limit:1,hasMore:false,properties:[],propertiesHasMore:false,rows:[{id:"00000000-0000-4000-8000-000000000003",orgId:"00000000-0000-4000-8000-000000000002",propertyId:null,knowledgeKey:"synthetic_handover",knowledgeClass:"SOP",title:"Guía de prueba",contentEs:"<script>private-script</script>",contentEn:null,contentTruncated:false,active:true,visibility:"internal",audience:["management"],verifiedStatus:"verified",riskLevel:"low",requiresHumanVerification:false,effectiveFrom:null,effectiveTo:null,lastVerified:null,nextReview:null,updatedAt:"2026-12-11T12:00:00Z",source:{system:"Fuente de prueba",table:null,recordId:null},historicalReferences:[{sourcePath:"synthetic_source",sourceFingerprint:"0".repeat(32),receiptKey:null,status:"historical_reference_needs_review",recordedAt:null,kind:"historical_reference",runtimeEnabled:false,sourceOfTruth:false,requiresHumanVerification:true,source:{provider:"Synthetic",filename:"Fuente histórica",version:null,date:null,canonicalRelease:null},sections:[{title:"Extracto",items:["<img src=x onerror=private-handler>"]}],contentTruncated:true}],hasHistoricalReferences:true,historicalProjectionStatus:"ready",historicalProjectedAt:"2026-12-11T12:00:00Z"}]};}
it("renders body and historical text inertly and keeps approval boundaries visible",()=>{
  const html=renderToStaticMarkup(<KnowledgePanel view={{state:"ready",data:data()}} />);
  expect(html).toContain("Contenido registrado");expect(html).toContain("La verificación del registro no aprueba este extracto");
  expect(html).toContain("&lt;script&gt;private-script&lt;/script&gt;");expect(html).not.toContain("<script>");expect(html).not.toContain("<img src=x");
  expect(html).toContain("Vigencia por comprobar");expect(html).toContain("Extracto parcial");
});
it("keeps a scoped search when opening and returning from a document",()=>{
  const envelope=data();envelope.mode="catalog";envelope.rows[0].historicalReferences=[];
  const html=renderToStaticMarkup(<KnowledgePanel view={{state:"ready",data:envelope}} request={{query:"relevo & turno",propertyId:"00000000-0000-4000-8000-000000000004"}} />);
  expect(html).toContain("knowledgeKey=synthetic_handover");expect(html).toContain("knowledgeProperty=00000000-0000-4000-8000-000000000004");expect(html).toContain("knowledgeQuery=relevo+%26+turno");
});
it("withholds data on failed access even if a caller supplies an accidental payload",()=>{
  const html=renderToStaticMarkup(<KnowledgePanel view={{state:"denied",data:data()}} />);
  expect(html).not.toContain("private-script");expect(html).not.toContain("Fuente de prueba");expect(html).toContain("contexto actual");
});
it("preserves calendar labels without inventing UTC expiration or review deadlines",()=>{
  const envelope=data();Object.assign(envelope.rows[0],{effectiveFrom:"2026-12-01",effectiveTo:"2026-12-10",nextReview:"2026-12-01"});
  const html=renderToStaticMarkup(<KnowledgePanel view={{state:"ready",data:envelope}} />);
  expect(html).toContain("Vigencia por comprobar");expect(html).toContain("Fechas declaradas: 2026-12-01 — 2026-12-10");
  expect(html).toContain("Próxima revisión: 2026-12-01");expect(html).not.toMatch(/Vigencia vencida|Revisión pendiente|T00:00:00/);
});
it("explains bounded descriptive metadata and keeps document navigation on its canonical key",()=>{
  const envelope=data();envelope.mode="catalog";envelope.rows[0].historicalReferences=[];
  envelope.rows[0].source.recordId="https://source.invalid/"+"r".repeat(179);
  envelope.rows[0].source.recordId=envelope.rows[0].source.recordId.slice(0,200);
  envelope.rows[0].audience=Array.from({length:33},(_,index)=>`audience-${index}`).slice(0,32);
  const html=renderToStaticMarkup(<KnowledgePanel view={{state:"ready",data:envelope}} />);
  expect(html).toContain("Títulos, etiquetas e identificadores de origen pueden estar recortados");
  expect(html).toContain("Su integridad y la identidad exacta del original no están garantizadas");
  expect(html).toContain("knowledgeKey=synthetic_handover");expect(html).not.toContain('href="https://source.invalid/');
});

it.each([
  [{verifiedStatus:"conflict"},"Fuentes en conflicto"],
  [{nextReview:"2026-12-09"},"Fecha de revisión superada"],
  [{effectiveTo:"2026-12-09"},"Fuera del periodo declarado"],
  [{effectiveFrom:"2026-12-11"},"Aún no aplica"],
  [{lastVerified:"2026-12-10",nextReview:"2026-12-10"},"Verificado"],
])("shows actionable review context for %o", (patch, label) => {
  const envelope = data();
  envelope.generatedAt = "2026-12-11T04:30:00Z"; // 10 de diciembre in Costa Rica
  Object.assign(envelope.rows[0],patch);
  const html = renderToStaticMarkup(<KnowledgePanel view={{state:"ready",data:envelope}} />);
  expect(html).toContain(label);
});
