# TORO G0 — Revisión documental previa a Fundación

{
  "version": "G0-EVIDENCE-R1",
  "status": "documentary_review_partial_no_gate_approval",
  "r46_blob": "5c24549b60e7a87279b8355033d8a5cbaa802924",
  "fronts": [
    {
      "id": "B01",
      "status": "partial",
      "evidence": [
        "workbench_routing_security_audit_20261217: tasks RLS, management read roles; employee self-read not found; inherited/runtime untested",
        "foundation_execution_50_50_20261213_r10: M02 composite receipt/session constraints; M18 TTL NULL guard 3 RPCs, 21 independent cases, run 817c1ae9-33d4-4697-9a27-277e1b0cb5d7; PR585"
      ],
      "remaining": [
        "all five admission/renewal paths share lock; real clock after lock; two-session concurrency; direct UPDATE guard",
        "authenticated actor, tenant/property, employee self-read, private scope negative tests, canonical writer and cross-channel receipts"
      ]
    },
    {
      "id": "B02",
      "status": "partial",
      "evidence": [
        "54 catalog keys and R15 candidate cases, 10 legal cases, zero structural errors in receipt",
        "R15 runtime tests zero; AI-FIRST canonical 41 installed 39; CI incomplete"
      ],
      "remaining": [
        "reuse R16 runner and independent isolated evaluation; exact action scope and receipt matrix; runtime inventory"
      ]
    },
    {
      "id": "B03",
      "status": "partial",
      "evidence": [
        "airtable_dreamteam_knowledge_backup_restore_2026_09_18_v1: 45 rows restored, zero count mismatches",
        "airtable_web_channels_backup_restore_2026_09_18_v1: 20261208 280 rows, 49 tables, 697 fields, encrypted remote copy restored to SQLite; PR489",
        "agent rollback snapshot and PR585 rollback fragments"
      ],
      "remaining": [
        "current native restore and permissions/relations/consumers; scoped recovery of missing versions, infrastructure and rollback drill"
      ]
    }
  ],
  "agent": {
    "receipt": "TORO-AGENTS-20261217-R15",
    "pr": 603,
    "fixture_blob": "268c62fb1513e420712dbdbb67c600019e77d9f4",
    "receipt_blob": "fb0fbf6a8d5c5355371505f3c59382edbf78c2b6",
    "blob_discrepancy": "Receipt blob differs from current fixture blob; do not infer exact revision equivalence",
    "fiona_fixture": [
      "shift_schedule",
      "attendance_self",
      "leave_requests",
      "payroll_self",
      "employee_profile",
      "finance_exceptions",
      "invoice_workflow",
      "payment_calendar",
      "reconciliation"
    ],
    "laika_in_canonical_cases": 0,
    "legal_candidates": 10,
    "rule": "Finance-only FIONA and legal LAIKA remain proposed; historical administrative LAIKA candidate superseded only upon approved contract reconciliation. No transfer or activation. PR603 primary; PR604 secondary; reuse R16."
  },
  "gates": "F01–F24 not individually certified in this review; G0 owner approval pending; G1 blocked by incomplete B01–B03 evidence",
  "next": "Consume new receipts from existing Foundation and agent R16 producers only; no duplicate audit or execution",
  "scope": "No runtime tests, implementation, grants, merge, deploy, Word or new schedules"
}
