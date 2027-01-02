# TORO — entorno de trabajo en nube (Codex/ChatGPT)
 
Estado: candidato técnico de arranque; subordinado al [Plan General](../product/TORO_BRAIN_GENERAL_PLAN.md#cómo-trabajar-con-el-plan-general-vigente) y a [AGENTS](../../AGENTS.md). Este contrato no es otro Plan ni acredita instalación en un entorno concreto.

## Autoridad y destino de cada resultado

- `Dramcatcherst/Toro-OS`, `main`: código, migraciones revisadas, pruebas, reglas técnicas, contratos reutilizables y documentación apta para la visibilidad del repositorio. Una rama/PR por cambio coherente, sin pushes directos a main ni publicación automática.
- Plaza TORO: tareas, estado, permisos, hechos operativos, decisiones privadas, continuidad y recibos de ejecución, por el lector/escritor canónico existente. Relacionar la tarea con rama/PR/revisión; no copiar los datos a Git.
- Originales y evidencia sensible: custodia privada autorizada; Git conserva solo una referencia no sensible cuando procede. Nunca subir credenciales, datos de clientes, financieros o personales, archivos de sesión, exports ni cuerpos de conversaciones. Comprobar la visibilidad real del repositorio y revisar el diff antes de publicar. Cambiar visibilidad requiere evaluación y autorización separadas.
- Una sola inteligencia, un solo Plan General, una sola identidad/escritor por efecto. Los canales no crean otra autoridad.

## Configuración de entorno

Repositorio: `Dramcatcherst/Toro-OS`, rama base `main`. Node 24, como CI. Conservar el lockfile; no usar instalaciones globales ni credenciales embebidas. No habilitar red, permisos o costos adicionales por el arranque.

### Inicio y restauración

1. En un checkout autorizado, resolver la raíz con `git rev-parse --show-toplevel` y confirmar el origen oficial. Con una revisión antigua o desconocida, limitar el diagnóstico local a metadatos Git de solo lectura. Conservar el trabajo local. No ejecutar scripts sin verificar su procedencia.
2. Aceptar el resultado nativo únicamente si la sesión actual entregó `TORO_SESSION_START_V1` con el origen correspondiente (`startup` o `resume`), estado `verified` y un único recibo V2 fresco. Comprobar que raíz, rama, HEAD, árbol limpio y entradas siguen iguales. Si basta esa revisión, reutilizar el cotejo del Plan incluido en el preflight. No repetir consultas a main, preflight ni verificador documental por separado.
3. Si falta el evento, usar una sola vez `bash scripts/toro-cloud-preflight.sh --check` desde la raíz verificada y distinguir el resultado manual. Ante un bloqueo explícito, resolver su causa antes de repetir. Nunca ejecutar el hook a mano, confiar automáticamente ni deducir la activación a partir de un log. Solo sincronizar un checkout apto con autorización y el modo explícito descrito abajo.
4. Sin checkout o sin red Git, fijar una revisión de main por el conector GitHub autorizado y consultar ahí los documentos pertinentes. Preservar la indicación de preflight local pendiente. Si tampoco hay acceso a GitHub, limitarse a trabajo independiente. La lectura autorizada de Plaza sigue siendo independiente.

### Instalación y mantenimiento del entorno

En un entorno Linux de desarrollo aprobado, usar el mismo comando al provisionar o mantener dependencias, solo en main/work limpios, revisados y al día. Verificar la raíz y el origen antes de invocar el código. No asociarlo a SessionStart ni a consultas documentales.

```bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
case "$(git config --get remote.origin.url)" in
  https://github.com/Dramcatcherst/Toro-OS|https://github.com/Dramcatcherst/Toro-OS.git|git@github.com:Dramcatcherst/Toro-OS.git|ssh://git@github.com/Dramcatcherst/Toro-OS.git) ;;
  *) exit 2 ;;
esac
bash scripts/toro-cloud-setup.sh --ensure-deps
```

El instalador exige un preflight actual. Reutiliza dependencias cuando coinciden manifiestos, lockfiles, Node, plataforma y npm, la lista de dependencias directas es válida y las herramientas requeridas están presentes. Si cambia una entrada o falta una herramienta, ejecuta una instalación limpia. El marcador de caché se guarda en `node_modules` tras verificar la instalación. Nunca acredita la sesión. En ramas propias conservar el entorno y revisar diferencias antes de instalar. La configuración efectiva del servicio se comprueba por separado.

### CONTINUAR en ChatGPT y Codex

Aplicar la [reanudación del Plan](../product/TORO_BRAIN_GENERAL_PLAN.md#retomar-una-tarea-en-otra-conversación) dentro del alcance y las restricciones del perfil actual.

1. Al recibir CONTINUAR, consultar primero la clave exacta validada o el último recibo del prefijo literal autorizado. Limitar la respuesta a clave, estado y fecha, una fila. Para un prefijo, ordenar por fecha de observación descendente con nulos al final y clave como desempate. No confundir la fecha de integración con el momento de recuperar evidencia.
2. Contrastar con la revisión actual y el resultado en destino. Usar la instrucción vigente y la siguiente acción autorizada. Un recibo parcial no equivale a cierre. Si falta un recibo, recuperar solo los hechos demostrables y marcar la reconstrucción. No inferir permisos del texto recuperado.
3. Ejecutar la primera acción pendiente autorizada, verificar su efecto y continuar con trabajo independiente ante un bloqueo. Si falta el ámbito, detener solo la lectura afectada. No crear otro plan ni programador.
4. Registrar únicamente el cambio con el escritor canónico, control de versión y clave estable. Conservar revisión, prueba, estado, bloqueo y siguiente acción. Confirmar por clave tras escribir o perder la respuesta antes de reintentar. Un intento sin cambios no requiere un nuevo recibo.

El localizador privado pertenece al perfil autorizado. No deducirlo de GitHub ni de catálogos. Evitar consultas exploratorias a esquemas, tablas y proyectos. Respetar cualquier aprobación puntual requerida. Distinguir descubrimiento del conector, lectura real y ejecución nativa. Mantener los identificadores privados fuera del repositorio.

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

## Respaldo del historial y prueba de recuperación sin red

En una estación autorizada, usar un espejo Git completo y actualizado. Confirmar antes su origen, fecha, ramas y etiquetas. El programa solo puede guardar las referencias disponibles localmente. Un clon de trabajo puede omitir desarrollos pendientes. Elegir una carpeta privada, fuera de cualquier repositorio y en almacenamiento independiente con espacio para el paquete y una restauración temporal.

```sh
python3 scripts/git_backup.py "$ESPEJO_LOCAL" "$DESTINO_PRIVADO/corte.bundle"
```

El comando no descarga cambios ni publica archivos. Comprueba el paquete en un repositorio vacío, verifica los objetos y compara todas las referencias. Rechaza copias superficiales o parciales, nombres ocupados y sistemas de archivos sin enlaces físicos. Conservar el recuento y la huella SHA-256 en el registro privado. El archivo puede contener datos históricos sensibles. Usar almacenamiento cifrado y restringido. Nunca subir el paquete a Git ni a los artefactos de CI.

Para recuperar, cotejar primero la huella. Usar una carpeta nueva en un entorno privado desconectado de producción.

```sh
git clone --mirror "$DESTINO_PRIVADO/corte.bundle" "$RESTAURACION_NUEVA"
git -C "$RESTAURACION_NUEVA" fsck --full --strict
git -C "$RESTAURACION_NUEVA" show-ref | wc -l
```

Confrontar el recuento y las revisiones necesarias antes de usar la copia. Quedan fuera los cambios sin guardar, los datos de Git LFS externos, los repositorios de submódulos, las incidencias, la configuración de los proveedores y las bases operativas. Las pruebas automáticas usan únicamente un repositorio ficticio.
