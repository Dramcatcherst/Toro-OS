# TORO R43 — Especificación visual y aceptación

Candidato documental. No implementación ni aprobación de producción.

```json
{
  "version": "R43",
  "status": "visual_acceptance_candidate_not_tested",
  "source": {
    "pr": 602,
    "blob": "e7fdb3fb6f88d8dbb7768da2b6a09c6537323459",
    "components": 223
  },
  "formats": [
    {
      "id": "F01",
      "name": "Dashboard"
    },
    {
      "id": "F02",
      "name": "Calculadora/botonera"
    },
    {
      "id": "F03",
      "name": "Indicadores"
    },
    {
      "id": "F04",
      "name": "Lista vertical"
    },
    {
      "id": "F05",
      "name": "Tabla"
    },
    {
      "id": "F06",
      "name": "Calendario"
    },
    {
      "id": "F07",
      "name": "Gráfico"
    },
    {
      "id": "F08",
      "name": "Perfil"
    },
    {
      "id": "F09",
      "name": "Expediente"
    },
    {
      "id": "F10",
      "name": "Galería"
    },
    {
      "id": "F11",
      "name": "Directorio"
    },
    {
      "id": "F12",
      "name": "Relaciones"
    },
    {
      "id": "F13",
      "name": "Conversación"
    },
    {
      "id": "F14",
      "name": "Decisión"
    },
    {
      "id": "F15",
      "name": "Kanban"
    },
    {
      "id": "F16",
      "name": "Cronología"
    },
    {
      "id": "F17",
      "name": "Mapa"
    },
    {
      "id": "F18",
      "name": "Documento"
    },
    {
      "id": "F19",
      "name": "Formulario"
    },
    {
      "id": "F20",
      "name": "Checklist"
    },
    {
      "id": "F21",
      "name": "Controles"
    },
    {
      "id": "F22",
      "name": "Comparador"
    },
    {
      "id": "F23",
      "name": "Infograma"
    },
    {
      "id": "F24",
      "name": "Estado"
    }
  ],
  "component_visual_candidates": [
    {
      "id": "H01",
      "name": "Informe de dirección",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F01",
        "F03",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "H02",
      "name": "Indicadores operativos y urgencia",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F01",
        "F03",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "H03",
      "name": "Mi trabajo",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F01",
        "F03",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "H04",
      "name": "Favoritos",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F01",
        "F03",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "H05",
      "name": "Herramientas",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F01",
        "F03",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "H06",
      "name": "Agenda",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F06",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "H07",
      "name": "Mensajes",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F13",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "H08",
      "name": "Dinero",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F01",
        "F03",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "H09",
      "name": "Sense",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F19",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "H10",
      "name": "Actividad",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F16",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "H11",
      "name": "Navegación",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F01",
        "F03",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "H12",
      "name": "Personalización",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F21",
        "F19"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "H13",
      "name": "Prompt multimodal",
      "section": "portal_home_design_r29_20261217",
      "formats": [
        "F01",
        "F03",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W01",
      "name": "Pendientes",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W02",
      "name": "Expediente",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W03",
      "name": "Equipo y supervisión",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W04",
      "name": "Delegación",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W05",
      "name": "Relevos",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W06",
      "name": "Órdenes de trabajo",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W07",
      "name": "Evidencia",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W08",
      "name": "Formación",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W09",
      "name": "Iniciativas y oportunidades",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W10",
      "name": "Reconocimiento y puntos",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F18",
        "F20"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "W11",
      "name": "Calidad y productividad",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "W12",
      "name": "Seguimiento e historial",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F16",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "W13",
      "name": "Inteligencia y herramientas",
      "section": "portal_work_design_r30_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A01",
      "name": "Propiedades",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A02",
      "name": "Sociedades",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A03",
      "name": "Terrenos",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F17",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "A04",
      "name": "Vehículos",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A05",
      "name": "Activos",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A06",
      "name": "Inversiones",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A07",
      "name": "Construcción",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A08",
      "name": "Contratos",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A09",
      "name": "Seguros",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A10",
      "name": "Valoraciones",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A11",
      "name": "Obligaciones",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A12",
      "name": "Registros",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A13",
      "name": "Rentabilidad",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F07",
        "F05"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "A14",
      "name": "Riesgos",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "A15",
      "name": "Documentos",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F18",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "A16",
      "name": "Oportunidades",
      "section": "portal_assets_design_r37_20261217",
      "formats": [
        "F09",
        "F10",
        "F12"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G01",
      "name": "Ventas",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G02",
      "name": "Revenue Management",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F05"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "G03",
      "name": "Tarifas",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F22",
        "F02"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "G04",
      "name": "Promociones",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G05",
      "name": "Canales",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G06",
      "name": "Directas",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G07",
      "name": "Marketing",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G08",
      "name": "Campañas",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G09",
      "name": "Reputación",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G10",
      "name": "Alianzas",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G11",
      "name": "Experiencias",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G12",
      "name": "Radar",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G13",
      "name": "Competencia",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G14",
      "name": "Inteligencia local",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F17",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "G15",
      "name": "Conversión",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F13",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "G16",
      "name": "Rentabilidad",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F05"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "G17",
      "name": "Studio",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G18",
      "name": "Media Master",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F10",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "G19",
      "name": "Oportunidades",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F07",
        "F06",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "G20",
      "name": "Agenda e informes",
      "section": "portal_growth_design_r36_20261217",
      "formats": [
        "F06",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "P01",
      "name": "Perfil",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F19"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "P02",
      "name": "Jornada",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P03",
      "name": "Horarios",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F06",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "P04",
      "name": "Planilla",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P05",
      "name": "Permisos y vacaciones",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F21",
        "F19"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "P06",
      "name": "Responsabilidades",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P07",
      "name": "Manuales y protocolos",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F18",
        "F20"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "P08",
      "name": "Academy profesional",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F18",
        "F20"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "P09",
      "name": "Alfabetización IA",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P10",
      "name": "Crecimiento personal",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P11",
      "name": "DreamPoints",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P12",
      "name": "Bonos y premios",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P13",
      "name": "Retroalimentación",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P14",
      "name": "Desempeño",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P15",
      "name": "Inteligencia hotelera",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P16",
      "name": "Equipo",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P17",
      "name": "Incorporación",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P18",
      "name": "Bienestar",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P19",
      "name": "Comunicación",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "P20",
      "name": "Administración y continuidad",
      "section": "portal_people_design_r35_20261217",
      "formats": [
        "F08",
        "F04",
        "F18"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C01",
      "name": "Recepción",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F09",
        "F13",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C02",
      "name": "Reservas",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F09",
        "F13",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C03",
      "name": "Check-in/out",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F09",
        "F13",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C04",
      "name": "Huéspedes y CRM",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F12",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "C05",
      "name": "Conversaciones",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F13",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "C06",
      "name": "Cotizaciones",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F22",
        "F02"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "C07",
      "name": "Habitaciones y villas",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F09",
        "F13",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C08",
      "name": "Servicios",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F09",
        "F13",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C09",
      "name": "Experiencias",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F09",
        "F13",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C10",
      "name": "Fidelización",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F09",
        "F13",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C11",
      "name": "Reputación",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F09",
        "F13",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C12",
      "name": "Bienvenida y acceso",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F09",
        "F13",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C13",
      "name": "Inteligencia local",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F17",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "C14",
      "name": "Compartir y exportar",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F09",
        "F13",
        "F04"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "C15",
      "name": "Sense y seguimiento",
      "section": "portal_clients_design_r33_20261217",
      "formats": [
        "F16",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "F01",
      "name": "Contabilidad",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F02",
      "name": "Tesorería",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F03",
      "name": "PayFlow",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F04",
      "name": "Caja",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F05",
      "name": "Bancos",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F06",
      "name": "Conciliación",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F07",
      "name": "Facturación",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F18",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "F08",
      "name": "Ingresos",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F07",
        "F05"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "F09",
      "name": "Gastos",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F07",
        "F05"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "F10",
      "name": "Fiscal",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F11",
      "name": "Presupuestos",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F22",
        "F02"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "F12",
      "name": "Rentabilidad",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F07",
        "F05"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "F13",
      "name": "Inversiones",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F14",
      "name": "Ahorros",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F15",
      "name": "Proyecciones",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F16",
      "name": "Auditoría",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F17",
      "name": "DreamPoints",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F05",
        "F07",
        "F22"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "F18",
      "name": "Sense y documentos",
      "section": "portal_finance_design_r34_20261217",
      "formats": [
        "F18",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "S01",
      "name": "Tools",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S02",
      "name": "Connections",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S03",
      "name": "Capabilities",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S04",
      "name": "Agents",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S05",
      "name": "Skills",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S06",
      "name": "Models",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S07",
      "name": "Automation",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S08",
      "name": "Infrastructure",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S09",
      "name": "Security",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S10",
      "name": "Permissions",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S11",
      "name": "Backups",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S12",
      "name": "Continuity",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S13",
      "name": "Costs",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S14",
      "name": "Genesis",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S15",
      "name": "Guardian",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S16",
      "name": "Builder",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S17",
      "name": "Evolution",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S18",
      "name": "Vendor independence",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "S19",
      "name": "Comms and Planner",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F06",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "S20",
      "name": "Runtime acceptance",
      "section": "portal_systems_design_r39_20261217",
      "formats": [
        "F11",
        "F24",
        "F05"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "M01",
      "name": "Asistente MAU",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F04",
        "F06",
        "F08"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "M02",
      "name": "Perfil",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F08",
        "F19"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "M03",
      "name": "Agenda",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F06",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "M04",
      "name": "Planner personal",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F06",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "M05",
      "name": "Tareas",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F04",
        "F06",
        "F08"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "M06",
      "name": "Correo e Inbox",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F13",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "M07",
      "name": "Contactos",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F04",
        "F06",
        "F08"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "M08",
      "name": "Documentos",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F18",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "M09",
      "name": "Viajes",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F04",
        "F06",
        "F08"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "M10",
      "name": "Finanzas personales",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F04",
        "F06",
        "F08"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "M11",
      "name": "Patrimonio",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F04",
        "F06",
        "F08"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "M12",
      "name": "Proyectos",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F15",
        "F16"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "M13",
      "name": "Aprendizaje",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F18",
        "F20"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "M14",
      "name": "Productividad",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F04",
        "F06",
        "F08"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "M15",
      "name": "Bienestar",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F04",
        "F06",
        "F08"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "M16",
      "name": "Memoria",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F04",
        "F06",
        "F08"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "M17",
      "name": "Privacidad",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F21",
        "F19"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "M18",
      "name": "Personalización",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F21",
        "F19"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "M19",
      "name": "Conexiones personales",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F24",
        "F11"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "M20",
      "name": "Studio y Sense",
      "section": "portal_personal_design_r40_20261217",
      "formats": [
        "F19",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "D01",
      "name": "Estrategia",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "D02",
      "name": "Decisiones",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "D03",
      "name": "Prioridades",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "D04",
      "name": "Oportunidades",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "D05",
      "name": "Riesgos",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "D06",
      "name": "Proyectos",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F15",
        "F16"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "D07",
      "name": "Resultados",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F07",
        "F05"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "D08",
      "name": "Gerencia autónoma",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "D09",
      "name": "Agentes",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "D10",
      "name": "Planner",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F06",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "D11",
      "name": "Inbox",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F13",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "D12",
      "name": "Optimización",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "D13",
      "name": "Simulación",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F22",
        "F02"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "D14",
      "name": "Auditoría",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "D15",
      "name": "Aprendizaje",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F18",
        "F20"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "D16",
      "name": "Gobernanza",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "D17",
      "name": "Independencia tecnológica",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "D18",
      "name": "Economía de ejecución",
      "section": "portal_direction_design_r38_20261217",
      "formats": [
        "F14",
        "F01",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U01",
      "name": "Tools",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U02",
      "name": "Studio",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U03",
      "name": "Media Master",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F10",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "U04",
      "name": "Sense",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F19",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "U05",
      "name": "Inbox",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F13",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "U06",
      "name": "Planner",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F06",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "U07",
      "name": "Knowledge",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U08",
      "name": "Extractor",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F18",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "U09",
      "name": "Relations",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F12",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "U10",
      "name": "Búsqueda",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U11",
      "name": "Expedientes",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U12",
      "name": "Favoritos",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U13",
      "name": "Actividad",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F16",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "U14",
      "name": "Simulator",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F22",
        "F02"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "U15",
      "name": "Radar",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U16",
      "name": "Optimizer",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U17",
      "name": "Genesis",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U18",
      "name": "Guardian",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "U19",
      "name": "Builder",
      "section": "portal_universal_design_r41_20261217",
      "formats": [
        "F11",
        "F09",
        "F13"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O01",
      "name": "Habitaciones",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O02",
      "name": "Aseo",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F20",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "O03",
      "name": "Mantenimiento",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O04",
      "name": "Lavandería",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O05",
      "name": "Piscinas y jacuzzis",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O06",
      "name": "Inventario",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O07",
      "name": "Compras",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O08",
      "name": "Gastronomía",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O09",
      "name": "Inspecciones",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F20",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "O10",
      "name": "Activos",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O11",
      "name": "Incidencias",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F19",
        "F09"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "O12",
      "name": "Órdenes",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O13",
      "name": "Prevención",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O14",
      "name": "Sostenibilidad",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O15",
      "name": "Contexto operativo",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "O16",
      "name": "Coordinación",
      "section": "portal_operations_design_r32_20261217",
      "formats": [
        "F04",
        "F20",
        "F09"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I01",
      "name": "Conversation",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F04"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "I02",
      "name": "Research",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I03",
      "name": "Analysis",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I04",
      "name": "Creation",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I05",
      "name": "Simulation",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F22",
        "F02"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "I06",
      "name": "Planning",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I07",
      "name": "Execution",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I08",
      "name": "Agents",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I09",
      "name": "Tools",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I10",
      "name": "Activity",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I11",
      "name": "Results",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I12",
      "name": "Blockers",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I13",
      "name": "Authorization",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    },
    {
      "id": "I14",
      "name": "Learning",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F18",
        "F20"
      ],
      "basis": "name_rule_candidate"
    },
    {
      "id": "I15",
      "name": "Economics",
      "section": "portal_intelligence_design_r31_20261217",
      "formats": [
        "F13",
        "F24",
        "F16"
      ],
      "basis": "section_default_candidate"
    }
  ],
  "visual": {
    "night": [
      "#020C1E",
      "#11263F",
      "#294967",
      "#F5F8FC",
      "#B8CBE0",
      "#EBAE4A"
    ],
    "day": [
      "#DCE5F0",
      "#FFFFFF",
      "#C4D5E9",
      "#020C1E",
      "#40566E",
      "#91601C"
    ],
    "selection": "#084A8F",
    "signature": "Creado en Playa Santa Teresa, Costa Rica por @maufertoro",
    "logo": "Official master registered; original bytes and variants pending; no substitute",
    "navigation": [
      "Inicio",
      "Trabajo",
      "TORO",
      "Menú",
      "Mi espacio"
    ],
    "shell": "Thin contextual date/time/weather/tides; expandable; compact persistent prompt above nav, + and mic; no duplicate context cards; back restores draft and position; context/role visible",
    "tiles": "Equal size within category, five departments and five status filters one row when accessible, specialists wrap, no mandatory horizontal scroll; room numbers without # in buttons only, property tints, apartment icon verified, villas and full property; notification counts verified only"
  },
  "responsive": {
    "mobile": "320–599: single primary column, progressive detail, 3–4 tiles where legible; five compact selectors when fit; 44px touch target",
    "tablet": "600–1023: two panes when fit, portrait/landscape, preserve focus",
    "desktop": "1024+: centered adaptive 2–3 panes, persistent navigation and detail, avoid stretching text",
    "tests": [
      320,
      360,
      390,
      430,
      768,
      1024,
      1280,
      1440,
      1920
    ],
    "zoom": "200% reflow; wrap instead of clipping; horizontal scroll only intrinsically wide tables/calendar/gallery with alternatives"
  },
  "acceptance": [
    "Normal text contrast >=4.5:1; large and meaningful UI boundaries >=3:1; keyboard focus visible; screen reader names and states",
    "No horizontal page overflow at target widths; no clipped labels or giant filter panels; equal tiles per group",
    "One tap Home/KPI/expand; tools 1–2; incident <=3 after permissions; back restores context",
    "Unknown not zero; verified counters and source freshness; synthetic demos labeled",
    "One canonical object across Inbox/Planner/WhatsApp; no duplicate writes; role scope enforced",
    "Official logo bytes hash and license/variants verified before use; no invented media",
    "Day/night/system; reduced motion; 200% zoom; keyboard and touch; errors/empty/loading/stale/denied",
    "All 223 format candidates manually reviewed before approval; F01–F24 library retained; no runtime claim"
  ],
  "pending": [
    "Original logo bytes and assets",
    "Manual per-component format review; automatic candidate mapping not final",
    "Actual browser/device and accessibility tests",
    "R42 scope/authority and runtime gates, DreamTeam parity, Kross/WeSpeak audit",
    "Original 53-check detailed list not recovered verbatim; R27 nine-phase summary preserved"
  ],
  "next": "R44 Revisión de aceptación por recorridos y cierre documental; no implementation"
}
```
