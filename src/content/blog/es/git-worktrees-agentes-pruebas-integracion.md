---
title: "Git worktrees con agentes de código: por qué dos ramas verdes pueden romper la integración"
metaTitle: "Git Worktrees para Agentes: Prueba la Integración"
metaDescription: "Reproduce un merge limpio que falla en ejecución y coordina agentes de código con un contrato compartido y una prueba de integración."
description: "Dos worktrees aislados, pruebas en verde y ningún conflicto de merge. Un laboratorio reproducible muestra por qué no basta y cómo validar el resultado conjunto."
date: "2026-12-31"
language: "es"
author: "José Miguel Fernández"
readingTime: "8 min"
translationSlug: "git-worktrees-agent-integration-tests"
commercial:
  role: technical-authority
  audience: technical
  cluster: api-integrations
cover:
  src: "/images/blog/covers/git-worktree-integration-contract.avif"
  alt: "Dos ramas con pruebas superadas confluyen en una integración que falla."
tags: [git, worktrees, agentes-ia, pruebas-integracion, openspec]
---

Un agente de código cambia la estructura de los datos de una factura. Otro implementa una exportación con el formato anterior. Sus archivos no se solapan, sus pruebas unitarias pasan y Git fusiona las ramas sin conflictos. Sin embargo, al exportar una factura real aparece un error porque falta un campo.

Es un **conflicto semántico**: los cambios discrepan sobre el comportamiento, no sobre las líneas de texto. Los worktrees de Git aíslan archivos de trabajo e índices, pero no aíslan las suposiciones. Antes de poner agentes a trabajar en paralelo, merece la pena reproducir ese fallo sin necesidad de utilizar ninguna herramienta de IA.

## Ejecuta dos experimentos independientes

[Descarga el laboratorio de worktrees y contratos](/downloads/git-worktree-contract-lab.zip). Extráelo en una carpeta vacía con Git, Bash y Python 3 instalados.

```sh
bash 01-uncoordinated.sh
bash 02-contract-first.sh
```

Cada script crea y elimina su propio repositorio temporal. No modifica un repositorio existente, no configura un remoto, no llama a ningún modelo ni necesita conexión a internet. El primer script espera que falle la integración y termina correctamente solo si reproduce ese error. El segundo empieza con un repositorio nuevo para comprobar la alternativa. El ZIP incluye las salidas reales de ambas ejecuciones con Git 2.56.1 y Python 3.12.16 del 31 de diciembre de 2026.

## Experimento 1: un merge limpio no garantiza la compatibilidad

El generador de facturas parte de un único campo, `amountCents`:

```python
def invoice():
    return {"amountCents": 1299}
```

Crea dos worktrees desde el mismo commit en lugar de duplicar el repositorio en dos carpetas independientes:

```sh
base=$(git rev-parse HEAD)
git worktree add -b producer-change ../producer "$base"
git worktree add -b export-change ../export "$base"
```

El agente A se encarga del productor. Cambia el nombre del importe a `amountMinor`, añade la moneda y adapta su prueba unitaria:

```python
def invoice():
    return {"amountMinor": 1299, "currency": "EUR"}
```

El agente B se ocupa de la exportación. Sigue viendo el productor inicial y escribe un formateador CSV con una prueba basada en el ejemplo antiguo:

```python
def export_row(invoice):
    return str(invoice["amountCents"])

# En la prueba unitaria de exportación:
assert export_row({"amountCents": 1299}) == "1299"
```

El ejemplo es válido en la rama B. También lo es la prueba del productor en la rama A. A modifica el productor y su prueba; B añade el exportador y otra prueba. Git no encuentra archivos en conflicto y puede unir los cambios.

En el laboratorio, la revisión fusionada sigue superando **las dos** pruebas unitarias aisladas. Ahora llama al productor de verdad y entrega su resultado al exportador real:

```python
from producer import invoice
from exporter import export_row

assert export_row(invoice()) == "1299,EUR"
```

La llamada falla con `KeyError: 'amountCents'`. Una prueba que simule la respuesta con el ejemplo antiguo no detectaría esa discrepancia concreta. Es un caso pequeño, pero el mismo problema puede aparecer con una respuesta REST, el formato de un evento, una migración de base de datos o una interfaz pública de Java. Un agente puede revisar todas las líneas modificadas y pasar por alto el cambio de contrato.

## Experimento 2: versiona el contrato antes de crear los worktrees

En la segunda ejecución volvemos a partir del productor original. Esta vez hacemos un commit de coordinación antes de repartir el desarrollo. Guardamos el ejemplo del formato acordado en `invoice-contract-v2.json`:

```json
{
  "example": { "amountMinor": 1299, "currency": "EUR" },
  "csvRow": "1299,EUR"
}
```

También guardamos la prueba de aceptación que ejecutaremos cuando existan ambos cambios. No debe desactivarse para poner en verde una rama.

```python
import json
from pathlib import Path
from producer import invoice
from exporter import export_row

contract = json.loads(Path("invoice-contract-v2.json").read_text())
actual = invoice()
assert actual == contract["example"], actual
assert export_row(actual) == contract["csvRow"]
```

Esta prueba no se ejecuta sobre el punto de partida incompleto porque el exportador todavía no existe. Es la definición ejecutable del comportamiento objetivo. Ambos worktrees parten del mismo commit de coordinación. La prueba del productor compara su resultado real con el ejemplo versionado. El exportador usa ese mismo ejemplo y añade un caso negativo que rechaza el formato antiguo. Su implementación pasa a ser:

```python
def export_row(invoice):
    return f'{invoice["amountMinor"]},{invoice["currency"]}'
```

El exportador no tiene que esperar al desarrollo del productor para comprobar el formato acordado. El productor tampoco necesita importar el exportador. Solo la prueba de integración necesita que existan ambos.

Fusiona los cambios en una revisión candidata y ejecuta la comprobación **sobre esa revisión**:

```sh
git merge --no-edit producer-change
git merge --no-edit export-change
python3 -m unittest discover -s tests -v
python3 integration_check.py
# Comprueba que nadie cambió el contrato ni la prueba acordada.
git diff --exit-code "$base" HEAD -- invoice-contract-v2.json integration_check.py
```

En este caso, `base` es el commit de coordinación que contiene el ejemplo y la prueba de aceptación, no la versión anterior del productor.

## Resultados de las ejecuciones reales

| Comprobación                           | Sin contrato común | Contrato acordado primero |
| -------------------------------------- | ------------------ | ------------------------- |
| Pruebas en rama del productor          | 1 superada         | 1 superada                |
| Pruebas en rama del exportador         | 2 superadas        | 2 superadas               |
| Merge textual                          | Limpio             | Limpio                    |
| Pruebas unitarias en la revisión final | 2 superadas        | 3 superadas               |
| Productor → exportador reales          | KeyError           | Correcto: `1299,EUR`      |
| Contrato y prueba acordados intactos   | No aplica          | Verificado                |

En la primera ejecución, la rama del exportador incluye la prueba del productor original. En la segunda tiene dos pruebas propias, incluido el caso negativo. Es un ejemplo determinista de comprobación de compatibilidad; no una medición de la velocidad ni de la fiabilidad de los agentes de código.

## Cómo repartir tareas sin repartir suposiciones

La técnica cambia lo que significa terminar una tarea. Crear worktrees desde el mismo commit es necesario, pero no le dice a un agente qué va a implementar otra rama. Una instrucción como «implementa la exportación CSV» deja abierta la pregunta más importante: ¿qué formato de entrada?

Un reparto útil para este ejemplo sería:

| Tarea        | Archivos o responsabilidad                | Evidencia de aceptación                     |
| ------------ | ----------------------------------------- | ------------------------------------------- |
| Coordinación | Contrato versionado y prueba conjunta     | Ejemplo, fila esperada y mismo SHA          |
| Productor    | `producer.py` y sus pruebas               | Resultado real igual al ejemplo             |
| Exportación  | `exporter.py` y sus pruebas               | Exporta el ejemplo; rechaza formato antiguo |
| Integración  | Revisión candidata con los cambios juntos | Pasa el recorrido real hasta la salida      |

Esto es un grafo de dependencias, no una lista de prompts independientes. Primero se coordina el contrato; productor y exportación pueden trabajar en paralelo; la integración depende de ambos. Si un agente necesita cambiar otro campo o formato, hay que detenerse y actualizar lo acordado antes de lanzar o retomar las tareas afectadas. El responsable de coordinación aprueba cambios en el contrato y la prueba. De otro modo, un agente puede poner en verde su resultado cambiando la propia condición de aceptación.

Si trabajas con desarrollo guiado por especificaciones, describe la interfaz común en la especificación y utiliza el ejemplo como escenario concreto: dada una factura de 1299 unidades monetarias menores en EUR, al exportar el resultado real se obtiene `1299,EUR`. Separa productor y exportación en tareas con responsables explícitos, y deja la comprobación conjunta como una tarea que dependa de ambas. El diseño puede explicar por qué basta un despliegue coordinado o por qué hace falta una capa de compatibilidad versionada. Puedes ver el [artículo sobre orquestación de agentes con Orca y OpenSpec](/es/blog/orquestacion-agentes-orca-openspec-sdd/) y el [laboratorio del filtro en Spring Petclinic](/es/blog/openspec-codex-filtro-spring-boot/) para trasladar el planteamiento a un proyecto. Este experimento utiliza Git y Python, no ejecuta Orca, OpenSpec ni Codex.

## La revisión candidata es la que debe aprobar CI

Que el workflow pase en la punta de cada rama es una comprobación necesaria, pero no demuestra que esa rama funcione junto a otro cambio pendiente. Ejecuta las pruebas de aceptación sobre una revisión candidata construida a partir de la rama de destino y las modificaciones pendientes. En un proyecto pequeño puede ser una rama de integración que parta del main actual. Cuando esté disponible, una cola de merge permite probar el resultado con los cambios que la preceden; configura los checks obligatorios sobre el commit combinado que evalúa la cola.

Si cambia alguna entrada, invalida el resultado anterior y comprueba la nueva revisión. Si falla, descarta el candidato. Corrige la rama responsable o renegocia la especificación y vuelve a construir la combinación, sin subir un estado intermedio que sabes que falla a main. La prueba de aceptación debe atravesar la interfaz con implementaciones reales, no limitarse a dos copias independientes del ejemplo.

Por último, un ejemplo JSON no es un esquema completo. En producción hay que definir campos, tipos, casos límite y política de compatibilidad. Este laboratorio rechaza el formato antiguo deliberadamente: ambos cambios se coordinan y prueban como una unidad. Si productor y consumidor se despliegan de forma independiente, planifica antes la convivencia de versiones, el orden de las actualizaciones y el rollback. Si el límite entre ambos es HTTP o mensajería, las pruebas también deben comprobar la serialización y la validación reales.

## Referencias

- [Documentación de Git worktree](https://git-scm.com/docs/git-worktree): árboles de trabajo vinculados y selección de ramas.
- [Conceptos de OpenSpec](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md): artefactos, requisitos, escenarios y tareas.
- [Documentación de la cola de merge de GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue): validación de la revisión candidata combinada cuando la función esté disponible.
- [Descarga ambos experimentos ejecutables y sus resultados](/downloads/git-worktree-contract-lab.zip).
