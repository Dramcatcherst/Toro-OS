# TORO — entorno de trabajo en nube (Codex/ChatGPT)
 
Estado: candidato técnico de arranque; subordinado al [Plan General](../product/TORO_BRAIN_GENERAL_PLAN.md#cómo-trabajar-con-el-plan-general-vigente) y a [AGENTS](../../AGENTS.md). Este contrato no es otro Plan ni acredita instalación en un entorno concreto.

## Autoridad y destino de cada resultado

- `Dramcatcherst/Toro-OS`, `main`: código, migraciones revisadas, pruebas, reglas técnicas, contratos reutilizables y documentación apta para la visibilidad del repositorio. Una rama/PR por cambio coherente, sin pushes directos a main ni publicación automática.
- Plaza TORO: tareas, estado, permisos, hechos operativos, decisiones privadas, continuidad y recibos de ejecución, por el lector/escritor canónico existente. Relacionar la tarea con rama/PR/revisión; no copiar los datos a Git.
- Originales y evidencia sensible: custodia privada autorizada; Git conserva solo una referencia no sensible cuando procede. Nunca subir credenciales, datos de clientes, financieros o personales, archivos de sesión, exports ni cuerpos de conversaciones. Comprobar la visibilidad real del repositorio y revisar el diff antes de publicar. Cambiar visibilidad requiere evaluación y autorización separadas.
- Una sola inteligencia, un solo Plan General, una sola identidad/escritor por efecto. Los canales no crean otra autoridad.

## Configuración de entorno

Repositorio: `Dramcatcherst/Toro-OS`, rama base `main`. Node 24, como CI. Conservar el lockfile; no usar instalaciones globales ni credenciales embebidas. No habilitar red, permisos o costos adicionales por el arranque.

**Script de instalación** (solo al provisionar/actualizar un entorno de desarrollo, una vez incorporado este candidato a main):

```bash
#!/usr/bin/env bash
set -euo pipefail
cd /workspace/Toro-OS
test "$(git rev-parse --show-toplevel)" = "$PWD"
case "$(git config --get remote.origin.url)" in
  https://github.com/Dramcatcherst/Toro-OS|https://github.com/Dramcatcherst/Toro-OS.git|git@github.com:Dramcatcherst/Toro-OS.git|ssh://git@github.com/Dramcatcherst/Toro-OS.git) ;;
  *) echo "Origin TORO no verificado" >&2; exit 2 ;;
esac
bash scripts/toro-cloud-preflight.sh --sync-clean-defaults
test "$(node -p 'process.versions.node.split(".")[0]')" = 24
npm ci --no-audit --no-fund
```

El script de instalación no inicia servidores, envía mensajes, aplica migraciones ni despliega. Si la ruta real difiere, resolver y verificar el checkout autorizado antes de adaptar la ruta; no crear otro clon a ciegas. No desactivar TLS. Si el archivo aún no existe por una imagen antigua, actualizar el entorno desde main tras conservar cualquier trabajo local.

**Skill de inicio** (texto breve; no duplicar la Constitución ni el Plan):

> TORO: en cada sesión nueva o restaurada, identifica el checkout autorizado de Dramcatcherst/Toro-OS en /workspace/Toro-OS. Antes de cambios materiales verifica origen, rama, estado y SHA de main remoto mediante `git ls-remote --exit-code origin refs/heads/main`, y ejecuta desde la raíz `bash scripts/toro-cloud-preflight.sh --sync-clean-defaults` tras comprobar el origen oficial; para consultas de solo lectura usa `--check` únicamente si la revisión del script es conocida y no actualiza referencias; si la copia es antigua o desconocida, limita el diagnóstico a `git ls-remote`, `git rev-parse HEAD` y `GIT_OPTIONAL_LOCKS=0 git status --porcelain`. No sincronices una consulta estrictamente de solo lectura. Si la skill no aparece en el catálogo de herramientas, ejecuta directamente el script versionado según el alcance. No sobrescribas trabajo, no hagas reset/clean/stash ni fuerces ramas. Lee AGENTS.md, START_HERE.md y toro-context.yaml vigentes; aplica el Plan General y contrato específico solo en lo relevante. Si falta red o checkout, usa el conector GitHub autorizado para resolver los documentos a una revisión fija o declara vigencia desconocida; no finjas sincronización. Recupera la tarea/recibo privado existente de Plaza TORO, retoma deltas, usa rama/PR para cambios técnicos, prueba y registra lectura posterior y siguiente acción por el escritor canónico. No subir secretos ni datos privados, no publicar ni ampliar permisos o gasto sin autorización. El Portal y WhatsApp no se modifican por el arranque.

### Continuidad privada: selección exacta y cierre seguro

En una tarea de TORO, el checkout y el descubrimiento de una herramienta no constituyen autorización ni continuidad comprobada. Usa el localizador **privado** vigente del principal autorizado (proyecto, organización, contrato, clave o prefijo pertinente) desde sus instrucciones privadas. No deduzcas estos identificadores de nombres, otros proyectos, memoria ni catálogos; no los incorpores al repositorio público. No realices consultas exploratorias a esquemas, tablas o proyectos alternos. La lectura inicial se limita al recibo pertinente (clave, estado y fecha); recupera otro campo solo si es necesario para la tarea autorizada. Si la plataforma requiere aprobación puntual, respétala. Si falta el localizador, herramienta o autorización, detén solo la lectura privada; informa el bloqueo y solicita el conector autorizado, nunca permisos permanentes ni un bypass. No confundir descubrimiento automático, recibo privado realmente leído y arranque automático con preflight fresco: acreditar por separado.

## Verificación y recuperación

`bash scripts/toro-cloud-preflight.sh --check` consulta main mediante `git ls-remote` sin descargar objetos al checkout ni actualizar HEAD, referencias o índice. Si el commit anunciado no está disponible localmente, devuelve 1 sin recibo de éxito; no presume ascendencia. Solo `--sync-clean-defaults` descarga objetos/refresca la referencia remota. `--sync-clean-defaults` solo permite fast-forward de main/work limpios que sean ancestros del main observado, con referencia local de recuperación. Ningún modo hace reset, push ni altera otra rama. Ambos consultan el verificador existente del Plan, catálogo y prompt.

- 0: preflight documental superado para el checkout observado.
- 1: conflicto/diferencia o revisión pendiente; conservar trabajo y reconciliar.
- 2: comprobación incompleta (incluido origen, acceso o herramientas); no afirmar sincronización; continuar solo unidades independientes apropiadas.

Un arranque exitoso imprime `TORO_PREFLIGHT_OK_V2` con HEAD, main observado, rama, modo y fecha UTC del proceso. Para acreditar una sesión, exigir salida de esta ejecución y comprobar que coincide con el HEAD actual; un `TORO_STARTUP_OK` anterior, un recibo de otro SHA o la sola existencia de un archivo/log no sirven. `--check` conserva HEAD, trabajo y metadatos de Git del checkout. Tras una sincronización autorizada que actualice el propio script, ejecutar de nuevo el nuevo `--check` para acreditar su revisión. Un diagnóstico de solo lectura de una imagen antigua no autoriza su actualización. Las consultas sin conector privado disponible deben marcar continuidad no verificada; usar el lector autorizado cuando esté disponible, nunca deducir acceso de una referencia.

Prueba aislada: `node --test tests/toro-cloud-preflight.test.mjs`. CI aplica esa prueba junto con el verificador canónico existente. Se prueban repositorios Git temporales, no la sesión cloud del propietario. La aceptación cloud requiere ejecutar el arranque real en una sesión nueva y otra restaurada, con registro privado de revisión, resultado, rol y alcance; demostrar lectura del Plan y tarea permitida, preservación de cambios y ausencia de efectos no autorizados. No confundir checkout válido con acceso a datos de producción.

**Cierre:** enlazar PR y pruebas desde la tarea existente en Plaza TORO y conservar el último recibo. Si aún queda un cambio sin PR, registrar el bloqueo y referencia a la rama; si no hubo cambio material, no generar otro documento ni tarea. Los cambios de configuración se promueven mediante la distribución y aceptación vigentes de TORO, no por duplicar el prompt en múltiples lugares. El rollback del candidato es un revert normal del PR; el respaldo de fast-forward es local y no autoriza reset automático.

## SessionStart nativo — candidato acotado

La definición versionada `.codex/hooks.json` cubre únicamente `startup` y `resume`. El puente `scripts/toro-session-start.py` reutiliza `--check` de solo lectura, valida código por SHA-256, origen, rama main/work limpia y recibo V2 fresco del mismo HEAD/main. Si falta evidencia, devuelve contexto de bloqueo, no simula éxito ni ejecuta sincronización, instalaciones, SQL, despliegues o cambios de permisos. No usa transcript, datos privados ni credenciales. Los fallos del propio host o la omisión del hook no equivalen a un bloqueo técnico de herramientas: sigue vigente el preflight manual y la instrucción de no iniciar cambios materiales sin validación.

El archivo es candidato técnico: **no concede confianza** ni certifica ejecución en ChatGPT Cloud. El usuario debe revisar la definición exacta mediante el control nativo de hooks (CLI: `/hooks`) en un checkout confiable; nunca usar bypass ni registrar confianza global. La definición fija las huellas del puente y sus tres componentes de ejecución; cualquier cambio requiere revisión, actualizar huellas y volver a confiar en esa definición. No instalar en otras ubicaciones ni habilitar otros permisos.

Validación aislada: `python3 tests/toro-session-start.test.py -v` usa repositorios locales temporales, el preflight real, un remoto local y eventos startup/resume. La prueba confirma conservación de HEAD, referencias, índice y cambios. El descubrimiento por `hooks/list` del app-server distingue definición descubierta y confianza; no prueba ejecución. Para aceptar Cloud, comprobar una sesión nueva y otra restaurada con evidencia fresca del hook antes de comandos; si no existe control de confianza o el runtime conserva un checkout anterior, registrar bloqueo sin repetir auditorías.
