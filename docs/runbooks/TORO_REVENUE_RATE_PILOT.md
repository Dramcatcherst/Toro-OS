# Revenue · preparar el piloto con copias locales

Continúa el [contrato del comparador, sección 9](../product/TORO_DATA_ALIGNMENT_ALEGRA_SUPABASE_2026-10-15.md#9-comparador-de-tarifas-entre-plataformas-y-competidores--recuperación-e-incorporación-al-plan-general)
y el PR306. No crea un lector de proveedores, una autorización, un escritor,
un proyecto ni un servicio. El comando no usa red ni credenciales.

## Recorrido comprobable hoy

Desde la raíz del checkout Linux, con Node 24 y una ruta de salida que no exista:

```sh
node scripts/revenue/prepare-rate-pilot.mjs \
  --manifest tests/fixtures/rate-pilot/pilot.json \
  --out reports/rate-pilot-example.json
```

La muestra es **sintética**, con una oferta ficticia y una copia de evidencia
que lo declara. Sirve para probar formato, integridad y recorrido, no para
acreditar un piloto real. El resultado esperado es `READY_FOR_SOURCE_REVIEW`,
dos referencias comprobadas y `canExecute=false`.

El informe completo se guarda solo en la ruta local indicada, con permisos
0600. Un archivo o enlace existente no se sobrescribe. La salida de consola
solo contiene estado y conteos, sin precios, ámbitos ni contenido original.
`reports/` ya está excluido de Git; las copias reales nunca se añaden al repo,
al cuerpo del PR ni a artefactos del CI.

## Preparar una muestra real sin cambios productivos

1. Reutilizar la categoría/unidad y estancia del expediente Revenue existente.
   El responsable debe comprobar identidad, ámbito y permiso para usar las
   copias. Un `scopeKey` escrito en el manifiesto solo declara el ámbito;
   no demuestra autorización ni sustituye RLS.
2. Usar únicamente lecturas o exportaciones ya autorizadas. No activar API
   pagada, rate shopper, robot, sesión, suscripción o credencial. Si falta
   acceso o evidencia, conservar el bloqueo y el intento sin inventar oferta.
3. Preparar un caso para canales propios (`own_channels`) y otro para
   competidores (`competitors`), con la misma unidad/categoría, estancia y
   composición de huéspedes de referencia. Cada caso declara hasta tres
   fuentes previstas; incluir también las que fallen. No eliminar una fuente
   del denominador para presentar cobertura completa.
4. Guardar en una carpeta privada el JSON del caso y sus copias de evidencia.
   `reference` y `quotes` usan el contrato del comparador existente. Usar
   `dataMode=observed` únicamente para observaciones reales sustentadas. No
   convertir la muestra sintética cambiando su etiqueta.
5. En `evidence`, relacionar cada referencia de fuente, correspondencia de
   unidad y FX con `{ref, path, sha256}`. La ruta es relativa a la carpeta del
   manifiesto. Los hashes se obtienen de los originales ya autorizados.
   Se rechazan rutas absolutas, recorridos `..`, enlaces que salgan de la
   carpeta, archivos vacíos o demasiado grandes y hashes discordantes.
6. Ejecutar el comando con `--manifest` privado y un `--out` privado nuevo.
   El modo observado utiliza el reloj del proceso, no el instante escrito
   por el remitente en el manifiesto. La vigencia y la separación temporal
   se evalúan con la política explícita del caso.

El manifiesto usa `version`, `dataMode`, `scopeKey`, `policy`, `reference`,
`quotes` y `evidence`. La muestra documenta sus tipos. `policy` contiene
`mode`, `currency`, `maxAgeSeconds`, `maxSkewSeconds`, `fxMaxAgeSeconds` y
`expectedSlots`; `now` solo controla el reloj reproducible de ejemplos
sintéticos. No admite banderas que pretendan conceder autorización.

Límites locales: manifiesto de 2 MiB, hasta doce candidatos y tres fuentes
previstas por caso, cuarenta referencias de evidencia, 5 MiB por archivo y
25 MiB de lecturas de evidencia por ejecución. Solo se abren las referencias
utilizadas por la cotización, su correspondencia y su FX. Si un original
supera el límite, conservarlo y preparar una copia acotada autorizada con
procedencia explícita; no elevar los límites o alterar el original para
declarar éxito.

## Interpretar y revisar

| Resultado | Significado |
| --- | --- |
| Exit 0 · `READY_FOR_SOURCE_REVIEW` | Comparación completa y copias íntegras para revisión humana. No confirma fuentes ni permisos. |
| Exit 1 · `REVIEW_INCOMPLETE` | Informe creado con evidencias faltantes, discordantes o comparación parcial. Conservar sus motivos. |
| Exit 2 | Entrada inválida, límite, ruta o fallo de I/O. No dar por creado un informe nuevo. |

Un hash coincidente prueba integridad de la copia frente al manifiesto,
**no autenticidad del proveedor ni verdad del precio**. El informe siempre
mantiene `authorizationVerified=false`, `sourceAuthenticityVerified=false`,
`canPersist=false`, `canPublish=false` y `canExecute=false`.

Revenue revisa precio final, cargos obligatorios, condiciones y equivalencia
contra los originales; Systems comprueba procedencia y correspondencias;
Finance revisa FX/costos cuando aplique. Registrar la recomendación humana
en el expediente autorizado existente. Estos roles no son asignaciones
aceptadas ni permisos nuevos.

El informe conserva los estados de fuente bloqueada, ausencia de oferta,
antigüedad, condiciones distintas y cobertura parcial del comparador. No
presenta un mínimo observado como el mejor precio del mercado. Un resultado
parcial puede servir para revisión; no cierra por sí solo la aceptación.

La siguiente aceptación requiere un consumidor autenticado existente o
revisado, verificación de fuentes reales y, en una etapa autorizada, la ruta
canónica de persistencia con denegación de acceso ajeno y relectura. No se
escribe Supabase ni se activa un canal para completar esta preparación.

### Control de promociones Kross ↔ canales · 18/12/2026

Usar Kross Channel Manager para la intención de campaña y cada canal para confirmar la publicación y su precio efectivo. Nunca reenviar por un «No» sin verificar la campaña existente, ni interpretar «Sí» o un ID de envío como vigencia. Cruzar propiedad, cuenta, ID nativo, fechas locales de estancia, anticipación, habitaciones/tarifas, exclusiones, audiencia y acumulación; no unir por nombre. El control de comparación del [PR #306](https://github.com/Dramcatcherst/Toro-OS/pull/306) es de solo lectura, no da permisos de escritura ni activa campañas.

Para una corrección autorizada, exigir valor objetivo, alcance por cuenta, piso de contribución con comisiones, impuestos y otras ofertas, configuración anterior recuperable y una ruta que edite por ID sin duplicar. Si no se puede demostrar edición segura, no usar el envío masivo como prueba. Publicar en una cuenta piloto, releer condiciones y comprobar cotización equivalente antes de ampliar. Conservar evidencia y decisiones en la auditoría de promociones existente de Supabase. Los nombres pueden propagarse al canal; no tratarlos como etiquetas internas.

