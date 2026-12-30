# DALE · PR621 · Continuación sin gasto ni despliegue

Este recibo documenta el control preparado antes de actualizar el mismo PR621.
No acredita un despliegue ni habilita el flujo DALE. La prueba funcional está
en [el recibo PostgreSQL](TORO_DALE_PR621_POSTGRES_QA_2026-12-21.md).

## Reanudación y autorización

El propietario pidió continuar manteniendo cero gasto adicional. La
confirmación previa de que el entorno Cloud está incluido sigue vigente.
Se conserva el worktree aislado y el commit de QA `43f84ad`; el PR continúa
abierto y en borrador, cabeza `8d3a664fd2dc363570d3feb74688264593cf0729`.
`main` observado sigue en `927507d865baabd159252082765bd472fb9863d3` y el cotejo
de Plan, catálogo y superprompt devuelve `COINCIDE`.

## Control Vercel antes del push

El bloqueo anterior queda resuelto para la rama de este PR mediante el control
versionado que ya utiliza el repositorio: `git.deploymentEnabled` en
`vercel.json`. Se añade exclusivamente:

```json
"codex/dale-scoped-routing-20261220": false
```

La [documentación oficial de Vercel](https://vercel.com/docs/project-configuration/git-configuration#git.deploymentenabled)
establece que las entradas por rama deciden si se dispara un despliegue. Las
ramas no enumeradas se habilitan por defecto: ese era el hueco de DALE.
Todas las entradas actuales son `false`; no hay un patrón `true` que pueda
ganar sobre el bloqueo. Se preservan el bloqueo de `main` y los demás carriles.
No se usa Ignored Build Step ni se inicia un build Vercel para cancelarlo.

Los proyectos vinculados al repositorio siguen siendo `toro-pr11-preview` y
`toro-mcp-acceptance`. No se modifica su configuración en vivo, sus dominios,
sus despliegues actuales, sus credenciales ni sus conexiones. El cambio solo
suprime el despliegue Git de esta rama. La política de `main` ya documentaba
el mismo mecanismo y su comprobación histórica sin despliegue automático.

## Costo del CI existente

La API de GitHub devuelve `visibility=public` y `private=false` para
`Dramcatcherst/Toro-OS` (`id=1250939555`). La
[política oficial de facturación de Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions#included-compute-usage-and-storage)
establece que los runners estándar son gratuitos para repositorios públicos.
Los jobs elegibles usan `ubuntu-latest` y `windows-latest`, sin runners
grandes o externos. No se cambian presupuestos, cuotas o medios de pago.

La misma política distingue posibles cargos por almacenamiento de caché y
artefactos. Por eso, en el job `validate` existente se deja `cache` vacío
cuando `github.head_ref` es la rama exacta de DALE. Se mantiene `npm` para los
otros carriles. No se omiten pruebas, SQL, lint, tipos o compilación.

Los cambios de este PR solo coinciden con `ci.yml` y con el workflow existente
`workstation-health-tests.yml`, por `package.json`. Este último comprueba
clasificador/PowerShell/Plan en runners estándar y no crea cachés ni sube
artefactos. Los workflows SQL especializados y el drill de custodia con
upload de artefactos no coinciden con los archivos cambiados. Ningún workflow
existente contiene `workflow_run`, `schedule` o un paso de despliegue que
encadene una publicación por estos resultados. No se habilita una
automatización nueva ni se hace `workflow_dispatch`.

## Publicación y comprobación

La actualización autorizada consiste en un avance normal de la rama
`codex/dale-scoped-routing-20261220`, conservando los commits preparados y el
PR621 en borrador. Antes de hacer push se vuelve a comprobar la cabeza remota;
si difiere, se concilia sin descartar trabajo concurrente. No se integra a
`main` ni se promociona una versión.

Después de publicar se comprobarán el SHA remoto, el estado de borrador, los
jobs realmente ejecutados y la ausencia de despliegues nuevos para ese SHA
en ambos proyectos de Vercel. Los enlaces y el resultado observado se
registrarán en el cuerpo del mismo PR y en el recibo local de la sesión.

La validación con escritor canónico de DALE permanece pendiente; los cien
clientes PostgreSQL anteriores validan un fixture atómico del contrato, no
el envío por WhatsApp ni un efecto de negocio productivo.

Recuperación: revertir el cambio de caché si fuera necesario. Mantener el
bloqueo de despliegue de esta rama mientras rija la instrucción de no publicar
runtime. No hay datos ni sistemas productivos que revertir.
