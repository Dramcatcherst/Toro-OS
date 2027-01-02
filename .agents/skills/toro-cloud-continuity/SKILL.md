---
name: toro-cloud-continuity
description: "Recuperar el checkout y la continuidad técnica de TORO al iniciar o retomar una tarea de TORO-OS en Codex Cloud (incluido CONTINUAR), especialmente si la Start skill o SessionStart no aparecen. No usar en consultas ajenas a TORO."
---

# Continuidad técnica TORO Cloud

Adaptador documental del único runbook: [TORO_CLOUD_CHECKOUT.md](../../../docs/runbooks/TORO_CLOUD_CHECKOUT.md). No es otra fuente de verdad ni un hook.

- Antes de cambios materiales, comprobar raíz y origin del checkout autorizado, rama, trabajo local y main remoto. Aplicar el runbook vigente y su preflight versionado con el alcance autorizado. Si la revisión local es desconocida o anterior, limitar el diagnóstico a Git de solo lectura; recuperar el documento a una revisión fija mediante el conector GitHub autorizado si hace falta.
- Recuperar el recibo pertinente de Plaza TORO únicamente con el localizador y autorización privados vigentes; no deducirlos de este repositorio, no explorar otras tablas y no ampliar accesos. Si no están disponibles, detener solo esa lectura.
- Distinguir descubrimiento de esta skill, preflight manual verificado, continuidad privada real y ejecución nativa de SessionStart. Esta skill no acredita arranque automático; no ejecutar el hook manualmente ni eludir la revisión individual o la confianza del proyecto.
- Preservar trabajo; no sincronizar consultas de solo lectura, instalar, publicar, modificar permisos ni generar gastos por esta skill. Para cambios autorizados, seguir AGENTS.md y el runbook. Reutilizar el resultado fresco para el mismo checkout; registrar solo deltas y bloqueos mediante el escritor canónico existente.
