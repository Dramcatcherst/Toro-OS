# TORO Portal R28–R42 — documentary consolidation

Review only. No runtime changes, permissions, deployment or Word. Historical records retained; R42 overlays candidate mappings, not grants.

```json
{
  "records": {
    "portal_home_design_r29_20261217": {
      "next": "R30 Trabajo: tasks, team, training, initiatives, recognition, evidence, delegation and supervision",
      "states": [
        "loading",
        "verified",
        "stale",
        "unknown",
        "empty verified",
        "partial",
        "blocked",
        "unauthorized",
        "pending confirmation",
        "failed",
        "completed verified"
      ],
      "status": "conceptual_candidate",
      "visual": {
        "day": [
          "#DCE5F0",
          "#FFFFFF",
          "#C4D5E9",
          "#020C1E",
          "#91601C"
        ],
        "night": [
          "#020C1E",
          "#11263F",
          "#294967",
          "#F5F8FC",
          "#EBAE4A"
        ],
        "rules": "centered official logo pending, original colored logos, compact controls with contrast, urgency text plus color, no sand predominant"
      },
      "pending": [
        "full tool/skill/rule/runtime inventory",
        "18-area crosswalk",
        "logo original and official app icons",
        "actual responsive/contrast/accessibility tests",
        "permissions and canonical writers",
        "R28/R29 GitHub sync; PR602 draft",
        "prototype uses synthetic data; not production"
      ],
      "version": "R29",
      "previous": [
        "portal_recovery_r27_20261217",
        "portal_subsection_audit_r28_20261217"
      ],
      "acceptance": [
        "one tap KPI filtered detail",
        "one tap simple task with receipt; evidence gate otherwise",
        "undo reversible only",
        "favorites shared across views",
        "prompt accessible every route",
        "back preserves position and draft",
        "no fake zero or success",
        "visitor synthetic data only",
        "responsive 320–1920 and 200% zoom, keyboard and screen reader"
      ],
      "components": [
        {
          "id": "H01",
          "name": "Informe de dirección",
          "guard": "Dirección autorizada; no decisiones automáticas",
          "source": "Core/Governance; fuentes departamentales, fecha y cobertura",
          "interaction": "Rápido/Ejecutivo/Completo; cada contador abre lista filtrada y expediente; sin CTA redundante",
          "capabilities": [
            "daily_brief",
            "executive_decisions",
            "approvals"
          ]
        },
        {
          "id": "H02",
          "name": "Indicadores operativos y urgencia",
          "guard": "Ámbito y rol; no inferir disponibilidad",
          "source": "Kross autoridad reservas; Operations tareas/inspecciones",
          "interaction": "Llegadas/salidas/listas/pendientes; clic abre filtro; color+texto por impacto/plazo/seguridad; desconocido no cero",
          "capabilities": [
            "daily_brief",
            "housekeeping_work",
            "inspections"
          ]
        },
        {
          "id": "H03",
          "name": "Mi trabajo",
          "guard": "Permiso por tarea, historial, confirmación posterior",
          "source": "Projects/People; operations.tasks y ejecución canónica",
          "interaction": "Scroll vertical local, filtro mío/equipo/persona autorizado, checkbox simple, evidencia requerida bloquea cierre, expandir/delegar/abrir, deshacer reversible, ver todos",
          "capabilities": [
            "work_tasks",
            "assign_delegate",
            "handoffs",
            "manager_team"
          ]
        },
        {
          "id": "H04",
          "name": "Favoritos",
          "guard": "Preferencia por usuario/contexto, no concede acceso",
          "source": "Tools/User Vault; directorio único",
          "interaction": "Carrusel compacto horizontal, estrella sincronizada, ver todas, ordenar y quitar",
          "capabilities": [
            "tool_connections"
          ]
        },
        {
          "id": "H05",
          "name": "Herramientas",
          "guard": "Consentimiento, scopes, costo, verificación por función",
          "source": "Tools/Sense; inventario histórico 244 entradas no herramientas únicas",
          "interaction": "Buscar por función/proveedor; abrir sitio o capacidad; estados y conectar mediante Genesis; calculadora/divisas/traductor",
          "capabilities": [
            "tool_connections"
          ]
        },
        {
          "id": "H06",
          "name": "Agenda",
          "guard": "Privado vs laboral; zona horaria",
          "source": "Tools/Finance/People; Calendar superficie no autoridad de pago",
          "interaction": "Contador abre agenda filtrada; evento abre expediente; crear borrador/reprogramar autorizado",
          "capabilities": [
            "calendar_assistant",
            "payment_calendar",
            "shift_schedule"
          ]
        },
        {
          "id": "H07",
          "name": "Mensajes",
          "guard": "Consentimiento, destinatario, no envío implícito",
          "source": "Comms/Guests; WhatsApp/WeSpeak según disponibilidad",
          "interaction": "Abrir conversaciones autorizadas, responder borrador, convertir en tarea, marcar leído no resuelto",
          "capabilities": [
            "team_messages",
            "guest_reply_draft",
            "message_to_task"
          ]
        },
        {
          "id": "H08",
          "name": "Dinero",
          "guard": "Finanzas autorizadas; pago con gate",
          "source": "Finance; bancos/Kross/Alegra/Quovis según autoridad",
          "interaction": "Contador obligaciones/excepciones abre FIONA; caja CRC/USD separada; evidencia de pago",
          "capabilities": [
            "finance_exceptions",
            "payment_calendar",
            "reconciliation"
          ]
        },
        {
          "id": "H09",
          "name": "Sense",
          "guard": "Permiso puntual, compatibilidad, no captura silenciosa",
          "source": "Extractor/Assets/Relations; original único",
          "interaction": "Cámara/audio/video/ubicación/archivos/pantalla/QR mediante + o acceso Sense; interpretar/completar/preparar acción",
          "capabilities": [
            "report_issue",
            "invoice_workflow",
            "asset_search"
          ]
        },
        {
          "id": "H10",
          "name": "Actividad",
          "guard": "Filtrar rol/ámbito; no actividad inventada",
          "source": "Comms/Projects/Agents; eventos y recibos",
          "interaction": "Atención/resultados/cambios; agrupar causa común, abrir evidencia, leído no resuelto",
          "capabilities": [
            "notifications",
            "project_portfolio"
          ]
        },
        {
          "id": "H11",
          "name": "Navegación",
          "guard": "No acceso por ruta sin autorización",
          "source": "Core/Identity; rutas y contexto compartidos",
          "interaction": "Home, Atrás con historial/posición, menú torito provisional, cinco destinos, prompt persistente antes de nav",
          "capabilities": [
            "ask_toro",
            "direct_toro",
            "business_search"
          ]
        },
        {
          "id": "H12",
          "name": "Personalización",
          "guard": "No reorganizar sin consentimiento; no cambiar permisos",
          "source": "Personal/User Vault; preferencias versionadas",
          "interaction": "Tema día/noche/sistema, densidad, orden, favoritos, componentes, idioma, moneda; guardar/restablecer",
          "capabilities": [
            "personal_memory",
            "memory_control"
          ]
        },
        {
          "id": "H13",
          "name": "Prompt multimodal",
          "guard": "Permisos por sensor/acción, contenido no confiable, no envío automático",
          "source": "Core/Tools/Assets/Knowledge; extractor compartido",
          "interaction": "Texto y +, micrófono directo, adjuntos múltiples, interpretar sin texto, aclarar solo dato crítico, preparar/ejecutar autorizado/verificar; conservar borrador",
          "capabilities": [
            "ask_toro",
            "direct_toro",
            "message_to_task",
            "business_search"
          ]
        }
      ],
      "responsive": {
        "pc": "centered adaptive columns, optional detail panel, same objects and controls, keyboard shortcuts; no permanent dense sidebar",
        "modes": "Simple/Operativo/Analítico/Experto independent of permissions and reasoning",
        "mobile": "compact centered, one-line KPIs where legible, local vertical tasks, horizontal favorites, prompt above bottom nav; safe area/keyboard; 44px touch target",
        "tablet": "adaptive columns; portrait/landscape"
      }
    },
    "portal_work_design_r30_20261217": {
      "next": "R31 TORO: intelligence, conversations, execution, agents and results",
      "rules": [
        "Simple completion one click only when policy permits; server receipt before success; undo compensating event only if reversible and no dependent effect",
        "Evidence required tasks cannot close via checkbox; reviewer separate where risk warrants",
        "Points planned and training partial per catalog; no automatic employment decisions, private feedback, appeal and human review; voluntary initiatives never penalize refusal or rest",
        "Separate priority from lifecycle; unknown not zero; offline pending not completed",
        "Same work object across Inicio, Trabajo, WhatsApp and departments; tenant and role authorization on every read/write"
      ],
      "states": [
        "proposed",
        "assigned",
        "accepted",
        "in_progress",
        "blocked",
        "awaiting_evidence",
        "awaiting_review",
        "verified_closed",
        "reopened",
        "cancelled"
      ],
      "status": "conceptual_candidate",
      "pending": [
        "actual writers, schema and RLS validation",
        "full skills/tools inventory and 18-area crosswalk",
        "points policy and labor review",
        "official logo, accessibility, responsive tests",
        "GitHub sync R28–R30; PR602 draft"
      ],
      "version": "R30",
      "previous": [
        "portal_recovery_r27_20261217",
        "portal_subsection_audit_r28_20261217",
        "portal_home_design_r29_20261217"
      ],
      "authority": "Reuse operations.tasks and operations.toro_task_execution_v1 subject to writer validation; People/DreamTeam for employee context; RICO operations, FIONA costs/payroll, TORO orchestration; no new tables or grants",
      "acceptance": [
        "filter counts match authorized list",
        "simple completion receipt and undo",
        "evidence gate rejects premature close",
        "delegation and handoff preserve ID and acuse",
        "cross-tenant denied",
        "points idempotent and appealable",
        "no duplicate work across channels"
      ],
      "components": [
        {
          "id": "W01",
          "name": "Pendientes",
          "interaction": "Filtros Ahora/Hoy/Esperando/Próximos; contador abre lista; scroll local; propio/equipo autorizado",
          "capabilities": [
            "work_tasks"
          ]
        },
        {
          "id": "W02",
          "name": "Expediente",
          "interaction": "Objetivo, responsable, plazo, dependencia, SOP, evidencia, historial, costo; abrir y volver conservando contexto",
          "capabilities": [
            "work_tasks"
          ]
        },
        {
          "id": "W03",
          "name": "Equipo y supervisión",
          "interaction": "Carga por turno y persona, cobertura y bloqueos; acceso por rol, no datos privados",
          "capabilities": [
            "manager_team",
            "team_coverage"
          ]
        },
        {
          "id": "W04",
          "name": "Delegación",
          "interaction": "Proponer responsable, aceptar/rechazar con motivo, plazo y acuse; no duplicar tarea",
          "capabilities": [
            "assign_delegate"
          ]
        },
        {
          "id": "W05",
          "name": "Relevos",
          "interaction": "Entregar pendientes, riesgos, evidencia y recepción confirmada; mismo ID",
          "capabilities": [
            "handoffs",
            "team_messages"
          ]
        },
        {
          "id": "W06",
          "name": "Órdenes de trabajo",
          "interaction": "Incidencia a orden vinculada, materiales, costo, ejecución y control de calidad; tarea no equivale a orden",
          "capabilities": [
            "report_issue",
            "maintenance_tasks",
            "inspections"
          ]
        },
        {
          "id": "W07",
          "name": "Evidencia",
          "interaction": "Sense captura autorizada, original único Media Master, vincular, validar; no cierre por foto sola",
          "capabilities": [
            "inspections",
            "asset_search"
          ]
        },
        {
          "id": "W08",
          "name": "Formación",
          "interaction": "SOP vigente, microlección, práctica, evaluación, competencia; formación obligatoria diferenciada",
          "capabilities": [
            "training",
            "knowledge_answers"
          ]
        },
        {
          "id": "W09",
          "name": "Iniciativas y oportunidades",
          "interaction": "Voluntarias dentro de jornada, sugerir por disponibilidad y competencias; revisar impacto y evitar duplicados",
          "capabilities": [
            "work_tasks",
            "project_portfolio"
          ]
        },
        {
          "id": "W10",
          "name": "Reconocimiento y puntos",
          "interaction": "Registro por evento verificado, regla versionada, deduplicación, revisión y reversión; sin valor monetario implícito",
          "capabilities": [
            "recognition_points"
          ]
        },
        {
          "id": "W11",
          "name": "Calidad y productividad",
          "interaction": "Medir calidad, plazo, dificultad, colaboración y oportunidades comparables; no ranking automático ni penalizar descansos",
          "capabilities": [
            "inspections",
            "manager_team"
          ]
        },
        {
          "id": "W12",
          "name": "Seguimiento e historial",
          "interaction": "Estados, recibos, reabrir, deshacer reversible con autorización y control de concurrencia; no borrar historial",
          "capabilities": [
            "work_tasks",
            "notifications"
          ]
        },
        {
          "id": "W13",
          "name": "Inteligencia y herramientas",
          "interaction": "Prompt permanente + Sense, convertir mensajes en propuesta, priorizar, sugerir SOP y detectar dependencias; autorización antes de efecto",
          "capabilities": [
            "ask_toro",
            "message_to_task",
            "business_search"
          ]
        }
      ],
      "responsive": "Mobile compact navy/gold, day/night, independent vertical list, prompt + above shared navigation; PC centered list/detail and team coverage; four depth modes independent of authority"
    },
    "portal_assets_design_r37_20261217": {
      "next": "R38 Dirección; incorporate Planner and unified inbox crosswalk",
      "rules": [
        "Separate legal owner, beneficiary, administrator, user and responsible; verify title before asserting ownership",
        "Avoid double counting shares and underlying assets; separate currencies and valuation dates",
        "Reuse Assets/Finance/Projects/Relations/Knowledge/Media Master; no new schema or agent",
        "No real valuations, transactions or external access in this pass"
      ],
      "status": "conceptual_candidate",
      "pending": [
        "Kross and WeSpeak read-only functional audit and replacement roadmap",
        "Unified inbox and planner deep design R38–R41+",
        "DreamTeam legacy parity, course SOP and labor review, activity transparency",
        "Original property records, legal titles, valuations, media and exact locations",
        "R28+ GitHub sync, responsive/accessibility, runtime permissions"
      ],
      "version": "R37",
      "components": [
        {
          "id": "A01",
          "name": "Propiedades",
          "design": "Expediente legal, comercial y operativo; Dreamcatcher, Casa Toro y demás registros por verificar"
        },
        {
          "id": "A02",
          "name": "Sociedades",
          "design": "Participaciones, representación, obligaciones y documentos; no confundir sociedad con inmueble"
        },
        {
          "id": "A03",
          "name": "Terrenos",
          "design": "Plano, folio, área, servicios, restricciones y fuente registral"
        },
        {
          "id": "A04",
          "name": "Vehículos",
          "design": "Identidad, titularidad, mantenimiento, seguros y costos"
        },
        {
          "id": "A05",
          "name": "Activos",
          "design": "QR, ubicación, responsable, garantía, historial y valor"
        },
        {
          "id": "A06",
          "name": "Inversiones",
          "design": "Capital, flujos, riesgos, escenarios y relación con FIONA"
        },
        {
          "id": "A07",
          "name": "Construcción",
          "design": "Planner, presupuesto, hitos, dependencias, permisos y evidencias"
        },
        {
          "id": "A08",
          "name": "Contratos",
          "design": "Partes, vigencia, renovaciones, obligaciones y alertas"
        },
        {
          "id": "A09",
          "name": "Seguros",
          "design": "Cobertura, exclusiones, vencimientos y siniestros"
        },
        {
          "id": "A10",
          "name": "Valoraciones",
          "design": "Método, fecha, moneda, fuente, rango e incertidumbre"
        },
        {
          "id": "A11",
          "name": "Obligaciones",
          "design": "Pagos, impuestos, mantenimiento y calendario"
        },
        {
          "id": "A12",
          "name": "Registros",
          "design": "Registro Nacional, planos y expedientes; acceso autorizado"
        },
        {
          "id": "A13",
          "name": "Rentabilidad",
          "design": "Ingresos, costos, ocupación y retorno sin doble conteo"
        },
        {
          "id": "A14",
          "name": "Riesgos",
          "design": "Legal, financiero, físico, ambiental y operativo"
        },
        {
          "id": "A15",
          "name": "Documentos",
          "design": "Original único, versiones, permisos y relaciones"
        },
        {
          "id": "A16",
          "name": "Oportunidades",
          "design": "Venta, alquiler, mejora, ahorro y proyectos con evidencia"
        }
      ],
      "transversal_owner_direction": {
        "inbox": "Universal Comms inbox for email, WhatsApp, Instagram messages/comments, posts, notifications, reviews; channel adapters, unified CRM/Relations, templates, multilingual drafts, authorized replies, assignment, SLA, dedup, consent, receipts, follow-up, escalation; distinguish notification vs conversation vs review; reuse existing Comms not new engine",
        "visual": "Thin universal top context bar date/time/weather/high-low tides, expandable, no duplicate cards; occupancy/arrivals only relevant roles; equal tile dimensions and per-item notification counters only verified actionable; thin prompt and one-line subtle signature; use diverse adaptive formats not repetitive button grids; contextual help",
        "planner": "Universal planner across Projects/Work/Calendar; day/week/month/timeline, dependencies, capacity, deadlines, drag only authorized, sync Google Calendar, Kross operational events; no duplicate tasks",
        "dreamteam": "Work hotel scope distinct from private Mi espacio, cross-links without data leakage. Academy levels and progress n/N, role-specific microcourses e.g. AC cleaning with approved safety SOP; optional extra-hours training subject to labor review and compensation where required. Transparent employee-visible work-app activity, purpose, correction and retention; no covert tracking, personal monitoring or automatic employment decisions. Public hotel reviews visible to all staff, internal portal feedback separate, no private guest data.",
        "consolidation": "R27–R36 preserved; all new directions supersede conflicting earlier visual proposals; GitHub documentary sync still pending",
        "vendor_independence": "Audit Kross and WeSpeak capabilities via later authorized read-only access, exports and native documentation; inventory feature parity, data ownership, contracts, costs, dependencies, security, migration and rollback; build only justified replacements, parallel validation before retirement; no credential sharing, no scraping prohibited by terms, no parallel writers; Kross remains authority until verified migration"
      }
    },
    "portal_growth_design_r36_20261217": {
      "next": "R37 Patrimonio y activos",
      "rules": [
        "Kross native authority for rates/inventory/terms; OTA native for channel-only offers; Supabase verified mirror not parallel writer",
        "Read first, prepare impact and rollback, approved execution, native readback and consumer quote parity; no paid API activation or rate changes",
        "Reuse existing monitoring cycles, no new schedule; unknown/stale not live availability",
        "CRM consent/suppression, dedup, attribution by confirmed reservation, settled margin, no bulk send",
        "Uniform icon tiles, no unnecessary scroll, adaptive chart/calendar/comparator/dossier, navy/gold day/night, persistent prompt",
        "All demo numbers synthetic; no external execution"
      ],
      "status": "conceptual_candidate",
      "pending": [
        "#27 identity/mapping and SimpleBooking removal audit",
        "Live rate/promo/channel parity and exact Kross links",
        "Google Business Profile, WhatsApp, WeSpeak and web conversion verification",
        "Original media, rights, local sources and Golden Hour date",
        "R28+ GitHub sync, full tool/skill audit, responsive/accessibility"
      ],
      "version": "R36",
      "components": [
        {
          "id": "G01",
          "name": "Ventas",
          "design": "Cotización, seguimiento, reserva confirmada y margen liquidado",
          "capabilities": [
            "guest_reply_draft",
            "guest_assistant"
          ]
        },
        {
          "id": "G02",
          "name": "Revenue Management",
          "design": "ADR, RevPAR, Net RevPAR, TRevPAR, GOPPAR, pickup, pace, lead time, demanda, pisos y techos",
          "capabilities": [
            "revenue_dashboard"
          ]
        },
        {
          "id": "G03",
          "name": "Tarifas",
          "design": "Base/derivadas, ocupación, impuestos, restricciones, paridad, calendario y readback Kross",
          "capabilities": [
            "revenue_dashboard"
          ]
        },
        {
          "id": "G04",
          "name": "Promociones",
          "design": "Elegibilidad, vigencia, stacking, blackouts, mínimo estancia, margen, código y prueba checkout",
          "capabilities": [
            "revenue_dashboard",
            "campaigns"
          ]
        },
        {
          "id": "G05",
          "name": "Canales",
          "design": "Booking activo; SimpleBooking obsoleto; Expedia/Airbnb/Agoda, mapping, errores, #27 pendiente, paridad nativa",
          "capabilities": [
            "content_control",
            "connector_health"
          ]
        },
        {
          "id": "G06",
          "name": "Directas",
          "design": "Web, WhatsApp, enlaces Kross verificados, atribución, conversión",
          "capabilities": [
            "guest_reply_draft",
            "content_control"
          ]
        },
        {
          "id": "G07",
          "name": "Marketing",
          "design": "Audiencias, estrategia, consentimiento y supresión",
          "capabilities": [
            "campaigns"
          ]
        },
        {
          "id": "G08",
          "name": "Campañas",
          "design": "WeSpeak candidato, multilingüe, calendario, presupuesto, ROAS y margen incremental; no envío masivo sin elegibilidad",
          "capabilities": [
            "campaigns",
            "content_control"
          ]
        },
        {
          "id": "G09",
          "name": "Reputación",
          "design": "Google Business Profile y OTA, opiniones, respuesta aprobada, mejora",
          "capabilities": [
            "market_research",
            "guest_reply_draft"
          ]
        },
        {
          "id": "G10",
          "name": "Alianzas",
          "design": "Socios, contratos, atribución y comisiones; restricciones comerciales",
          "capabilities": [
            "experiences",
            "market_research"
          ]
        },
        {
          "id": "G11",
          "name": "Experiencias",
          "design": "Golden Hour, servicios propios/autorizados, capacidad, costo y margen",
          "capabilities": [
            "experiences"
          ]
        },
        {
          "id": "G12",
          "name": "Radar",
          "design": "Señales mercado, eventos, tecnología, oportunidades y alertas deduplicadas",
          "capabilities": [
            "market_research"
          ]
        },
        {
          "id": "G13",
          "name": "Competencia",
          "design": "Comparables por fechas, ocupación, condiciones, impuestos y fuente",
          "capabilities": [
            "market_research"
          ]
        },
        {
          "id": "G14",
          "name": "Inteligencia local",
          "design": "Santa Teresa, servicios, horarios, mareas, eventos, vigencia; surf/transporte/tours según política",
          "capabilities": [
            "business_search",
            "market_research"
          ]
        },
        {
          "id": "G15",
          "name": "Conversión",
          "design": "Embudo visitas/consultas/cotizaciones/reservas, denominadores, atribución y cancelaciones",
          "capabilities": [
            "campaigns",
            "revenue_dashboard"
          ]
        },
        {
          "id": "G16",
          "name": "Rentabilidad",
          "design": "Ingreso neto, comisión, costo incremental, margen por unidad/canal, FIONA",
          "capabilities": [
            "revenue_dashboard",
            "reconciliation"
          ]
        },
        {
          "id": "G17",
          "name": "Studio",
          "design": "Brief, borrador, marca, aprobación, publicación y verificación",
          "capabilities": [
            "content_control",
            "campaigns"
          ]
        },
        {
          "id": "G18",
          "name": "Media Master",
          "design": "Originales, derechos, galería mínimo 4 fotos, versiones, metadatos y reutilización",
          "capabilities": [
            "asset_search",
            "content_control"
          ]
        },
        {
          "id": "G19",
          "name": "Oportunidades",
          "design": "Impacto, esfuerzo, riesgo, evidencia, responsable y medición",
          "capabilities": [
            "project_portfolio",
            "executive_decisions"
          ]
        },
        {
          "id": "G20",
          "name": "Agenda e informes",
          "design": "Temporadas, campañas, eventos, reportes y exportación autorizada",
          "capabilities": [
            "calendar_assistant",
            "daily_brief"
          ]
        }
      ],
      "source_contracts": [
        "commercial_alignment_owner_direction_20261217",
        "crm_revenue_technology_direction_20261217"
      ]
    },
    "portal_people_design_r35_20261217": {
      "next": "R36 Crecimiento y SKY",
      "rules": [
        "No transactional changes; legacy visual and functional parity still pending",
        "Recognition planned, training partial; no automatic employment decisions or punitive ranking; voluntary refusal and rest not penalized",
        "Anonymous feedback requires actual privacy threat model including logs and metadata; no identity-linked rewards for anonymous submissions",
        "Points redeemable only after approved budget, valuation, labor/tax/payroll review; ledger and appeal",
        "Personal vault separate; hotel metrics aggregate and role-filtered, no guest private data",
        "Uniform icon tiles, five fixed departments when accessible, compact filters, no unnecessary scroll, navy/gold day/night, prompt +"
      ],
      "status": "conceptual_candidate",
      "academy": [
        "Hotel and local knowledge",
        "Role manuals and SOPs",
        "Guest service and languages",
        "Cross-department training",
        "AI literacy and safe use",
        "Personal development"
      ],
      "pending": [
        "Legacy UI and code parity audit",
        "Current shifts and attendance reconciliation",
        "Payroll export and independent restore test",
        "Rewards policy and anonymous channel threat model",
        "Manual inventory and curriculum validation",
        "R28+ GitHub sync, logos, accessibility and runtime permissions"
      ],
      "version": "R35",
      "components": [
        {
          "id": "P01",
          "name": "Perfil",
          "design": "Identidad, puesto, competencias y datos privados separados",
          "capabilities": [
            "employee_profile"
          ]
        },
        {
          "id": "P02",
          "name": "Jornada",
          "design": "Marcación, descansos, correcciones y recibos",
          "capabilities": [
            "attendance_self"
          ]
        },
        {
          "id": "P03",
          "name": "Horarios",
          "design": "Turnos publicados, borradores, cobertura y cambios autorizados",
          "capabilities": [
            "shift_schedule",
            "team_coverage"
          ]
        },
        {
          "id": "P04",
          "name": "Planilla",
          "design": "Comprobantes propios, diferencias, revisión FIONA; no prueba de pago",
          "capabilities": [
            "payroll_self"
          ]
        },
        {
          "id": "P05",
          "name": "Permisos y vacaciones",
          "design": "Solicitud, saldo verificado, aprobación y calendario",
          "capabilities": [
            "leave_requests"
          ]
        },
        {
          "id": "P06",
          "name": "Responsabilidades",
          "design": "Puesto, funciones, cola departamental y aceptación atómica",
          "capabilities": [
            "manager_team",
            "work_tasks"
          ]
        },
        {
          "id": "P07",
          "name": "Manuales y protocolos",
          "design": "SOP versionado, manual por puesto, emergencias, acceso contextual",
          "capabilities": [
            "knowledge_answers",
            "training"
          ]
        },
        {
          "id": "P08",
          "name": "Academy profesional",
          "design": "Microlecciones, práctica, evaluación y competencias",
          "capabilities": [
            "training"
          ]
        },
        {
          "id": "P09",
          "name": "Alfabetización IA",
          "design": "Uso de texto, voz, imágenes, privacidad y verificación",
          "capabilities": [
            "training",
            "ask_toro"
          ]
        },
        {
          "id": "P10",
          "name": "Crecimiento personal",
          "design": "Voluntario, User Vault privado sin acceso empresarial",
          "capabilities": [
            "personal_tasks",
            "personal_memory"
          ]
        },
        {
          "id": "P11",
          "name": "DreamPoints",
          "design": "Libro de puntos verificados, deduplicación, apelación, reglas versionadas",
          "capabilities": [
            "recognition_points"
          ]
        },
        {
          "id": "P12",
          "name": "Bonos y premios",
          "design": "Canje, presupuesto, aprobación, revisión laboral/fiscal y pago verificado",
          "capabilities": [
            "recognition_points",
            "approvals",
            "payroll_self"
          ]
        },
        {
          "id": "P13",
          "name": "Retroalimentación",
          "design": "Ideas anónimas o identificadas, canal protegido, no represalias, respuesta y medición",
          "capabilities": [
            "work_tasks",
            "project_portfolio"
          ]
        },
        {
          "id": "P14",
          "name": "Desempeño",
          "design": "Calidad, dificultad, colaboración y oportunidades comparables; revisión humana",
          "capabilities": [
            "manager_team",
            "inspections"
          ]
        },
        {
          "id": "P15",
          "name": "Inteligencia hotelera",
          "design": "Ocupación, llegadas, resultados agregados, protocolos y contexto local según rol",
          "capabilities": [
            "daily_brief",
            "guest_assistant"
          ]
        },
        {
          "id": "P16",
          "name": "Equipo",
          "design": "Cinco departamentos fijos, coordinación, cobertura, relevos",
          "capabilities": [
            "manager_team",
            "team_coverage",
            "handoffs"
          ]
        },
        {
          "id": "P17",
          "name": "Incorporación",
          "design": "Inducción, accesos mínimos, manuales y formación",
          "capabilities": [
            "employee_profile",
            "training"
          ]
        },
        {
          "id": "P18",
          "name": "Bienestar",
          "design": "Privacidad, descansos, apoyo voluntario sin vigilancia",
          "capabilities": [
            "personal_memory",
            "memory_control"
          ]
        },
        {
          "id": "P19",
          "name": "Comunicación",
          "design": "WhatsApp/Portal misma identidad y tarea, acuse y verificación",
          "capabilities": [
            "team_messages",
            "message_to_task"
          ]
        },
        {
          "id": "P20",
          "name": "Administración y continuidad",
          "design": "Paridad legado, exportación, respaldo restaurable, conciliación y gate de retiro",
          "capabilities": [
            "backup_recovery",
            "approvals"
          ]
        }
      ],
      "audit_source": "dreamteam_workforce_data_audit_20261217",
      "audit_baseline": {
        "raw_punches": 2862,
        "payroll_lines": 104,
        "last_published": "2026-09-27",
        "leave_requests": 5,
        "attendance_days": 1002,
        "shift_published": 102,
        "shift_assignments": 274,
        "attendance_pending": 748,
        "channel_identities": 0,
        "attendance_approved": 252,
        "attendance_rejected": 2,
        "attendance_exceptions": 329,
        "attendance_corrections": 552,
        "payroll_periods_review": 11
      }
    },
    "portal_clients_design_r33_20261217": {
      "next": "R34 Dinero y FIONA",
      "status": "conceptual_candidate",
      "visual": "Equal-size tiles within category; fixed compact specialist and department grids without horizontal scroll when legible, 5 status icons with accessible names, wrap centered when necessary; room numbers without # visually only, canonical identifiers unchanged; 3 villas in one row; view more; preserve R31.1 and R32",
      "pending": [
        "Authoritative room/villa inventory and #27 duplicate",
        "Recover original photos, descriptions, access directions and per-room checklists",
        "Kross exact deep links, write/readback",
        "WhatsApp 3792/9777/4004 capabilities and channel permissions",
        "Google Calendar/Business Profile and weather/tide sources",
        "Share templates and metadata tests, R35 Academy/rewards, GitHub sync R28+, accessibility"
      ],
      "sharing": "One canonical room dossier with public commercial projection and authorized internal/guest-specific projections. WhatsApp and Portal share task identity, idempotency, consent, receipts and source verification. No credentials or guest data in public links; expiring authorized access; previews not guaranteed. Media Master originals, verified URLs, official logos. No actual send.",
      "version": "R33",
      "components": [
        {
          "id": "C01",
          "name": "Recepción",
          "design": "Llegadas/salidas/en casa, filtros compactos, hora clima mareas agenda, acciones por reserva",
          "capabilities": [
            "daily_brief",
            "guest_assistant"
          ]
        },
        {
          "id": "C02",
          "name": "Reservas",
          "design": "Identidad PMS, fechas, estado, ocupantes, tarifas, enlace exacto verificado",
          "capabilities": [
            "guest_assistant",
            "guest_handoff"
          ]
        },
        {
          "id": "C03",
          "name": "Check-in/out",
          "design": "Checklist, identidad y pagos según política, acción autorizada Kross y lectura posterior",
          "capabilities": [
            "guest_assistant",
            "work_tasks"
          ]
        },
        {
          "id": "C04",
          "name": "Huéspedes y CRM",
          "design": "Relations, consentimiento, preferencias, historial, no fusionar por nombre",
          "capabilities": [
            "guest_assistant",
            "contacts_assistant"
          ]
        },
        {
          "id": "C05",
          "name": "Conversaciones",
          "design": "WhatsApp bidireccional, identidad, deduplicación, borradores, acuses, tarea canónica",
          "capabilities": [
            "guest_reply_draft",
            "team_messages",
            "message_to_task"
          ]
        },
        {
          "id": "C06",
          "name": "Cotizaciones",
          "design": "Disponibilidad y tarifa fuente, impuestos/cargos, vigencia, enlace directo",
          "capabilities": [
            "guest_reply_draft",
            "revenue_dashboard"
          ]
        },
        {
          "id": "C07",
          "name": "Habitaciones y villas",
          "design": "Botones uniformes sin numeral visible, villas tres en línea, identidad canónica, descripción ES/EN, camas, capacidad, amenidades, galería mínimo 4 fotos por habitación, acceso, checklist específico, historial, tareas, reserva, compartir ficha",
          "capabilities": [
            "asset_search",
            "housekeeping_work",
            "inspections"
          ]
        },
        {
          "id": "C08",
          "name": "Servicios",
          "design": "Solicitudes, responsables departamentales, precio autorizado y confirmación",
          "capabilities": [
            "guest_assistant",
            "work_tasks"
          ]
        },
        {
          "id": "C09",
          "name": "Experiencias",
          "design": "Oferta propia/autorizada, disponibilidad y condiciones, no divulgar proveedores restringidos",
          "capabilities": [
            "experiences"
          ]
        },
        {
          "id": "C10",
          "name": "Fidelización",
          "design": "Consentimiento, preferencias y seguimiento",
          "capabilities": [
            "guest_assistant",
            "guest_reply_draft"
          ]
        },
        {
          "id": "C11",
          "name": "Reputación",
          "design": "Google Business Profile y OTA, fuentes, respuestas autorizadas",
          "capabilities": [
            "market_research",
            "guest_reply_draft"
          ]
        },
        {
          "id": "C12",
          "name": "Bienvenida y acceso",
          "design": "Instrucciones versionadas por unidad, idioma, mapa y acceso privado temporal; no publicar claves",
          "capabilities": [
            "knowledge_answers",
            "guest_reply_draft"
          ]
        },
        {
          "id": "C13",
          "name": "Inteligencia local",
          "design": "Servicios, clima, mareas, horarios, fuentes y vigencia",
          "capabilities": [
            "market_research",
            "business_search"
          ]
        },
        {
          "id": "C14",
          "name": "Compartir y exportar",
          "design": "Ficha pública vs interna, WhatsApp texto/imagen/PDF/enlace, metadatos Open Graph y favicon, imagen original autorizada, preview dependiente del cliente, verificar enlaces y permisos",
          "capabilities": [
            "guest_reply_draft",
            "asset_search"
          ]
        },
        {
          "id": "C15",
          "name": "Sense y seguimiento",
          "design": "Captura autorizada, evidencia, tareas desde WhatsApp y Portal, acuse y verificación",
          "capabilities": [
            "report_issue",
            "work_tasks"
          ]
        }
      ]
    },
    "portal_finance_design_r34_20261217": {
      "next": "R35 Personas y DreamTeam: academy, role manuals, feedback, recognition, payroll and privacy",
      "rules": [
        "Separate business/personal/patrimonial scopes and CRC/USD; consolidated only with authorized FX source/date and eliminations",
        "Kross reservation/revenue vs bank settlement vs invoice vs accounting vs fiscal authority; no payment proof from calendar",
        "No actual payment, tax filing, payroll or posting; authorized writer and source readback required",
        "Use navy/gold compact, equal icon tiles, no unnecessary dropdown/scroll, persistent prompt, share only authorized projections",
        "All demo numbers synthetic"
      ],
      "status": "conceptual_candidate",
      "pending": [
        "Full-year accounting and tax evidence, TRIBU access, processor fees and retention comparison",
        "DreamPoints budget and labor/tax policy, anonymous feedback privacy design R35",
        "Canonical writers, RLS, source freshness, GitHub sync R28+, original media and accessibility"
      ],
      "version": "R34",
      "components": [
        {
          "id": "F01",
          "name": "Contabilidad",
          "design": "Libro, devengo, cuentas, períodos, evidencia y ajustes trazables",
          "capabilities": [
            "invoice_workflow",
            "reconciliation"
          ]
        },
        {
          "id": "F02",
          "name": "Tesorería",
          "design": "Liquidez, obligaciones y previsiones por moneda",
          "capabilities": [
            "payment_calendar"
          ]
        },
        {
          "id": "F03",
          "name": "PayFlow",
          "design": "Calendario de pagos, vencimientos, aprobación, comprobante y conciliación",
          "capabilities": [
            "payment_calendar",
            "approvals"
          ]
        },
        {
          "id": "F04",
          "name": "Caja",
          "design": "Cierres Kross, efectivo y tarjetas por moneda, diferencias",
          "capabilities": [
            "finance_exceptions",
            "reconciliation"
          ]
        },
        {
          "id": "F05",
          "name": "Bancos",
          "design": "Movimientos, saldos fuente, cuentas por titular y moneda",
          "capabilities": [
            "reconciliation"
          ]
        },
        {
          "id": "F06",
          "name": "Conciliación",
          "design": "Cruce PMS/OTA/procesador/banco/factura, comisiones, retenciones, devoluciones, excepciones",
          "capabilities": [
            "reconciliation"
          ]
        },
        {
          "id": "F07",
          "name": "Facturación",
          "design": "Quovis actual y Alegra histórico/futuro sujeto a verificación, factura no pago",
          "capabilities": [
            "invoice_workflow"
          ]
        },
        {
          "id": "F08",
          "name": "Ingresos",
          "design": "Habitaciones, villas, servicios, canales, neto y bruto sin duplicar",
          "capabilities": [
            "revenue_dashboard",
            "reconciliation"
          ]
        },
        {
          "id": "F09",
          "name": "Gastos",
          "design": "Proveedor, categoría, centro de costo, documento y aprobación",
          "capabilities": [
            "invoice_workflow"
          ]
        },
        {
          "id": "F10",
          "name": "Fiscal",
          "design": "Hacienda TRIBU, obligaciones, crédito fiscal, retenciones, expediente anual, revisión profesional",
          "capabilities": [
            "finance_exceptions",
            "invoice_workflow"
          ]
        },
        {
          "id": "F11",
          "name": "Presupuestos",
          "design": "Plan vs real, desviaciones, responsables",
          "capabilities": [
            "executive_decisions"
          ]
        },
        {
          "id": "F12",
          "name": "Rentabilidad",
          "design": "Margen por unidad, canal, servicio, período; costos atribuibles",
          "capabilities": [
            "revenue_dashboard"
          ]
        },
        {
          "id": "F13",
          "name": "Inversiones",
          "design": "Patrimonio y proyectos, escenarios y riesgos, sin duplicar activos",
          "capabilities": [
            "project_portfolio",
            "executive_decisions"
          ]
        },
        {
          "id": "F14",
          "name": "Ahorros",
          "design": "Procesadores, comisiones, desperdicio, ahorro neto verificado",
          "capabilities": [
            "finance_exceptions"
          ]
        },
        {
          "id": "F15",
          "name": "Proyecciones",
          "design": "Flujo 7/30/90 días, supuestos y sensibilidad",
          "capabilities": [
            "payment_calendar",
            "executive_decisions"
          ]
        },
        {
          "id": "F16",
          "name": "Auditoría",
          "design": "Evidencia, excepciones, cierre y revisión independiente",
          "capabilities": [
            "reconciliation",
            "approvals"
          ]
        },
        {
          "id": "F17",
          "name": "DreamPoints",
          "design": "Presupuesto, canje, aprobación, tratamiento laboral/fiscal, sin activar",
          "capabilities": [
            "recognition_points",
            "payroll_self"
          ]
        },
        {
          "id": "F18",
          "name": "Sense y documentos",
          "design": "Captura factura, extracción, deduplicación, validación, original único",
          "capabilities": [
            "invoice_workflow",
            "asset_search"
          ]
        }
      ],
      "owner_feedback": {
        "ideas": "DreamTeam anonymous or named feedback for hotel, processes, TORO, service and personal development; confidential channel, anti-retaliation, no identifying metadata exposed, named recognition only with consent, triage, response, implementation and measured outcomes; R35 detailed design",
        "rooms": "Uniform room tiles and tabs, property color tint separate from urgency, apartment icon only verified, three villas plus full-property commercial/operational dossier; website-style commercial presentation, no mandatory grid/list format; reuse canonical room data, no inventory claims"
      }
    },
    "portal_systems_design_r39_20261217": {
      "next": "R40 Mi espacio y MAU",
      "audit": {
        "agents": {
          "adoption": "UNVERIFIED",
          "directors": 6,
          "latest_receipt": "TORO-AGENTS-20261217-R08",
          "canonical_skills": [
            "toro-brain",
            "tere-revenue",
            "rico-operations",
            "fiona-finance",
            "sky-growth",
            "sobresito-systems"
          ],
          "runtime_verified_in_receipt": 0
        },
        "catalog": {
          "total": 54,
          "partial": 19,
          "planned": 1,
          "runtime": "unverified",
          "families": 21,
          "specified": 14,
          "implemented_foundation": 20
        },
        "sources": [
          "toro_master_architecture_20261216_v1",
          "toro_product_capability_registry_v1",
          "toro_agent_architecture_v1",
          "dreamcatcher_system_database_directory_v1"
        ],
        "blockers": "existing remaining_blocker_crosswalk and verification_crosswalk reused; no live probe",
        "resource_types": 16
      },
      "rules": [
        "R27–R38 and R31.1 retained; R37 visual directions prevail",
        "No new agent, schema, permission, schedule, runtime or production change",
        "Registered/connected/tested/read/write/verified distinct; unknown not zero; receipt expiry",
        "One inventory and canonical writer per object; no secret exposure; source readback",
        "Reuse existing cycles and deduplicate dependency incidents",
        "Kross/WeSpeak remain authority until verified migration; no paid API activation"
      ],
      "status": "conceptual_candidate",
      "pending": [
        "Full live tool/connector/subagent/skill inventory and permission matrix",
        "Runtime acceptance for 54 capabilities, writer/RLS tests, restore drill",
        "Kross/WeSpeak functional audit, WhatsApp channel identity and bidirectional receipts, Google sync",
        "GitHub R28+ documentary sync, official logo, responsive/accessibility",
        "R41+ universal resource crosswalk and final checklist"
      ],
      "version": "R39",
      "components": [
        {
          "id": "S01",
          "name": "Tools",
          "design": "Directory of callable actions, owner, schema, cost, risk, permissions, test receipt",
          "capabilities": [
            "tool_connections",
            "asset_search"
          ]
        },
        {
          "id": "S02",
          "name": "Connections",
          "design": "Source adapter, account scope, read/write capability, expiry, health, dependency incident",
          "capabilities": [
            "connector_health",
            "tool_connections"
          ]
        },
        {
          "id": "S03",
          "name": "Capabilities",
          "design": "54 canonical catalog rows, lifecycle distinct from runtime acceptance; reuse/extend/merge/new/retire",
          "capabilities": [
            "system_health"
          ]
        },
        {
          "id": "S04",
          "name": "Agents",
          "design": "Six directors, canonical skills, delegated subagents not new authorities, evaluation and receipts",
          "capabilities": [
            "direct_toro",
            "system_health"
          ]
        },
        {
          "id": "S05",
          "name": "Skills",
          "design": "Versioned reusable methods, playbooks, input/output, tests and ownership",
          "capabilities": [
            "knowledge_answers"
          ]
        },
        {
          "id": "S06",
          "name": "Models",
          "design": "Task routing by quality latency cost privacy, escalation, fallback and budget",
          "capabilities": [
            "system_health"
          ]
        },
        {
          "id": "S07",
          "name": "Automation",
          "design": "Trigger, schedule, owner, idempotency, receipt, quiet hours, retry limits, reuse cycles",
          "capabilities": [
            "work_tasks",
            "notifications"
          ]
        },
        {
          "id": "S08",
          "name": "Infrastructure",
          "design": "Supabase/GitHub/Vercel/AWS/OpenClaw roles, revision, observability and resource health",
          "capabilities": [
            "system_health"
          ]
        },
        {
          "id": "S09",
          "name": "Security",
          "design": "Guardian, least privilege, tenant/role scope, RLS, secret vault, audit, no credential exposure",
          "capabilities": [
            "approvals",
            "memory_control"
          ]
        },
        {
          "id": "S10",
          "name": "Permissions",
          "design": "Action scope, expiry, revocation, delegated authority, read/write separation",
          "capabilities": [
            "approvals"
          ]
        },
        {
          "id": "S11",
          "name": "Backups",
          "design": "Inventory, encryption, retention, independent copy, restore tests and RPO/RTO",
          "capabilities": [
            "backup_recovery"
          ]
        },
        {
          "id": "S12",
          "name": "Continuity",
          "design": "Fallback, incident dedup, recovery runbook, readback and no silent replay",
          "capabilities": [
            "backup_recovery",
            "connector_health"
          ]
        },
        {
          "id": "S13",
          "name": "Costs",
          "design": "Actual subscription and usage, cost per accepted result, budget and net savings",
          "capabilities": [
            "system_health"
          ]
        },
        {
          "id": "S14",
          "name": "Genesis",
          "design": "Need→existing capability→alternatives→risk/cost→approval→test→catalog",
          "capabilities": [
            "tool_connections",
            "builder_queue"
          ]
        },
        {
          "id": "S15",
          "name": "Guardian",
          "design": "Security controls, policy, evidence, escalation, no independent permissions",
          "capabilities": [
            "system_health",
            "approvals"
          ]
        },
        {
          "id": "S16",
          "name": "Builder",
          "design": "Inspect, spec, branch, tests, review, deploy gate, rollback, acceptance",
          "capabilities": [
            "builder_queue"
          ]
        },
        {
          "id": "S17",
          "name": "Evolution",
          "design": "Radar, learning, versioning, migration, retirement and compatibility",
          "capabilities": [
            "market_research",
            "builder_queue"
          ]
        },
        {
          "id": "S18",
          "name": "Vendor independence",
          "design": "Kross/WeSpeak authorized read-only inventory, parity, costs, parallel read validation, migration gates",
          "capabilities": [
            "connector_health",
            "builder_queue"
          ]
        },
        {
          "id": "S19",
          "name": "Comms and Planner",
          "design": "Shared Inbox/Planner, canonical identity, channel receipts, dedup, permissions, source authority",
          "capabilities": [
            "team_messages",
            "message_to_task",
            "calendar_assistant",
            "notifications"
          ]
        },
        {
          "id": "S20",
          "name": "Runtime acceptance",
          "design": "Evidence per action: source, identity, timestamp, scope, expected/actual, readback, expiry; no catalog-to-live inference",
          "capabilities": [
            "system_health",
            "connector_health"
          ]
        }
      ]
    },
    "portal_filter_layout_r31_1_20261217": {
      "next": "R32 Operación; preserve R31 and prior records",
      "rules": [
        "Prefer compact horizontal scroll chips for small agent/department sets; segmented controls for 2–4 options; searchable compact popover for long lists",
        "No fixed or minimum height for filter wrapper; natural content height, no flex growth on filter row; constrain scrolling to results only; no clipping",
        "Keep labels single line where feasible, 44px touch target, visible selected state, accessible keyboard and screen reader",
        "Apply across all portal sections and future chat previews; test Android portrait/landscape, tablet, desktop, day/night, empty and long lists"
      ],
      "status": "design_rule_candidate",
      "version": "R31.1",
      "observed": "Owner Android screenshot: Todos selector has excessive vertical whitespace and lower content clipping; repeated across dropdown sections; root cause unverified"
    },
    "portal_personal_design_r40_20261217": {
      "next": "R41+ Recursos universales y consolidación final",
      "rules": [
        "MAU is personal assistance experience not new agent",
        "One canonical task/event/contact/document; scope-specific views and writers",
        "No actual messages, bookings, payments, sensor capture or external changes",
        "All demos synthetic; unknown not zero"
      ],
      "vault": {
        "rules": "Default private; explicit purpose-limited projection with recipient, expiry and revocation; no employer access to personal content, no personal activity scoring; shared data remains traceable; no new schema or grants",
        "scopes": [
          "personal_private",
          "work_private",
          "work_org",
          "shared",
          "system"
        ]
      },
      "google": "Preferred interoperable ecosystem, 17 documented families; Calendar only real human commitments and verified obligations, agent execution stays internal; no runtime claim",
      "status": "conceptual_candidate",
      "visual": "R37 compact context/prompt/signature, adaptive narrative, agenda, lists, uniform icons, view more, day/night, accessible, no unnecessary scroll",
      "pending": [
        "User Vault RLS and cross-scope tests, personal identity and account consent",
        "Google and WhatsApp runtime verification, Inbox/Planner detailed crosswalk",
        "Memory retention/export/deletion and personal financial separation",
        "GitHub R28+ sync, official logo, responsive/accessibility, full resource audit"
      ],
      "sources": [
        "real_life_google_alignment_20261217",
        "portal_assets_design_r37_20261217",
        "portal_direction_design_r38_20261217",
        "portal_systems_design_r39_20261217"
      ],
      "version": "R40",
      "components": [
        {
          "id": "M01",
          "name": "Asistente MAU",
          "design": "Personal contextual assistant; reuse TORO intelligence, not new agent",
          "capabilities": [
            "ask_toro",
            "direct_toro"
          ]
        },
        {
          "id": "M02",
          "name": "Perfil",
          "design": "Personal preferences and identity distinct from employment profile",
          "capabilities": [
            "employee_profile",
            "personal_memory"
          ]
        },
        {
          "id": "M03",
          "name": "Agenda",
          "design": "Authorized commitments, timezone, reminders and source",
          "capabilities": [
            "calendar_assistant"
          ]
        },
        {
          "id": "M04",
          "name": "Planner personal",
          "design": "Day/week/month, goals, dependencies, private events, no duplicate task",
          "capabilities": [
            "personal_tasks",
            "personal_projects",
            "calendar_assistant"
          ]
        },
        {
          "id": "M05",
          "name": "Tareas",
          "design": "Capture, prioritize, complete, evidence when needed",
          "capabilities": [
            "personal_tasks"
          ]
        },
        {
          "id": "M06",
          "name": "Correo e Inbox",
          "design": "Private account scope, drafts, consent, follow-up, authorized send",
          "capabilities": [
            "email_assistant",
            "notifications"
          ]
        },
        {
          "id": "M07",
          "name": "Contactos",
          "design": "Provenance, dedup, relationship, consent, no name-only merge",
          "capabilities": [
            "contacts_assistant"
          ]
        },
        {
          "id": "M08",
          "name": "Documentos",
          "design": "Original, version, permissions, extraction and expiry",
          "capabilities": [
            "personal_documents",
            "asset_search"
          ]
        },
        {
          "id": "M09",
          "name": "Viajes",
          "design": "Itinerary, bookings, documents, costs and verified sources",
          "capabilities": [
            "travel_assistant"
          ]
        },
        {
          "id": "M10",
          "name": "Finanzas personales",
          "design": "Separate ledger, currency, obligations, budget, FIONA authorized only",
          "capabilities": [
            "finance_exceptions",
            "payment_calendar"
          ]
        },
        {
          "id": "M11",
          "name": "Patrimonio",
          "design": "Legal ownership, valuations, documents, no business double count",
          "capabilities": [
            "asset_search",
            "personal_projects"
          ]
        },
        {
          "id": "M12",
          "name": "Proyectos",
          "design": "Goals, milestones, resources, dependencies and outcomes",
          "capabilities": [
            "personal_projects"
          ]
        },
        {
          "id": "M13",
          "name": "Aprendizaje",
          "design": "Voluntary learning, AI literacy, progress and verified competence",
          "capabilities": [
            "training",
            "knowledge_answers"
          ]
        },
        {
          "id": "M14",
          "name": "Productividad",
          "design": "Focus, planning, routines, tools and optional reminders",
          "capabilities": [
            "personal_tasks",
            "calendar_assistant"
          ]
        },
        {
          "id": "M15",
          "name": "Bienestar",
          "design": "Optional private support, no diagnosis, surveillance or employer access",
          "capabilities": [
            "personal_memory",
            "memory_control"
          ]
        },
        {
          "id": "M16",
          "name": "Memoria",
          "design": "Observed/candidate/confirmed/superseded/expired/deleted, provenance and controls",
          "capabilities": [
            "personal_memory",
            "memory_control"
          ]
        },
        {
          "id": "M17",
          "name": "Privacidad",
          "design": "User Vault, purpose, scope, consent, revocation, export and deletion policy",
          "capabilities": [
            "memory_control",
            "approvals"
          ]
        },
        {
          "id": "M18",
          "name": "Personalización",
          "design": "Theme, density, favorites, language, currency, depth and accessibility",
          "capabilities": [
            "ask_toro",
            "memory_control"
          ]
        },
        {
          "id": "M19",
          "name": "Conexiones personales",
          "design": "Google/WhatsApp authorized account scope, no automatic grants",
          "capabilities": [
            "tool_connections",
            "connector_health"
          ]
        },
        {
          "id": "M20",
          "name": "Studio y Sense",
          "design": "Private creation and authorized multimodal capture, originals and sharing",
          "capabilities": [
            "content_control",
            "asset_search"
          ]
        }
      ]
    },
    "portal_direction_design_r38_20261217": {
      "next": "R39 Sistemas y SOBRESITO",
      "inbox": "One Comms projection, distinguish notifications/conversations/reviews/posts, verified channel identity, dedup, consent/suppression, role access, SLA, drafts and authorized send, delivery receipt not resolution; no personal message leakage",
      "prior": "R27–R37 and R31.1 retained",
      "rules": [
        "No new agent, schema, schedule, permission or runtime implementation",
        "No automatic high-risk payment, legal, employment or irreversible actions; explicit approval",
        "Actual results only with receipts; unknown not zero; demo synthetic",
        "Reuse existing cycles and deduplicate incidents; no hidden background work claims"
      ],
      "status": "conceptual_candidate",
      "vendor": "Read-only authorized audit later, native exports/docs, capability-by-capability parity, total cost including maintenance/security, parallel read validation, migration gates and rollback; Kross and WeSpeak retain current authority until verified transition",
      "visual": "R37 thin contextual bar, compact prompt, subtle one-line signature, equal tiles, adaptive varied charts/timeline/decision dossier/list, no unnecessary scroll, day/night, contextual help",
      "pending": [
        "R39 runtime inventory, permissions, writers, dependency audit",
        "R40 personal scope and privacy",
        "R41+ detailed Inbox/Planner/Tools/Sense and 18-area crosswalk",
        "Kross/WeSpeak read-only audit, migration feasibility and cost",
        "R28+ GitHub sync, official logo, responsive/accessibility, DreamTeam parity and rewards policy"
      ],
      "planner": "One canonical task/event identity, distinguish reservation/shift/payment/event/task, source authority and timezone, conflicts, dependencies, capacity, no duplicate calendars or writers; Google sync pending",
      "version": "R38",
      "autonomy": [
        [
          "A0",
          "Observe/read authorized"
        ],
        [
          "A1",
          "Recommend"
        ],
        [
          "A2",
          "Prepare draft and approval"
        ],
        [
          "A3",
          "Execute reversible within explicit delegated scope"
        ],
        [
          "A4",
          "Coordinate verify escalate within scope; no expanded permissions"
        ]
      ],
      "components": [
        {
          "id": "D01",
          "name": "Estrategia",
          "design": "Objetivos, horizonte, responsables, métricas y revisión",
          "capabilities": [
            "executive_decisions",
            "project_portfolio"
          ]
        },
        {
          "id": "D02",
          "name": "Decisiones",
          "design": "Expediente con alternativas, evidencia, impacto, riesgo, autoridad y vencimiento",
          "capabilities": [
            "executive_decisions",
            "approvals"
          ]
        },
        {
          "id": "D03",
          "name": "Prioridades",
          "design": "Impacto, urgencia, dependencia, capacidad y siguiente acción",
          "capabilities": [
            "daily_brief",
            "work_tasks"
          ]
        },
        {
          "id": "D04",
          "name": "Oportunidades",
          "design": "Hipótesis, valor incremental, costo, esfuerzo y medición",
          "capabilities": [
            "market_research",
            "project_portfolio"
          ]
        },
        {
          "id": "D05",
          "name": "Riesgos",
          "design": "Probabilidad/impacto, controles, propietario, escalamiento",
          "capabilities": [
            "system_health",
            "finance_exceptions"
          ]
        },
        {
          "id": "D06",
          "name": "Proyectos",
          "design": "Hitos, dependencias, presupuesto, entregables y aceptación",
          "capabilities": [
            "project_portfolio",
            "work_tasks"
          ]
        },
        {
          "id": "D07",
          "name": "Resultados",
          "design": "Meta vs real, fuente, período, cobertura y evidencia",
          "capabilities": [
            "daily_brief",
            "revenue_dashboard"
          ]
        },
        {
          "id": "D08",
          "name": "Gerencia autónoma",
          "design": "Observar, comprender, priorizar, decidir, ejecutar, verificar, medir y aprender",
          "capabilities": [
            "direct_toro",
            "assign_delegate"
          ]
        },
        {
          "id": "D09",
          "name": "Agentes",
          "design": "Seis especialistas, capacidad real, recibos, costos y bloqueos comunes",
          "capabilities": [
            "direct_toro",
            "system_health"
          ]
        },
        {
          "id": "D10",
          "name": "Planner",
          "design": "Día/semana/mes/timeline, capacidad, dependencias, Google Calendar y Kross; mismo objeto",
          "capabilities": [
            "calendar_assistant",
            "work_tasks",
            "shift_schedule",
            "payment_calendar"
          ]
        },
        {
          "id": "D11",
          "name": "Inbox",
          "design": "Omnicanal, CRM, plantillas, revisión, asignación, SLA, consentimiento, acuse y seguimiento",
          "capabilities": [
            "team_messages",
            "guest_reply_draft",
            "message_to_task",
            "notifications"
          ]
        },
        {
          "id": "D12",
          "name": "Optimización",
          "design": "Costo neto, beneficio, esfuerzo, riesgo, aprendizaje y reutilización",
          "capabilities": [
            "finance_exceptions",
            "market_research"
          ]
        },
        {
          "id": "D13",
          "name": "Simulación",
          "design": "Supuestos explícitos, escenarios, sensibilidad y límites",
          "capabilities": [
            "executive_decisions",
            "revenue_dashboard"
          ]
        },
        {
          "id": "D14",
          "name": "Auditoría",
          "design": "Evidencia, controles, excepciones, independencia y restauración",
          "capabilities": [
            "reconciliation",
            "backup_recovery"
          ]
        },
        {
          "id": "D15",
          "name": "Aprendizaje",
          "design": "Hallazgo a candidato, revisión, versión, adopción y medición",
          "capabilities": [
            "knowledge_answers",
            "training"
          ]
        },
        {
          "id": "D16",
          "name": "Gobernanza",
          "design": "Autoridad por acción, ámbito, expiración, reversibilidad y trazabilidad",
          "capabilities": [
            "approvals",
            "memory_control"
          ]
        },
        {
          "id": "D17",
          "name": "Independencia tecnológica",
          "design": "Kross/WeSpeak inventario funcional, costo total, paridad, migración y rollback",
          "capabilities": [
            "tool_connections",
            "connector_health",
            "builder_queue"
          ]
        },
        {
          "id": "D18",
          "name": "Economía de ejecución",
          "design": "Costo por resultado aceptado, latencia, ahorro neto, no doble conteo",
          "capabilities": [
            "system_health",
            "project_portfolio"
          ]
        }
      ],
      "decision_contract": "Evidence, alternatives including no action, impact, cost, risk, dependencies, scope, approval expiry, owner, acceptance, rollback, source receipt; hard gates override score"
    },
    "portal_subsection_audit_r28_20261217": {
      "next": "R29 Inicio y Trabajo: detailed screen contracts; finish inventory gaps incrementally before approval",
      "notes": [
        "Primary portal location is proposed, not ownership or grant; team_messages also Work; calendar universal; asset_search also Patrimonio; experiences also Clientes; approvals universal.",
        "Identity, Agents, Data, Exchange lack explicit standalone ownership rows; not evidence of missing runtime.",
        "Patrimonio has no exclusive catalog row; reuse Assets/Finance/Projects/Governance; explicit contract lifecycle, fiscal, procurement, pricing/distribution, universal CRM/work orders, sustainability, risk and simulation remain candidates.",
        "Sense and Tools use shared adapters/extractor; no new agent. Recognition planned, training partial. Preserve R26 compact design and R27.",
        "Runtime, all tools/skills/rules/data/permissions and detailed subsections not exhaustively audited. No implementation."
      ],
      "status": "documentary_crosswalk_partial_audit",
      "version": "R28",
      "previous": "portal_recovery_r27_20261217",
      "subsystems": {
        "Core": "TORO/Inicio/Dirección",
        "Data": "Transversal/Sistemas",
        "Comms": "Trabajo/Clientes/TORO",
        "Tools": "Recursos/Sistemas",
        "Agents": "TORO/Sistemas",
        "Assets": "Patrimonio/Recursos/Operación",
        "Growth": "Crecimiento",
        "Guests": "Clientes",
        "People": "Personas/Trabajo",
        "Builder": "Sistemas/Studio",
        "Finance": "Dinero/Patrimonio",
        "Revenue": "Crecimiento",
        "Systems": "Sistemas",
        "Channels": "Crecimiento/Sistemas",
        "Exchange": "Condicional; sin destino activo",
        "Identity": "Transversal/Mi espacio",
        "Personal": "Mi espacio",
        "Projects": "Trabajo/Dirección",
        "Research": "Radar/Crecimiento",
        "Knowledge": "Recursos",
        "Governance": "Dirección/Sistemas",
        "Operations": "Operación"
      },
      "source_blob": "475c749eb184083605e21cf130bd01892e3fade0",
      "capabilities": [
        {
          "key": "ask_toro",
          "name": "Preguntar a TORO",
          "risk": "L0-L4",
          "contexts": [
            "personal",
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "partial",
          "delivery_shape": "surface",
          "support_agents": [],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Core",
          "portal_candidate": "TORO",
          "capability_family": "toro_entry",
          "new_agent_required": false
        },
        {
          "key": "daily_brief",
          "name": "Resumen de hoy",
          "risk": "L0",
          "contexts": [
            "personal",
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "partial",
          "delivery_shape": "composite",
          "support_agents": [
            "FIONA",
            "RICO",
            "TERE",
            "SKY",
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Core",
          "portal_candidate": "Inicio",
          "capability_family": "executive_control",
          "new_agent_required": false
        },
        {
          "key": "personal_tasks",
          "name": "Tareas y recordatorios personales",
          "risk": "L2",
          "contexts": [
            "personal"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "workflow",
          "support_agents": [],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Personal",
          "portal_candidate": "Mi espacio",
          "capability_family": "personal_productivity",
          "new_agent_required": false
        },
        {
          "key": "work_tasks",
          "name": "Mis tareas de trabajo",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Projects",
          "portal_candidate": "Trabajo",
          "capability_family": "work_management",
          "new_agent_required": false
        },
        {
          "key": "calendar_assistant",
          "name": "Agenda y calendario",
          "risk": "L3",
          "contexts": [
            "personal",
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "workflow",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Tools",
          "portal_candidate": "Mi espacio",
          "capability_family": "personal_productivity",
          "new_agent_required": false
        },
        {
          "key": "email_assistant",
          "name": "Asistente de correo",
          "risk": "L3",
          "contexts": [
            "personal",
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "composite",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Tools",
          "portal_candidate": "Mi espacio",
          "capability_family": "personal_productivity",
          "new_agent_required": false
        },
        {
          "key": "contacts_assistant",
          "name": "Contactos y seguimiento",
          "risk": "L2",
          "contexts": [
            "personal",
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "workflow",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Tools",
          "portal_candidate": "Mi espacio",
          "capability_family": "personal_productivity",
          "new_agent_required": false
        },
        {
          "key": "personal_memory",
          "name": "Memoria personal controlada",
          "risk": "L2",
          "contexts": [
            "personal"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "capability",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Personal",
          "portal_candidate": "Mi espacio",
          "capability_family": "personal_context",
          "new_agent_required": false
        },
        {
          "key": "memory_control",
          "name": "Qué sabe TORO de mí",
          "risk": "L2",
          "contexts": [
            "personal",
            "work_private"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "capability",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Personal",
          "portal_candidate": "Mi espacio",
          "capability_family": "personal_context",
          "new_agent_required": false
        },
        {
          "key": "tool_connections",
          "name": "Mis herramientas",
          "risk": "L3-L5",
          "contexts": [
            "personal",
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "SOBRESITO",
          "catalog_status": "specified",
          "delivery_shape": "workflow",
          "support_agents": [
            "TORO"
          ],
          "canonical_skill": "sobresito-systems",
          "subsystem_owner": "TORO Tools",
          "portal_candidate": "Sistemas",
          "capability_family": "systems_tools",
          "new_agent_required": false
        },
        {
          "key": "team_messages",
          "name": "Mensajes del equipo",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "capability",
          "support_agents": [],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Comms",
          "portal_candidate": "Clientes",
          "capability_family": "comms_coordination",
          "new_agent_required": false
        },
        {
          "key": "direct_toro",
          "name": "TORO Direct",
          "risk": "L0-L4",
          "contexts": [
            "personal",
            "work_private"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "surface",
          "support_agents": [],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Comms",
          "portal_candidate": "TORO",
          "capability_family": "toro_entry",
          "new_agent_required": false
        },
        {
          "key": "handoffs",
          "name": "Entregas y handoffs",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "workflow",
          "support_agents": [
            "TERE",
            "RICO",
            "FIONA",
            "SKY",
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Comms",
          "portal_candidate": "Trabajo",
          "capability_family": "comms_coordination",
          "new_agent_required": false
        },
        {
          "key": "message_to_task",
          "name": "Convertir conversación en tarea",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Comms",
          "portal_candidate": "Trabajo",
          "capability_family": "comms_coordination",
          "new_agent_required": false
        },
        {
          "key": "notifications",
          "name": "Notificaciones y resúmenes",
          "risk": "L1",
          "contexts": [
            "personal",
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Comms",
          "portal_candidate": "Inicio",
          "capability_family": "comms_coordination",
          "new_agent_required": false
        },
        {
          "key": "shift_schedule",
          "name": "Mi horario y turno",
          "risk": "L1",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "FIONA",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [
            "RICO"
          ],
          "canonical_skill": "fiona-finance",
          "subsystem_owner": "TORO People",
          "portal_candidate": "Personas",
          "capability_family": "people_self_service",
          "new_agent_required": false
        },
        {
          "key": "attendance_self",
          "name": "Mi asistencia",
          "risk": "L1",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "FIONA",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [],
          "canonical_skill": "fiona-finance",
          "subsystem_owner": "TORO People",
          "portal_candidate": "Personas",
          "capability_family": "people_self_service",
          "new_agent_required": false
        },
        {
          "key": "leave_requests",
          "name": "Vacaciones y permisos",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "FIONA",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [
            "TORO"
          ],
          "canonical_skill": "fiona-finance",
          "subsystem_owner": "TORO People",
          "portal_candidate": "Personas",
          "capability_family": "people_self_service",
          "new_agent_required": false
        },
        {
          "key": "payroll_self",
          "name": "Mi planilla/comprobante",
          "risk": "L3",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "FIONA",
          "catalog_status": "partial",
          "delivery_shape": "workflow",
          "support_agents": [],
          "canonical_skill": "fiona-finance",
          "subsystem_owner": "TORO People",
          "portal_candidate": "Personas",
          "capability_family": "people_self_service",
          "new_agent_required": false
        },
        {
          "key": "employee_profile",
          "name": "Mi perfil laboral",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "FIONA",
          "catalog_status": "partial",
          "delivery_shape": "capability",
          "support_agents": [
            "TORO"
          ],
          "canonical_skill": "fiona-finance",
          "subsystem_owner": "TORO People",
          "portal_candidate": "Personas",
          "capability_family": "people_self_service",
          "new_agent_required": false
        },
        {
          "key": "recognition_points",
          "name": "Reconocimiento y puntos",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "planned",
          "delivery_shape": "workflow",
          "support_agents": [
            "FIONA",
            "RICO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO People",
          "portal_candidate": "Personas",
          "capability_family": "people_development",
          "new_agent_required": false
        },
        {
          "key": "training",
          "name": "Capacitación y SOPs",
          "risk": "L1",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "partial",
          "delivery_shape": "composite",
          "support_agents": [
            "RICO",
            "FIONA"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO People + TORO Knowledge",
          "portal_candidate": "Personas",
          "capability_family": "people_development",
          "new_agent_required": false
        },
        {
          "key": "report_issue",
          "name": "Reportar problema con foto/audio",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "RICO",
          "catalog_status": "specified",
          "delivery_shape": "workflow",
          "support_agents": [
            "TERE",
            "SOBRESITO"
          ],
          "canonical_skill": "rico-operations",
          "subsystem_owner": "TORO Operations",
          "portal_candidate": "Operación",
          "capability_family": "operations_readiness",
          "new_agent_required": false
        },
        {
          "key": "maintenance_tasks",
          "name": "Mantenimiento",
          "risk": "L2-L3",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "RICO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "rico-operations",
          "subsystem_owner": "TORO Operations",
          "portal_candidate": "Operación",
          "capability_family": "operations_readiness",
          "new_agent_required": false
        },
        {
          "key": "housekeeping_work",
          "name": "Housekeeping y readiness",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "RICO",
          "catalog_status": "partial",
          "delivery_shape": "workflow",
          "support_agents": [
            "TERE"
          ],
          "canonical_skill": "rico-operations",
          "subsystem_owner": "TORO Operations",
          "portal_candidate": "Operación",
          "capability_family": "operations_readiness",
          "new_agent_required": false
        },
        {
          "key": "inspections",
          "name": "Inspecciones y rondas",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "RICO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "rico-operations",
          "subsystem_owner": "TORO Operations",
          "portal_candidate": "Operación",
          "capability_family": "operations_readiness",
          "new_agent_required": false
        },
        {
          "key": "guest_assistant",
          "name": "Asistente de huéspedes",
          "risk": "L3-L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TERE",
          "primary_agent": "TERE",
          "catalog_status": "partial",
          "delivery_shape": "capability",
          "support_agents": [
            "SKY",
            "RICO"
          ],
          "canonical_skill": "tere-revenue",
          "subsystem_owner": "TORO Guests / TORO TERE",
          "portal_candidate": "Clientes",
          "capability_family": "guest_lifecycle",
          "new_agent_required": false
        },
        {
          "key": "guest_reply_draft",
          "name": "Preparar respuesta a huésped",
          "risk": "L3",
          "contexts": [
            "work"
          ],
          "user_surface": "TERE",
          "primary_agent": "TERE",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "skill",
          "support_agents": [
            "RICO",
            "FIONA",
            "SKY"
          ],
          "canonical_skill": "tere-revenue",
          "subsystem_owner": "TORO Guests / TORO Comms",
          "portal_candidate": "Clientes",
          "capability_family": "guest_lifecycle",
          "new_agent_required": false
        },
        {
          "key": "guest_handoff",
          "name": "Escalar solicitud de huésped",
          "risk": "L2-L3",
          "contexts": [
            "work"
          ],
          "user_surface": "TERE",
          "primary_agent": "TERE",
          "catalog_status": "specified",
          "delivery_shape": "workflow",
          "support_agents": [
            "RICO",
            "FIONA",
            "SKY",
            "SOBRESITO",
            "TORO"
          ],
          "canonical_skill": "tere-revenue",
          "subsystem_owner": "TORO Guests / TORO Comms",
          "portal_candidate": "Clientes",
          "capability_family": "guest_lifecycle",
          "new_agent_required": false
        },
        {
          "key": "experiences",
          "name": "Tours y experiencias",
          "risk": "L2-L3",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "SKY",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "composite",
          "support_agents": [
            "TERE",
            "RICO",
            "FIONA"
          ],
          "canonical_skill": "sky-growth",
          "subsystem_owner": "TORO Guests / TORO Growth",
          "portal_candidate": "Crecimiento",
          "capability_family": "growth_products",
          "new_agent_required": false
        },
        {
          "key": "business_search",
          "name": "Buscar en la empresa",
          "risk": "L1",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "partial",
          "delivery_shape": "skill",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Knowledge / TORO Core",
          "portal_candidate": "Recursos",
          "capability_family": "knowledge_intelligence",
          "new_agent_required": false
        },
        {
          "key": "knowledge_answers",
          "name": "Preguntar por SOPs y conocimiento",
          "risk": "L1",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "skill",
          "support_agents": [
            "TERE",
            "RICO",
            "FIONA",
            "SKY",
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Knowledge",
          "portal_candidate": "Recursos",
          "capability_family": "knowledge_intelligence",
          "new_agent_required": false
        },
        {
          "key": "manager_team",
          "name": "Mi equipo",
          "risk": "L2-L3",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "partial",
          "delivery_shape": "capability",
          "support_agents": [
            "FIONA",
            "RICO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO People",
          "portal_candidate": "Personas",
          "capability_family": "people_management",
          "new_agent_required": false
        },
        {
          "key": "team_coverage",
          "name": "Cobertura del equipo",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "RICO",
          "catalog_status": "partial",
          "delivery_shape": "skill",
          "support_agents": [
            "FIONA",
            "TORO"
          ],
          "canonical_skill": "rico-operations",
          "subsystem_owner": "TORO People",
          "portal_candidate": "Personas",
          "capability_family": "people_management",
          "new_agent_required": false
        },
        {
          "key": "assign_delegate",
          "name": "Asignar y delegar",
          "risk": "L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "partial",
          "delivery_shape": "workflow",
          "support_agents": [],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Projects / TORO Governance",
          "portal_candidate": "Trabajo",
          "capability_family": "work_management",
          "new_agent_required": false
        },
        {
          "key": "approvals",
          "name": "Aprobaciones",
          "risk": "L3-L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [
            "FIONA",
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Governance",
          "portal_candidate": "Dirección",
          "capability_family": "governance",
          "new_agent_required": false
        },
        {
          "key": "executive_decisions",
          "name": "Decisiones",
          "risk": "L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "partial",
          "delivery_shape": "skill",
          "support_agents": [
            "TERE",
            "RICO",
            "FIONA",
            "SKY",
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Core / TORO Governance",
          "portal_candidate": "Dirección",
          "capability_family": "executive_control",
          "new_agent_required": false
        },
        {
          "key": "project_portfolio",
          "name": "Portafolio de proyectos",
          "risk": "L1-L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "capability",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Projects",
          "portal_candidate": "Dirección",
          "capability_family": "executive_control",
          "new_agent_required": false
        },
        {
          "key": "finance_exceptions",
          "name": "Excepciones financieras",
          "risk": "L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "FIONA",
          "catalog_status": "partial",
          "delivery_shape": "skill",
          "support_agents": [
            "TORO"
          ],
          "canonical_skill": "fiona-finance",
          "subsystem_owner": "TORO Finance / TORO FIONA",
          "portal_candidate": "Dinero",
          "capability_family": "finance_control",
          "new_agent_required": false
        },
        {
          "key": "invoice_workflow",
          "name": "Facturas y evidencia",
          "risk": "L3-L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "FIONA",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "fiona-finance",
          "subsystem_owner": "TORO Finance",
          "portal_candidate": "Dinero",
          "capability_family": "finance_control",
          "new_agent_required": false
        },
        {
          "key": "payment_calendar",
          "name": "Próximos pagos y obligaciones",
          "risk": "L3-L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "FIONA",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [
            "TORO"
          ],
          "canonical_skill": "fiona-finance",
          "subsystem_owner": "TORO Finance",
          "portal_candidate": "Dinero",
          "capability_family": "finance_control",
          "new_agent_required": false
        },
        {
          "key": "reconciliation",
          "name": "Conciliaciones",
          "risk": "L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "FIONA",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "composite",
          "support_agents": [
            "RICO",
            "SOBRESITO",
            "TORO"
          ],
          "canonical_skill": "fiona-finance",
          "subsystem_owner": "TORO Finance",
          "portal_candidate": "Dinero",
          "capability_family": "finance_control",
          "new_agent_required": false
        },
        {
          "key": "revenue_dashboard",
          "name": "Revenue y tarifas",
          "risk": "L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "partial",
          "delivery_shape": "capability",
          "support_agents": [
            "FIONA",
            "TERE",
            "SKY"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Revenue",
          "portal_candidate": "Crecimiento",
          "capability_family": "revenue_intelligence",
          "new_agent_required": false
        },
        {
          "key": "campaigns",
          "name": "Campañas y crecimiento",
          "risk": "L3",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "SKY",
          "catalog_status": "partial",
          "delivery_shape": "composite",
          "support_agents": [
            "TERE",
            "FIONA",
            "SOBRESITO",
            "TORO"
          ],
          "canonical_skill": "sky-growth",
          "subsystem_owner": "TORO Growth",
          "portal_candidate": "Crecimiento",
          "capability_family": "growth_demand",
          "new_agent_required": false
        },
        {
          "key": "content_control",
          "name": "Contenido web/canales",
          "risk": "L3-L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "SKY",
          "catalog_status": "partial",
          "delivery_shape": "workflow",
          "support_agents": [
            "SOBRESITO",
            "TERE"
          ],
          "canonical_skill": "sky-growth",
          "subsystem_owner": "TORO Channels",
          "portal_candidate": "Crecimiento",
          "capability_family": "growth_demand",
          "new_agent_required": false
        },
        {
          "key": "market_research",
          "name": "Investigación de mercado",
          "risk": "L1",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "SKY",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "skill",
          "support_agents": [
            "TORO"
          ],
          "canonical_skill": "sky-growth",
          "subsystem_owner": "TORO Research",
          "portal_candidate": "Crecimiento",
          "capability_family": "growth_demand",
          "new_agent_required": false
        },
        {
          "key": "asset_search",
          "name": "Buscar fotos/archivos/activos",
          "risk": "L1-L2",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "SOBRESITO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "skill",
          "support_agents": [
            "SKY",
            "RICO"
          ],
          "canonical_skill": "sobresito-systems",
          "subsystem_owner": "TORO Assets",
          "portal_candidate": "Recursos",
          "capability_family": "assets_information",
          "new_agent_required": false
        },
        {
          "key": "system_health",
          "name": "Salud de sistemas",
          "risk": "L1-L3",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "SOBRESITO",
          "catalog_status": "partial",
          "delivery_shape": "workflow",
          "support_agents": [
            "TORO"
          ],
          "canonical_skill": "sobresito-systems",
          "subsystem_owner": "TORO Systems",
          "portal_candidate": "Sistemas",
          "capability_family": "systems_reliability",
          "new_agent_required": false
        },
        {
          "key": "connector_health",
          "name": "Estado de conectores",
          "risk": "L1-L3",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "SOBRESITO",
          "catalog_status": "partial",
          "delivery_shape": "workflow",
          "support_agents": [
            "TORO"
          ],
          "canonical_skill": "sobresito-systems",
          "subsystem_owner": "TORO Tools / TORO Systems",
          "portal_candidate": "Sistemas",
          "capability_family": "systems_reliability",
          "new_agent_required": false
        },
        {
          "key": "backup_recovery",
          "name": "Backups y recuperación",
          "risk": "L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "SOBRESITO",
          "catalog_status": "partial",
          "delivery_shape": "workflow",
          "support_agents": [
            "TORO",
            "FIONA"
          ],
          "canonical_skill": "sobresito-systems",
          "subsystem_owner": "TORO Systems / TORO Governance",
          "portal_candidate": "Sistemas",
          "capability_family": "systems_reliability",
          "new_agent_required": false
        },
        {
          "key": "builder_queue",
          "name": "Cola de construcción/Codex",
          "risk": "L3-L4",
          "contexts": [
            "work"
          ],
          "user_surface": "TORO",
          "primary_agent": "SOBRESITO",
          "catalog_status": "implemented_foundation",
          "delivery_shape": "workflow",
          "support_agents": [
            "TORO"
          ],
          "canonical_skill": "sobresito-systems",
          "subsystem_owner": "TORO Builder",
          "portal_candidate": "Sistemas",
          "capability_family": "systems_builder",
          "new_agent_required": false
        },
        {
          "key": "travel_assistant",
          "name": "Viajes personales",
          "risk": "L2-L3",
          "contexts": [
            "personal"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "skill",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Personal / TORO Tools",
          "portal_candidate": "Mi espacio",
          "capability_family": "personal_productivity",
          "new_agent_required": false
        },
        {
          "key": "personal_documents",
          "name": "Mis documentos",
          "risk": "L2-L3",
          "contexts": [
            "personal"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "capability",
          "support_agents": [
            "SOBRESITO"
          ],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Personal / TORO Tools",
          "portal_candidate": "Mi espacio",
          "capability_family": "personal_context",
          "new_agent_required": false
        },
        {
          "key": "personal_projects",
          "name": "Mis proyectos personales",
          "risk": "L2",
          "contexts": [
            "personal"
          ],
          "user_surface": "TORO",
          "primary_agent": "TORO",
          "catalog_status": "specified",
          "delivery_shape": "capability",
          "support_agents": [],
          "canonical_skill": "toro-brain",
          "subsystem_owner": "TORO Personal / TORO Projects",
          "portal_candidate": "Mi espacio",
          "capability_family": "personal_productivity",
          "new_agent_required": false
        }
      ]
    },
    "portal_universal_design_r41_20261217": {
      "gaps": [
        "Universal CRM and work orders explicit contracts",
        "Procurement/inventory, contract lifecycle, fiscal, asset lifecycle, risk/insurance, sustainability, pricing/distribution, attribution, simulation, process discovery",
        "Personal scope mismatches: employee_profile work only; finance_exceptions/payment_calendar work only; training work only; require separate authorized personal projection, no inherited grants",
        "R37 asset components lack capability arrays; map explicitly before implementation",
        "Inbox and Planner runtime, exact source links, canonical writers, permissions, Kross/WeSpeak migration, DreamTeam parity, rewards, original media, logo, full tool inventory"
      ],
      "next": "R42 Consolidación y validación final: crosswalk gaps, permissions, GitHub sync and design acceptance; no implementation",
      "audit": {
        "method": "SQL crosswalk of R28 catalog keys vs R29–R40 component capability arrays; documentary coverage only; R37 components lack explicit capability arrays, require detailed crosswalk later",
        "missing": [],
        "unknown": [],
        "referenced": 54,
        "subsystems": 22,
        "prior_groups": 12,
        "functional_areas": 18,
        "prior_components": 204,
        "canonical_capabilities": 54
      },
      "dedup": [
        "Inbox one Comms engine; notification != conversation != review",
        "Planner one projection over canonical tasks/events/shifts/reservations/obligations",
        "Sense captures; Extractor interprets; Media Master preserves original; Relations links; Knowledge validates",
        "Studio creates; Builder implements software; Genesis evaluates capability; Guardian governs",
        "Radar discovers; Optimizer evaluates benefit; Simulator models; TORO coordinates",
        "DreamTeam labor vs Mi espacio private; one identity with scoped views",
        "Favorites/search/dossiers/activity are projections not parallel data stores"
      ],
      "status": "conceptual_first_pass_complete_not_implementation",
      "version": "R41",
      "checklist": [
        "Consolidate 18/22/54 crosswalk with per-component owner and scope",
        "Resolve gaps and duplicate writers; validate identity and permissions",
        "Approve navigation and visual system; test 320–1920px, zoom, keyboard, day/night, no clipping",
        "Recover official media and verify links, context sources, accessibility",
        "Synchronize GitHub documentary branch/PR and compare exact readback",
        "Define acceptance journeys, rollback and restore tests",
        "Prepare phased implementation only after authorization; no Word edits yet"
      ],
      "components": [
        {
          "id": "U01",
          "name": "Tools",
          "owner": "Tools/Systems",
          "capabilities": [
            "tool_connections",
            "connector_health"
          ]
        },
        {
          "id": "U02",
          "name": "Studio",
          "owner": "Growth/Builder",
          "capabilities": [
            "content_control",
            "builder_queue"
          ]
        },
        {
          "id": "U03",
          "name": "Media Master",
          "owner": "Assets",
          "capabilities": [
            "asset_search",
            "content_control"
          ]
        },
        {
          "id": "U04",
          "name": "Sense",
          "owner": "Tools/Data",
          "capabilities": [
            "report_issue",
            "invoice_workflow",
            "asset_search"
          ]
        },
        {
          "id": "U05",
          "name": "Inbox",
          "owner": "Comms",
          "capabilities": [
            "team_messages",
            "guest_reply_draft",
            "email_assistant",
            "notifications",
            "message_to_task"
          ]
        },
        {
          "id": "U06",
          "name": "Planner",
          "owner": "Projects/Tools",
          "capabilities": [
            "calendar_assistant",
            "work_tasks",
            "shift_schedule",
            "payment_calendar"
          ]
        },
        {
          "id": "U07",
          "name": "Knowledge",
          "owner": "Knowledge",
          "capabilities": [
            "knowledge_answers",
            "training"
          ]
        },
        {
          "id": "U08",
          "name": "Extractor",
          "owner": "Data/Knowledge",
          "capabilities": [
            "invoice_workflow",
            "asset_search",
            "knowledge_answers"
          ]
        },
        {
          "id": "U09",
          "name": "Relations",
          "owner": "Data/Guests",
          "capabilities": [
            "contacts_assistant",
            "guest_assistant"
          ]
        },
        {
          "id": "U10",
          "name": "Búsqueda",
          "owner": "Knowledge/Core",
          "capabilities": [
            "business_search",
            "asset_search"
          ]
        },
        {
          "id": "U11",
          "name": "Expedientes",
          "owner": "Assets/Data",
          "capabilities": [
            "asset_search",
            "project_portfolio"
          ]
        },
        {
          "id": "U12",
          "name": "Favoritos",
          "owner": "Personal/Tools",
          "capabilities": [
            "tool_connections",
            "personal_memory"
          ]
        },
        {
          "id": "U13",
          "name": "Actividad",
          "owner": "Comms/Core",
          "capabilities": [
            "notifications",
            "daily_brief"
          ]
        },
        {
          "id": "U14",
          "name": "Simulator",
          "owner": "Core/Finance",
          "capabilities": [
            "executive_decisions",
            "revenue_dashboard"
          ]
        },
        {
          "id": "U15",
          "name": "Radar",
          "owner": "Research",
          "capabilities": [
            "market_research"
          ]
        },
        {
          "id": "U16",
          "name": "Optimizer",
          "owner": "Core/Finance",
          "capabilities": [
            "finance_exceptions",
            "executive_decisions"
          ]
        },
        {
          "id": "U17",
          "name": "Genesis",
          "owner": "Tools/Builder",
          "capabilities": [
            "tool_connections",
            "builder_queue"
          ]
        },
        {
          "id": "U18",
          "name": "Guardian",
          "owner": "Governance/Systems",
          "capabilities": [
            "approvals",
            "system_health"
          ]
        },
        {
          "id": "U19",
          "name": "Builder",
          "owner": "Builder",
          "capabilities": [
            "builder_queue"
          ]
        }
      ],
      "subsystem_mapping_ref": "portal_subsection_audit_r28_20261217.subsystems",
      "area_surface_candidates": [
        {
          "area": "01",
          "surface": "Dirección"
        },
        {
          "area": "02",
          "surface": "Sistemas"
        },
        {
          "area": "03",
          "surface": "Recursos/Sistemas"
        },
        {
          "area": "04",
          "surface": "Dinero"
        },
        {
          "area": "05",
          "surface": "Dinero"
        },
        {
          "area": "06",
          "surface": "Patrimonio"
        },
        {
          "area": "07",
          "surface": "Dinero"
        },
        {
          "area": "08",
          "surface": "Personas"
        },
        {
          "area": "09",
          "surface": "Operación"
        },
        {
          "area": "10",
          "surface": "Clientes"
        },
        {
          "area": "11",
          "surface": "Operación/Dinero"
        },
        {
          "area": "12",
          "surface": "Crecimiento"
        },
        {
          "area": "13",
          "surface": "Clientes/Crecimiento"
        },
        {
          "area": "14",
          "surface": "Studio/Media"
        },
        {
          "area": "15",
          "surface": "Knowledge/Recursos"
        },
        {
          "area": "16",
          "surface": "TORO/Mi espacio"
        },
        {
          "area": "17",
          "surface": "Radar/Crecimiento"
        },
        {
          "area": "18",
          "surface": "Sistemas"
        }
      ]
    },
    "portal_operations_design_r32_20261217": {
      "next": "R33 Clientes y TERE; R35 Personas/DreamTeam includes academy and rewards",
      "rules": [
        "Reuse canonical tasks and execution contracts; no new schema or agent",
        "Kross exact reservation links and authorized write/readback pending; #27 duplicate not resolved",
        "Sense original media linked not duplicated; no silent capture",
        "Compact navy/gold, day/night, icons, local scroll, prompt +; R31.1 filters",
        "All examples synthetic; no operational execution"
      ],
      "status": "conceptual_candidate",
      "pending": [
        "R35 DreamTeam legacy UI parity, manuals and curriculum",
        "Rewards policy and budget, payroll/tax/labor validation",
        "Kross exact links, writer, room identity, source freshness",
        "Actual inventory/procurement/food safety protocols, inspection frequencies and thresholds",
        "Weather/tide sources, Google integration, responsive/accessibility, logos, full resource audit, GitHub sync R28+"
      ],
      "version": "R32",
      "components": [
        {
          "id": "O01",
          "name": "Habitaciones",
          "design": "Matriz por propiedad, estado comercial Kross separado de aseo/calidad/mantenimiento; expediente, llegada/salida, evidencia; #27 identidad pendiente",
          "capabilities": [
            "housekeeping_work",
            "inspections"
          ]
        },
        {
          "id": "O02",
          "name": "Aseo",
          "design": "Cola departamental, asumir atómicamente, checklist por habitación, amenidades, verificación",
          "capabilities": [
            "housekeeping_work"
          ]
        },
        {
          "id": "O03",
          "name": "Mantenimiento",
          "design": "Preventivo/correctivo, activos, diagnóstico, materiales, costos, pruebas",
          "capabilities": [
            "maintenance_tasks",
            "report_issue"
          ]
        },
        {
          "id": "O04",
          "name": "Lavandería",
          "design": "Lotes, ropa blanca, capacidad, entregas, pérdidas y calidad",
          "capabilities": [
            "work_tasks"
          ]
        },
        {
          "id": "O05",
          "name": "Piscinas y jacuzzis",
          "design": "Mediciones reales, protocolos y límites aprobados, bloqueo seguridad, registro y reapertura autorizada",
          "capabilities": [
            "inspections",
            "maintenance_tasks"
          ]
        },
        {
          "id": "O06",
          "name": "Inventario",
          "design": "Existencias, movimientos, mínimos, lotes, caducidad, conteo y diferencias; extensión candidata",
          "capabilities": [
            "asset_search"
          ]
        },
        {
          "id": "O07",
          "name": "Compras",
          "design": "Solicitud, cotización, aprobación, recepción, factura y FIONA; no duplicar proveedor",
          "capabilities": [
            "work_tasks",
            "approvals"
          ]
        },
        {
          "id": "O08",
          "name": "Gastronomía",
          "design": "Desayunos incluidos vs adicionales según reserva, higiene, preparación, costos y desperdicio",
          "capabilities": [
            "work_tasks",
            "inspections"
          ]
        },
        {
          "id": "O09",
          "name": "Inspecciones",
          "design": "Checklist versionado por área, conforme/falla/no aplica justificado, evidencia, reinspección, criticidad, no liberar por foto sola",
          "capabilities": [
            "inspections"
          ]
        },
        {
          "id": "O10",
          "name": "Activos",
          "design": "Expediente, QR, ubicación, garantía, historial, mantenimiento y costo",
          "capabilities": [
            "asset_search"
          ]
        },
        {
          "id": "O11",
          "name": "Incidencias",
          "design": "Sense foto/audio/video, deduplicar, prioridad, impacto, contención, asignación departamental",
          "capabilities": [
            "report_issue"
          ]
        },
        {
          "id": "O12",
          "name": "Órdenes",
          "design": "Vincular incidencia/activo/tarea, responsable, materiales, costo, ejecución, verificación y cierre",
          "capabilities": [
            "maintenance_tasks",
            "work_tasks"
          ]
        },
        {
          "id": "O13",
          "name": "Prevención",
          "design": "Calendario según protocolo, recurrencia, causa raíz, alertas deduplicadas",
          "capabilities": [
            "inspections",
            "maintenance_tasks"
          ]
        },
        {
          "id": "O14",
          "name": "Sostenibilidad",
          "design": "Agua, energía, residuos, consumo por unidad comparable, fuente y período",
          "capabilities": [
            "inspections",
            "asset_search"
          ]
        },
        {
          "id": "O15",
          "name": "Contexto operativo",
          "design": "Hora local, clima, mareas, llegadas/salidas, ocupación, calendario; fuentes y vigencia",
          "capabilities": [
            "daily_brief",
            "calendar_assistant"
          ]
        },
        {
          "id": "O16",
          "name": "Coordinación",
          "design": "Cinco departamentos visibles en línea cuando legible, Todos aparte, tareas departamentales y aceptación atómica, relevo y evidencia",
          "capabilities": [
            "assign_delegate",
            "handoffs",
            "team_coverage"
          ]
        }
      ],
      "inspection": "Preserve conceptual RICO inspection demo; real checklist states, counts derived from actual rows, before/after evidence, critical failures block release, reviewer and source readback",
      "owner_feedback": {
        "development": "DreamTeam academy: role manuals, duties, SOPs, hotel/local knowledge, guest service, cross-department training, AI literacy and personal-life assistance; private personal vault separated from employer; learning on authorized time; R35 detailed audit and curriculum",
        "recognition": "Owner intends points redeemable for bonuses, prizes and recognition; policy, budget, valuation, payroll/tax/labor review by FIONA and human approval before activation; verified ledger, appeals, no penalty for rest or voluntary refusal; no implicit monetary conversion",
        "department_work": "Department owns queue until authorized person claims; atomic claim, collaborative tasks explicit, no duplicate completion or reward; priority and SLA remain",
        "department_selector": "Five fixed icon+label buttons in one row when accessible; abbreviated labels and full accessible names; Todos separate; no dropdown whitespace; fallback fewer columns at narrow width/zoom"
      }
    },
    "portal_intelligence_design_r31_20261217": {
      "next": "R32 Operación; retain DreamTeam audit for R35 and transversal corrections",
      "rules": [
        "One TORO, six specialists; no new runtime or grants",
        "Separate user-visible status from internal implementation; no hidden reasoning display, only evidence and concise rationale",
        "States proposed/queued/running/waiting/blocked/failed/executed/verified; actual receipts only",
        "External deep link not proof; Kross check-in readback reservation identity and state, no write until authorized",
        "DreamTeam historical audit 2026-12-17: 274 shifts, 102 published, last published 2026-09-27; 1002 attendance days, 748 pending, 252 approved, 2 rejected; 11 payroll periods review, 104 lines; not current coverage/payment proof"
      ],
      "status": "conceptual_candidate",
      "pending": [
        "DreamTeam actual legacy UI audit and parity",
        "weather/tide source and station validation, Google Calendar/Business Profile capabilities",
        "actual media previews, responsive/accessibility tests, official logo",
        "Kross exact links and writer verification",
        "R28 onward GitHub sync, full skills/tools inventory and 18-area crosswalk"
      ],
      "version": "R31",
      "previous": [
        "R27",
        "R28",
        "R29",
        "R30"
      ],
      "components": [
        {
          "id": "I01",
          "name": "Conversation",
          "design": "Multimodal prompt, context, history, draft, response formats",
          "capabilities": [
            "ask_toro",
            "direct_toro"
          ]
        },
        {
          "id": "I02",
          "name": "Research",
          "design": "Sources, freshness, uncertainty, Radar",
          "capabilities": [
            "market_research",
            "business_search"
          ]
        },
        {
          "id": "I03",
          "name": "Analysis",
          "design": "Compare, explain, evidence and calculations",
          "capabilities": [
            "knowledge_answers",
            "daily_brief"
          ]
        },
        {
          "id": "I04",
          "name": "Creation",
          "design": "Studio drafts and approval",
          "capabilities": [
            "content_control",
            "builder_queue"
          ]
        },
        {
          "id": "I05",
          "name": "Simulation",
          "design": "Scenario assumptions, sensitivity, no real effects",
          "capabilities": [
            "executive_decisions",
            "revenue_dashboard"
          ]
        },
        {
          "id": "I06",
          "name": "Planning",
          "design": "Dependencies, priority, owner, acceptance",
          "capabilities": [
            "project_portfolio",
            "work_tasks"
          ]
        },
        {
          "id": "I07",
          "name": "Execution",
          "design": "Authorized writer, idempotence, readback, receipt",
          "capabilities": [
            "assign_delegate",
            "approvals"
          ]
        },
        {
          "id": "I08",
          "name": "Agents",
          "design": "Six specialists, subagents and skills as governed resources, no parallel authority",
          "capabilities": [
            "direct_toro",
            "system_health"
          ]
        },
        {
          "id": "I09",
          "name": "Tools",
          "design": "Genesis, Sense, Tools, capability routing, least privilege",
          "capabilities": [
            "tool_connections",
            "connector_health"
          ]
        },
        {
          "id": "I10",
          "name": "Activity",
          "design": "Real run state, progress with denominator, no fake activity",
          "capabilities": [
            "notifications",
            "work_tasks"
          ]
        },
        {
          "id": "I11",
          "name": "Results",
          "design": "Outcome, evidence, cost, value, next action",
          "capabilities": [
            "daily_brief",
            "project_portfolio"
          ]
        },
        {
          "id": "I12",
          "name": "Blockers",
          "design": "Common cause, impact, fallback, resume",
          "capabilities": [
            "system_health",
            "finance_exceptions"
          ]
        },
        {
          "id": "I13",
          "name": "Authorization",
          "design": "Grouped human-readable decisions, scope, risk, expiry",
          "capabilities": [
            "approvals"
          ]
        },
        {
          "id": "I14",
          "name": "Learning",
          "design": "Scoped candidate to verified durable, reversible",
          "capabilities": [
            "knowledge_answers",
            "personal_memory",
            "memory_control"
          ]
        },
        {
          "id": "I15",
          "name": "Economics",
          "design": "Cost per accepted result, latency, model routing, reuse",
          "capabilities": [
            "system_health",
            "project_portfolio"
          ]
        }
      ],
      "owner_feedback": {
        "work": "Single-line task where feasible, category tint/icon independent of urgency, direct simple completion, expandable actual media preview when authorized, deep links to exact external objects only verified; source readback required before closure",
        "context": "Compact top bar local time, weather, high/low tides with station/date/timezone/source freshness, occupancy and useful hotel metrics by role; Google Calendar and Business Profile projections with permissions",
        "dreamteam": "Audit legacy design and preserve parity; teach protocols, other departments, Santa Teresa, guest service, hotel results and occupancy appropriate to role; no private guest or employee data leakage",
        "responsive": "Fill available viewport with relevant content, adaptive icon+label tiles, equal visual grammar, one-line labels via fewer columns or short labels, no artificial blank space, actual viewport testing pending"
      }
    }
  },
  "R42": {
    "version": "R42",
    "status": "documentary_reconciliation_candidate",
    "component_count": 223,
    "component_crosswalk": [
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H01",
        "name": "Informe de dirección",
        "capabilities": [
          "daily_brief",
          "executive_decisions",
          "approvals"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H02",
        "name": "Indicadores operativos y urgencia",
        "capabilities": [
          "daily_brief",
          "housekeeping_work",
          "inspections"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H03",
        "name": "Mi trabajo",
        "capabilities": [
          "work_tasks",
          "assign_delegate",
          "handoffs",
          "manager_team"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H04",
        "name": "Favoritos",
        "capabilities": [
          "tool_connections"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H05",
        "name": "Herramientas",
        "capabilities": [
          "tool_connections"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H06",
        "name": "Agenda",
        "capabilities": [
          "calendar_assistant",
          "payment_calendar",
          "shift_schedule"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H07",
        "name": "Mensajes",
        "capabilities": [
          "team_messages",
          "guest_reply_draft",
          "message_to_task"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H08",
        "name": "Dinero",
        "capabilities": [
          "finance_exceptions",
          "payment_calendar",
          "reconciliation"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H09",
        "name": "Sense",
        "capabilities": [
          "report_issue",
          "invoice_workflow",
          "asset_search"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H10",
        "name": "Actividad",
        "capabilities": [
          "notifications",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H11",
        "name": "Navegación",
        "capabilities": [
          "ask_toro",
          "direct_toro",
          "business_search"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H12",
        "name": "Personalización",
        "capabilities": [
          "personal_memory",
          "memory_control"
        ]
      },
      {
        "section": "portal_home_design_r29_20261217",
        "id": "H13",
        "name": "Prompt multimodal",
        "capabilities": [
          "ask_toro",
          "direct_toro",
          "message_to_task",
          "business_search"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W01",
        "name": "Pendientes",
        "capabilities": [
          "work_tasks"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W02",
        "name": "Expediente",
        "capabilities": [
          "work_tasks"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W03",
        "name": "Equipo y supervisión",
        "capabilities": [
          "manager_team",
          "team_coverage"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W04",
        "name": "Delegación",
        "capabilities": [
          "assign_delegate"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W05",
        "name": "Relevos",
        "capabilities": [
          "handoffs",
          "team_messages"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W06",
        "name": "Órdenes de trabajo",
        "capabilities": [
          "report_issue",
          "maintenance_tasks",
          "inspections"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W07",
        "name": "Evidencia",
        "capabilities": [
          "inspections",
          "asset_search"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W08",
        "name": "Formación",
        "capabilities": [
          "training",
          "knowledge_answers"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W09",
        "name": "Iniciativas y oportunidades",
        "capabilities": [
          "work_tasks",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W10",
        "name": "Reconocimiento y puntos",
        "capabilities": [
          "recognition_points"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W11",
        "name": "Calidad y productividad",
        "capabilities": [
          "inspections",
          "manager_team"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W12",
        "name": "Seguimiento e historial",
        "capabilities": [
          "work_tasks",
          "notifications"
        ]
      },
      {
        "section": "portal_work_design_r30_20261217",
        "id": "W13",
        "name": "Inteligencia y herramientas",
        "capabilities": [
          "ask_toro",
          "message_to_task",
          "business_search"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A01",
        "name": "Propiedades",
        "capabilities": [
          "asset_search",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A02",
        "name": "Sociedades",
        "capabilities": [
          "asset_search",
          "approvals"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A03",
        "name": "Terrenos",
        "capabilities": [
          "asset_search",
          "business_search"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A04",
        "name": "Vehículos",
        "capabilities": [
          "asset_search",
          "maintenance_tasks"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A05",
        "name": "Activos",
        "capabilities": [
          "asset_search",
          "maintenance_tasks"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A06",
        "name": "Inversiones",
        "capabilities": [
          "executive_decisions",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A07",
        "name": "Construcción",
        "capabilities": [
          "project_portfolio",
          "work_tasks",
          "approvals"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A08",
        "name": "Contratos",
        "capabilities": [
          "asset_search",
          "payment_calendar",
          "approvals"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A09",
        "name": "Seguros",
        "capabilities": [
          "asset_search",
          "payment_calendar"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A10",
        "name": "Valoraciones",
        "capabilities": [
          "asset_search",
          "executive_decisions"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A11",
        "name": "Obligaciones",
        "capabilities": [
          "payment_calendar",
          "work_tasks"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A12",
        "name": "Registros",
        "capabilities": [
          "asset_search",
          "business_search"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A13",
        "name": "Rentabilidad",
        "capabilities": [
          "revenue_dashboard",
          "reconciliation"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A14",
        "name": "Riesgos",
        "capabilities": [
          "executive_decisions",
          "finance_exceptions"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A15",
        "name": "Documentos",
        "capabilities": [
          "asset_search"
        ]
      },
      {
        "section": "portal_assets_design_r37_20261217",
        "id": "A16",
        "name": "Oportunidades",
        "capabilities": [
          "market_research",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G01",
        "name": "Ventas",
        "capabilities": [
          "guest_reply_draft",
          "guest_assistant"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G02",
        "name": "Revenue Management",
        "capabilities": [
          "revenue_dashboard"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G03",
        "name": "Tarifas",
        "capabilities": [
          "revenue_dashboard"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G04",
        "name": "Promociones",
        "capabilities": [
          "revenue_dashboard",
          "campaigns"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G05",
        "name": "Canales",
        "capabilities": [
          "content_control",
          "connector_health"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G06",
        "name": "Directas",
        "capabilities": [
          "guest_reply_draft",
          "content_control"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G07",
        "name": "Marketing",
        "capabilities": [
          "campaigns"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G08",
        "name": "Campañas",
        "capabilities": [
          "campaigns",
          "content_control"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G09",
        "name": "Reputación",
        "capabilities": [
          "market_research",
          "guest_reply_draft"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G10",
        "name": "Alianzas",
        "capabilities": [
          "experiences",
          "market_research"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G11",
        "name": "Experiencias",
        "capabilities": [
          "experiences"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G12",
        "name": "Radar",
        "capabilities": [
          "market_research"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G13",
        "name": "Competencia",
        "capabilities": [
          "market_research"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G14",
        "name": "Inteligencia local",
        "capabilities": [
          "business_search",
          "market_research"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G15",
        "name": "Conversión",
        "capabilities": [
          "campaigns",
          "revenue_dashboard"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G16",
        "name": "Rentabilidad",
        "capabilities": [
          "revenue_dashboard",
          "reconciliation"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G17",
        "name": "Studio",
        "capabilities": [
          "content_control",
          "campaigns"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G18",
        "name": "Media Master",
        "capabilities": [
          "asset_search",
          "content_control"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G19",
        "name": "Oportunidades",
        "capabilities": [
          "project_portfolio",
          "executive_decisions"
        ]
      },
      {
        "section": "portal_growth_design_r36_20261217",
        "id": "G20",
        "name": "Agenda e informes",
        "capabilities": [
          "calendar_assistant",
          "daily_brief"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P01",
        "name": "Perfil",
        "capabilities": [
          "employee_profile"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P02",
        "name": "Jornada",
        "capabilities": [
          "attendance_self"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P03",
        "name": "Horarios",
        "capabilities": [
          "shift_schedule",
          "team_coverage"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P04",
        "name": "Planilla",
        "capabilities": [
          "payroll_self"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P05",
        "name": "Permisos y vacaciones",
        "capabilities": [
          "leave_requests"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P06",
        "name": "Responsabilidades",
        "capabilities": [
          "manager_team",
          "work_tasks"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P07",
        "name": "Manuales y protocolos",
        "capabilities": [
          "knowledge_answers",
          "training"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P08",
        "name": "Academy profesional",
        "capabilities": [
          "training"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P09",
        "name": "Alfabetización IA",
        "capabilities": [
          "training",
          "ask_toro"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P10",
        "name": "Crecimiento personal",
        "capabilities": [
          "personal_tasks",
          "personal_memory"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P11",
        "name": "DreamPoints",
        "capabilities": [
          "recognition_points"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P12",
        "name": "Bonos y premios",
        "capabilities": [
          "recognition_points",
          "approvals",
          "payroll_self"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P13",
        "name": "Retroalimentación",
        "capabilities": [
          "work_tasks",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P14",
        "name": "Desempeño",
        "capabilities": [
          "manager_team",
          "inspections"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P15",
        "name": "Inteligencia hotelera",
        "capabilities": [
          "daily_brief",
          "guest_assistant"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P16",
        "name": "Equipo",
        "capabilities": [
          "manager_team",
          "team_coverage",
          "handoffs"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P17",
        "name": "Incorporación",
        "capabilities": [
          "employee_profile",
          "training"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P18",
        "name": "Bienestar",
        "capabilities": [
          "personal_memory",
          "memory_control"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P19",
        "name": "Comunicación",
        "capabilities": [
          "team_messages",
          "message_to_task"
        ]
      },
      {
        "section": "portal_people_design_r35_20261217",
        "id": "P20",
        "name": "Administración y continuidad",
        "capabilities": [
          "backup_recovery",
          "approvals"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C01",
        "name": "Recepción",
        "capabilities": [
          "daily_brief",
          "guest_assistant"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C02",
        "name": "Reservas",
        "capabilities": [
          "guest_assistant",
          "guest_handoff"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C03",
        "name": "Check-in/out",
        "capabilities": [
          "guest_assistant",
          "work_tasks"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C04",
        "name": "Huéspedes y CRM",
        "capabilities": [
          "guest_assistant",
          "contacts_assistant"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C05",
        "name": "Conversaciones",
        "capabilities": [
          "guest_reply_draft",
          "team_messages",
          "message_to_task"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C06",
        "name": "Cotizaciones",
        "capabilities": [
          "guest_reply_draft",
          "revenue_dashboard"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C07",
        "name": "Habitaciones y villas",
        "capabilities": [
          "asset_search",
          "housekeeping_work",
          "inspections"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C08",
        "name": "Servicios",
        "capabilities": [
          "guest_assistant",
          "work_tasks"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C09",
        "name": "Experiencias",
        "capabilities": [
          "experiences"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C10",
        "name": "Fidelización",
        "capabilities": [
          "guest_assistant",
          "guest_reply_draft"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C11",
        "name": "Reputación",
        "capabilities": [
          "market_research",
          "guest_reply_draft"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C12",
        "name": "Bienvenida y acceso",
        "capabilities": [
          "knowledge_answers",
          "guest_reply_draft"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C13",
        "name": "Inteligencia local",
        "capabilities": [
          "market_research",
          "business_search"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C14",
        "name": "Compartir y exportar",
        "capabilities": [
          "guest_reply_draft",
          "asset_search"
        ]
      },
      {
        "section": "portal_clients_design_r33_20261217",
        "id": "C15",
        "name": "Sense y seguimiento",
        "capabilities": [
          "report_issue",
          "work_tasks"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F01",
        "name": "Contabilidad",
        "capabilities": [
          "invoice_workflow",
          "reconciliation"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F02",
        "name": "Tesorería",
        "capabilities": [
          "payment_calendar"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F03",
        "name": "PayFlow",
        "capabilities": [
          "payment_calendar",
          "approvals"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F04",
        "name": "Caja",
        "capabilities": [
          "finance_exceptions",
          "reconciliation"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F05",
        "name": "Bancos",
        "capabilities": [
          "reconciliation"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F06",
        "name": "Conciliación",
        "capabilities": [
          "reconciliation"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F07",
        "name": "Facturación",
        "capabilities": [
          "invoice_workflow"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F08",
        "name": "Ingresos",
        "capabilities": [
          "revenue_dashboard",
          "reconciliation"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F09",
        "name": "Gastos",
        "capabilities": [
          "invoice_workflow"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F10",
        "name": "Fiscal",
        "capabilities": [
          "finance_exceptions",
          "invoice_workflow"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F11",
        "name": "Presupuestos",
        "capabilities": [
          "executive_decisions"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F12",
        "name": "Rentabilidad",
        "capabilities": [
          "revenue_dashboard"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F13",
        "name": "Inversiones",
        "capabilities": [
          "project_portfolio",
          "executive_decisions"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F14",
        "name": "Ahorros",
        "capabilities": [
          "finance_exceptions"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F15",
        "name": "Proyecciones",
        "capabilities": [
          "payment_calendar",
          "executive_decisions"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F16",
        "name": "Auditoría",
        "capabilities": [
          "reconciliation",
          "approvals"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F17",
        "name": "DreamPoints",
        "capabilities": [
          "recognition_points",
          "payroll_self"
        ]
      },
      {
        "section": "portal_finance_design_r34_20261217",
        "id": "F18",
        "name": "Sense y documentos",
        "capabilities": [
          "invoice_workflow",
          "asset_search"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S01",
        "name": "Tools",
        "capabilities": [
          "tool_connections",
          "asset_search"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S02",
        "name": "Connections",
        "capabilities": [
          "connector_health",
          "tool_connections"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S03",
        "name": "Capabilities",
        "capabilities": [
          "system_health"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S04",
        "name": "Agents",
        "capabilities": [
          "direct_toro",
          "system_health"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S05",
        "name": "Skills",
        "capabilities": [
          "knowledge_answers"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S06",
        "name": "Models",
        "capabilities": [
          "system_health"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S07",
        "name": "Automation",
        "capabilities": [
          "work_tasks",
          "notifications"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S08",
        "name": "Infrastructure",
        "capabilities": [
          "system_health"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S09",
        "name": "Security",
        "capabilities": [
          "approvals",
          "memory_control"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S10",
        "name": "Permissions",
        "capabilities": [
          "approvals"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S11",
        "name": "Backups",
        "capabilities": [
          "backup_recovery"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S12",
        "name": "Continuity",
        "capabilities": [
          "backup_recovery",
          "connector_health"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S13",
        "name": "Costs",
        "capabilities": [
          "system_health"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S14",
        "name": "Genesis",
        "capabilities": [
          "tool_connections",
          "builder_queue"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S15",
        "name": "Guardian",
        "capabilities": [
          "system_health",
          "approvals"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S16",
        "name": "Builder",
        "capabilities": [
          "builder_queue"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S17",
        "name": "Evolution",
        "capabilities": [
          "market_research",
          "builder_queue"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S18",
        "name": "Vendor independence",
        "capabilities": [
          "connector_health",
          "builder_queue"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S19",
        "name": "Comms and Planner",
        "capabilities": [
          "team_messages",
          "message_to_task",
          "calendar_assistant",
          "notifications"
        ]
      },
      {
        "section": "portal_systems_design_r39_20261217",
        "id": "S20",
        "name": "Runtime acceptance",
        "capabilities": [
          "system_health",
          "connector_health"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M01",
        "name": "Asistente MAU",
        "capabilities": [
          "ask_toro",
          "direct_toro"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M02",
        "name": "Perfil",
        "capabilities": [
          "employee_profile",
          "personal_memory"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M03",
        "name": "Agenda",
        "capabilities": [
          "calendar_assistant"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M04",
        "name": "Planner personal",
        "capabilities": [
          "personal_tasks",
          "personal_projects",
          "calendar_assistant"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M05",
        "name": "Tareas",
        "capabilities": [
          "personal_tasks"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M06",
        "name": "Correo e Inbox",
        "capabilities": [
          "email_assistant",
          "notifications"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M07",
        "name": "Contactos",
        "capabilities": [
          "contacts_assistant"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M08",
        "name": "Documentos",
        "capabilities": [
          "personal_documents",
          "asset_search"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M09",
        "name": "Viajes",
        "capabilities": [
          "travel_assistant"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M10",
        "name": "Finanzas personales",
        "capabilities": [
          "finance_exceptions",
          "payment_calendar"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M11",
        "name": "Patrimonio",
        "capabilities": [
          "asset_search",
          "personal_projects"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M12",
        "name": "Proyectos",
        "capabilities": [
          "personal_projects"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M13",
        "name": "Aprendizaje",
        "capabilities": [
          "training",
          "knowledge_answers"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M14",
        "name": "Productividad",
        "capabilities": [
          "personal_tasks",
          "calendar_assistant"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M15",
        "name": "Bienestar",
        "capabilities": [
          "personal_memory",
          "memory_control"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M16",
        "name": "Memoria",
        "capabilities": [
          "personal_memory",
          "memory_control"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M17",
        "name": "Privacidad",
        "capabilities": [
          "memory_control",
          "approvals"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M18",
        "name": "Personalización",
        "capabilities": [
          "ask_toro",
          "memory_control"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M19",
        "name": "Conexiones personales",
        "capabilities": [
          "tool_connections",
          "connector_health"
        ]
      },
      {
        "section": "portal_personal_design_r40_20261217",
        "id": "M20",
        "name": "Studio y Sense",
        "capabilities": [
          "content_control",
          "asset_search"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D01",
        "name": "Estrategia",
        "capabilities": [
          "executive_decisions",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D02",
        "name": "Decisiones",
        "capabilities": [
          "executive_decisions",
          "approvals"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D03",
        "name": "Prioridades",
        "capabilities": [
          "daily_brief",
          "work_tasks"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D04",
        "name": "Oportunidades",
        "capabilities": [
          "market_research",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D05",
        "name": "Riesgos",
        "capabilities": [
          "system_health",
          "finance_exceptions"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D06",
        "name": "Proyectos",
        "capabilities": [
          "project_portfolio",
          "work_tasks"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D07",
        "name": "Resultados",
        "capabilities": [
          "daily_brief",
          "revenue_dashboard"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D08",
        "name": "Gerencia autónoma",
        "capabilities": [
          "direct_toro",
          "assign_delegate"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D09",
        "name": "Agentes",
        "capabilities": [
          "direct_toro",
          "system_health"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D10",
        "name": "Planner",
        "capabilities": [
          "calendar_assistant",
          "work_tasks",
          "shift_schedule",
          "payment_calendar"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D11",
        "name": "Inbox",
        "capabilities": [
          "team_messages",
          "guest_reply_draft",
          "message_to_task",
          "notifications"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D12",
        "name": "Optimización",
        "capabilities": [
          "finance_exceptions",
          "market_research"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D13",
        "name": "Simulación",
        "capabilities": [
          "executive_decisions",
          "revenue_dashboard"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D14",
        "name": "Auditoría",
        "capabilities": [
          "reconciliation",
          "backup_recovery"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D15",
        "name": "Aprendizaje",
        "capabilities": [
          "knowledge_answers",
          "training"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D16",
        "name": "Gobernanza",
        "capabilities": [
          "approvals",
          "memory_control"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D17",
        "name": "Independencia tecnológica",
        "capabilities": [
          "tool_connections",
          "connector_health",
          "builder_queue"
        ]
      },
      {
        "section": "portal_direction_design_r38_20261217",
        "id": "D18",
        "name": "Economía de ejecución",
        "capabilities": [
          "system_health",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U01",
        "name": "Tools",
        "capabilities": [
          "tool_connections",
          "connector_health"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U02",
        "name": "Studio",
        "capabilities": [
          "content_control",
          "builder_queue"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U03",
        "name": "Media Master",
        "capabilities": [
          "asset_search",
          "content_control"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U04",
        "name": "Sense",
        "capabilities": [
          "report_issue",
          "invoice_workflow",
          "asset_search"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U05",
        "name": "Inbox",
        "capabilities": [
          "team_messages",
          "guest_reply_draft",
          "email_assistant",
          "notifications",
          "message_to_task"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U06",
        "name": "Planner",
        "capabilities": [
          "calendar_assistant",
          "work_tasks",
          "shift_schedule",
          "payment_calendar"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U07",
        "name": "Knowledge",
        "capabilities": [
          "knowledge_answers",
          "training"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U08",
        "name": "Extractor",
        "capabilities": [
          "invoice_workflow",
          "asset_search",
          "knowledge_answers"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U09",
        "name": "Relations",
        "capabilities": [
          "contacts_assistant",
          "guest_assistant"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U10",
        "name": "Búsqueda",
        "capabilities": [
          "business_search",
          "asset_search"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U11",
        "name": "Expedientes",
        "capabilities": [
          "asset_search",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U12",
        "name": "Favoritos",
        "capabilities": [
          "tool_connections",
          "personal_memory"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U13",
        "name": "Actividad",
        "capabilities": [
          "notifications",
          "daily_brief"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U14",
        "name": "Simulator",
        "capabilities": [
          "executive_decisions",
          "revenue_dashboard"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U15",
        "name": "Radar",
        "capabilities": [
          "market_research"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U16",
        "name": "Optimizer",
        "capabilities": [
          "finance_exceptions",
          "executive_decisions"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U17",
        "name": "Genesis",
        "capabilities": [
          "tool_connections",
          "builder_queue"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U18",
        "name": "Guardian",
        "capabilities": [
          "approvals",
          "system_health"
        ]
      },
      {
        "section": "portal_universal_design_r41_20261217",
        "id": "U19",
        "name": "Builder",
        "capabilities": [
          "builder_queue"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O01",
        "name": "Habitaciones",
        "capabilities": [
          "housekeeping_work",
          "inspections"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O02",
        "name": "Aseo",
        "capabilities": [
          "housekeeping_work"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O03",
        "name": "Mantenimiento",
        "capabilities": [
          "maintenance_tasks",
          "report_issue"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O04",
        "name": "Lavandería",
        "capabilities": [
          "work_tasks"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O05",
        "name": "Piscinas y jacuzzis",
        "capabilities": [
          "inspections",
          "maintenance_tasks"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O06",
        "name": "Inventario",
        "capabilities": [
          "asset_search"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O07",
        "name": "Compras",
        "capabilities": [
          "work_tasks",
          "approvals"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O08",
        "name": "Gastronomía",
        "capabilities": [
          "work_tasks",
          "inspections"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O09",
        "name": "Inspecciones",
        "capabilities": [
          "inspections"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O10",
        "name": "Activos",
        "capabilities": [
          "asset_search"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O11",
        "name": "Incidencias",
        "capabilities": [
          "report_issue"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O12",
        "name": "Órdenes",
        "capabilities": [
          "maintenance_tasks",
          "work_tasks"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O13",
        "name": "Prevención",
        "capabilities": [
          "inspections",
          "maintenance_tasks"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O14",
        "name": "Sostenibilidad",
        "capabilities": [
          "inspections",
          "asset_search"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O15",
        "name": "Contexto operativo",
        "capabilities": [
          "daily_brief",
          "calendar_assistant"
        ]
      },
      {
        "section": "portal_operations_design_r32_20261217",
        "id": "O16",
        "name": "Coordinación",
        "capabilities": [
          "assign_delegate",
          "handoffs",
          "team_coverage"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I01",
        "name": "Conversation",
        "capabilities": [
          "ask_toro",
          "direct_toro"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I02",
        "name": "Research",
        "capabilities": [
          "market_research",
          "business_search"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I03",
        "name": "Analysis",
        "capabilities": [
          "knowledge_answers",
          "daily_brief"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I04",
        "name": "Creation",
        "capabilities": [
          "content_control",
          "builder_queue"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I05",
        "name": "Simulation",
        "capabilities": [
          "executive_decisions",
          "revenue_dashboard"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I06",
        "name": "Planning",
        "capabilities": [
          "project_portfolio",
          "work_tasks"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I07",
        "name": "Execution",
        "capabilities": [
          "assign_delegate",
          "approvals"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I08",
        "name": "Agents",
        "capabilities": [
          "direct_toro",
          "system_health"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I09",
        "name": "Tools",
        "capabilities": [
          "tool_connections",
          "connector_health"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I10",
        "name": "Activity",
        "capabilities": [
          "notifications",
          "work_tasks"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I11",
        "name": "Results",
        "capabilities": [
          "daily_brief",
          "project_portfolio"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I12",
        "name": "Blockers",
        "capabilities": [
          "system_health",
          "finance_exceptions"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I13",
        "name": "Authorization",
        "capabilities": [
          "approvals"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I14",
        "name": "Learning",
        "capabilities": [
          "knowledge_answers",
          "personal_memory",
          "memory_control"
        ]
      },
      {
        "section": "portal_intelligence_design_r31_20261217",
        "id": "I15",
        "name": "Economics",
        "capabilities": [
          "system_health",
          "project_portfolio"
        ]
      }
    ],
    "assets": [
      {
        "id": "A01",
        "capabilities": [
          "asset_search",
          "project_portfolio"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A02",
        "capabilities": [
          "asset_search",
          "approvals"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A03",
        "capabilities": [
          "asset_search",
          "business_search"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A04",
        "capabilities": [
          "asset_search",
          "maintenance_tasks"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A05",
        "capabilities": [
          "asset_search",
          "maintenance_tasks"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A06",
        "capabilities": [
          "executive_decisions",
          "project_portfolio"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A07",
        "capabilities": [
          "project_portfolio",
          "work_tasks",
          "approvals"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A08",
        "capabilities": [
          "asset_search",
          "payment_calendar",
          "approvals"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A09",
        "capabilities": [
          "asset_search",
          "payment_calendar"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A10",
        "capabilities": [
          "asset_search",
          "executive_decisions"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A11",
        "capabilities": [
          "payment_calendar",
          "work_tasks"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A12",
        "capabilities": [
          "asset_search",
          "business_search"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A13",
        "capabilities": [
          "revenue_dashboard",
          "reconciliation"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A14",
        "capabilities": [
          "executive_decisions",
          "finance_exceptions"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A15",
        "capabilities": [
          "asset_search"
        ],
        "status": "candidate_reuse_not_authority"
      },
      {
        "id": "A16",
        "capabilities": [
          "market_research",
          "project_portfolio"
        ],
        "status": "candidate_reuse_not_authority"
      }
    ],
    "personal_scope": [
      {
        "id": "M01",
        "allowed": [
          "ask_toro",
          "direct_toro"
        ],
        "restricted": []
      },
      {
        "id": "M02",
        "allowed": [
          "personal_memory"
        ],
        "restricted": [
          "employee_profile"
        ]
      },
      {
        "id": "M03",
        "allowed": [
          "calendar_assistant"
        ],
        "restricted": []
      },
      {
        "id": "M04",
        "allowed": [
          "personal_tasks",
          "personal_projects",
          "calendar_assistant"
        ],
        "restricted": []
      },
      {
        "id": "M05",
        "allowed": [
          "personal_tasks"
        ],
        "restricted": []
      },
      {
        "id": "M06",
        "allowed": [
          "email_assistant",
          "notifications"
        ],
        "restricted": []
      },
      {
        "id": "M07",
        "allowed": [
          "contacts_assistant"
        ],
        "restricted": []
      },
      {
        "id": "M08",
        "allowed": [
          "personal_documents"
        ],
        "restricted": [
          "asset_search"
        ]
      },
      {
        "id": "M09",
        "allowed": [
          "travel_assistant"
        ],
        "restricted": []
      },
      {
        "id": "M10",
        "allowed": [],
        "restricted": [
          "finance_exceptions",
          "payment_calendar"
        ]
      },
      {
        "id": "M11",
        "allowed": [
          "personal_projects"
        ],
        "restricted": [
          "asset_search"
        ]
      },
      {
        "id": "M12",
        "allowed": [
          "personal_projects"
        ],
        "restricted": []
      },
      {
        "id": "M13",
        "allowed": [],
        "restricted": [
          "training",
          "knowledge_answers"
        ]
      },
      {
        "id": "M14",
        "allowed": [
          "personal_tasks",
          "calendar_assistant"
        ],
        "restricted": []
      },
      {
        "id": "M15",
        "allowed": [
          "personal_memory",
          "memory_control"
        ],
        "restricted": []
      },
      {
        "id": "M16",
        "allowed": [
          "personal_memory",
          "memory_control"
        ],
        "restricted": []
      },
      {
        "id": "M17",
        "allowed": [
          "memory_control"
        ],
        "restricted": [
          "approvals"
        ]
      },
      {
        "id": "M18",
        "allowed": [
          "ask_toro",
          "memory_control"
        ],
        "restricted": []
      },
      {
        "id": "M19",
        "allowed": [
          "tool_connections"
        ],
        "restricted": [
          "connector_health"
        ]
      },
      {
        "id": "M20",
        "allowed": [],
        "restricted": [
          "content_control",
          "asset_search"
        ]
      }
    ],
    "scope_rule": "Restricted references are design dependencies only, never callable in personal scope; use private projection or separately approved extension; preserve work catalog and grants.",
    "areas": [
      {
        "area": "01",
        "surface": "Dirección"
      },
      {
        "area": "02",
        "surface": "Sistemas"
      },
      {
        "area": "03",
        "surface": "Recursos/Sistemas"
      },
      {
        "area": "04",
        "surface": "Dinero"
      },
      {
        "area": "05",
        "surface": "Dinero"
      },
      {
        "area": "06",
        "surface": "Patrimonio"
      },
      {
        "area": "07",
        "surface": "Dinero"
      },
      {
        "area": "08",
        "surface": "Personas"
      },
      {
        "area": "09",
        "surface": "Operación"
      },
      {
        "area": "10",
        "surface": "Clientes"
      },
      {
        "area": "11",
        "surface": "Operación/Dinero"
      },
      {
        "area": "12",
        "surface": "Crecimiento"
      },
      {
        "area": "13",
        "surface": "Clientes/Crecimiento"
      },
      {
        "area": "14",
        "surface": "Studio/Media"
      },
      {
        "area": "15",
        "surface": "Knowledge/Recursos"
      },
      {
        "area": "16",
        "surface": "TORO/Mi espacio"
      },
      {
        "area": "17",
        "surface": "Radar/Crecimiento"
      },
      {
        "area": "18",
        "surface": "Sistemas"
      }
    ],
    "subsystems": {
      "Core": "TORO/Inicio/Dirección",
      "Data": "Transversal/Sistemas",
      "Comms": "Trabajo/Clientes/TORO",
      "Tools": "Recursos/Sistemas",
      "Agents": "TORO/Sistemas",
      "Assets": "Patrimonio/Recursos/Operación",
      "Growth": "Crecimiento",
      "Guests": "Clientes",
      "People": "Personas/Trabajo",
      "Builder": "Sistemas/Studio",
      "Finance": "Dinero/Patrimonio",
      "Revenue": "Crecimiento",
      "Systems": "Sistemas",
      "Channels": "Crecimiento/Sistemas",
      "Exchange": "Condicional; sin destino activo",
      "Identity": "Transversal/Mi espacio",
      "Personal": "Mi espacio",
      "Projects": "Trabajo/Dirección",
      "Research": "Radar/Crecimiento",
      "Knowledge": "Recursos",
      "Governance": "Dirección/Sistemas",
      "Operations": "Operación"
    },
    "capability_count": 54,
    "visual": "R37 supersedes earlier layouts; five navigation destinations candidate; compact contextual bar and prompt, one-line signature, uniform tiles, adaptive formats, no unnecessary horizontal scroll; official logo pending",
    "acceptance": [
      "Identity and cross-tenant denial tests",
      "One canonical task across WhatsApp/Portal, idempotency and receipt",
      "Inbox consent, draft/send and channel isolation",
      "Planner source authority and no duplicate events",
      "Sense consent, Extractor validation, original and relation provenance",
      "Room 27 native identity and exact Kross links",
      "DreamTeam legacy parity and restore",
      "320–1920px, 200% zoom, keyboard, contrast, day/night",
      "Verified backup restore and rollback",
      "No production until explicit authorization"
    ],
    "gaps": [
      "Universal CRM and work orders explicit contracts",
      "Procurement/inventory, contract lifecycle, fiscal, asset lifecycle, risk/insurance, sustainability, pricing/distribution, attribution, simulation, process discovery",
      "Personal scope mismatches: employee_profile work only; finance_exceptions/payment_calendar work only; training work only; require separate authorized personal projection, no inherited grants",
      "R37 asset components lack capability arrays; map explicitly before implementation",
      "Inbox and Planner runtime, exact source links, canonical writers, permissions, Kross/WeSpeak migration, DreamTeam parity, rewards, original media, logo, full tool inventory"
    ],
    "next": "R43 acceptance specifications and visual consolidation; no implementation"
  }
}
```
