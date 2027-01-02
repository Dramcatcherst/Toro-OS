# 9777 · Guía rápida para el equipo

TORO es el asistente de Dreamcatcher. Usa la información de Plaza TORO para responder
consultas y registrar solicitudes según los permisos de cada persona.

1. Desde tu WhatsApp registrado, enviá **TORO** al 9777. Si aparece **Activar mi acceso**,
   tocá ese botón. Es personal y vence en diez minutos. Si vence, enviá **TORO** de nuevo.
   Si ya tenés acceso, vas directo al menú.
2. Escribí **5** para una práctica breve. Podés salir con **0** o **saltar**.
3. Tocá un botón, respondé con el número que muestra o escribí tu pregunta.

| Atajo | Para qué sirve |
| --- | --- |
| 1 | Ver tus próximos siete días de turnos publicados, incluidos los confirmados |
| 2 | Consultar habitaciones y elegir una villa |
| #9 | Ver la habitación 9. Usá # delante del número de habitación |
| 3 | Ver más opciones según tu puesto |
| 4 | Elegir un reporte y ver un ejemplo |
| 5 o ayuda | Repasar la guía |
| 6 | Pedir un cambio de turno o corregir una marca |
| 0, 9, inicio o atrás | Volver al menú |

Elegir un reporte solo muestra instrucciones. Para guardarlo, escribí el comando y
la descripción juntos, por ejemplo **TORO idea Agregar un cartel en la entrada**.
El comprobante confirma el registro. Los cambios de horario y asistencia necesitan
aprobación. Si hay peligro, avisá al responsable de inmediato. Omití datos personales.

## Implementación y comprobación

Se aplican las reglas de [inicio progresivo](../../product/TORO_PROGRESSIVE_ONBOARDING_V1.md)
y del [canal laboral](../../product/TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md#12-explicit-roles-onboarding-and-twenty-hotel-workflow-refinements--2026-10-24).
La [API de botones de Meta](https://developers.facebook.com/docs/whatsapp/cloud-api/messages/interactive-reply-buttons-messages/)
admite hasta tres botones por mensaje. Los atajos son estables entre pantallas.
La guía se puede repetir. No se guarda avance entre canales. Las fichas largas se
envían en texto. La conversación abierta conserva el modelo y los permisos de lectura.

La activación usa el token individual anterior como identificador del botón.
Solo el receptor firmado admite el evento. El texto visible nunca se ejecuta.
Para teléfonos sin botones, una vez vencido el intento anterior, **TORO acceso**
permite obtener la línea manual. No compartirla. Los atajos sin prefijo consultan
solo si existe una identidad activa V3 para distinguir al equipo de huéspedes.
Cada acción vuelve a comprobar acceso en Plaza. Sin cambios de RPC, escritor, perfiles
ni límites de gasto. La guía no habilita funciones por sí misma.

Para reproducir, copiar estos archivos a una carpeta privada con el código exacto
del receptor v182 en v182/ y una segunda copia en next/. Desde next/ ejecutar
`git apply --no-index --unidiff-zero -p2 ../edge.patch`. Desde el directorio padre
ejecutar `sha256sum -c files.sha256`, `node check.mjs` y `node matrix.mjs` con Node 24.
El primer ensayo usa un servidor local y credenciales ficticias. El segundo simula
22 rutas por perfil. Comprobar también la ficha individual y villa con el ensayo de v182.
La entrega real requiere una entrada del usuario. Verificar la aceptación y lectura
correlacionadas al mensaje. Evitar reenvíos si la entrega es incierta.

Revertir solo desde los hashes de next/ sobre una copia, con
`git apply --no-index --reverse --unidiff-zero -p2 ../edge.patch` desde esa carpeta.
Cotejar el resultado con v182 antes de restaurar el mismo destino, firma y configuración.
Si hay cambios posteriores, conciliar primero. Los botones pendientes dejan de funcionar
al revertir. Usar el alta manual tras vencer los diez minutos.
