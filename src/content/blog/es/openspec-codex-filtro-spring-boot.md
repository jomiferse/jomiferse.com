---
title: "OpenSpec y Codex: un filtro en Spring Boot con pruebas reproducibles"
metaTitle: "OpenSpec y Codex: un filtro probado en Spring Boot"
metaDescription: "Añade un filtro a Spring Petclinic con OpenSpec. Descarga el parche y prueba la paginación, los resultados vacíos y la API JSON."
description: "Un laboratorio en Spring Petclinic con especificación OpenSpec, parche descargable y pruebas para el filtrado, la paginación y la API JSON."
date: "2026-12-09"
language: "es"
author: "José Miguel Fernández"
readingTime: "5 min"
translationSlug: "openspec-codex-spring-boot-filter"
commercial:
  role: technical-authority
  audience: technical
  cluster: ai-automation
cover:
  src: "/images/blog/covers/openspec-spring-boot-filter.avif"
  alt: "Tres tarjetas representan la especificación, el parche y las pruebas."
tags: [openspec, codex, spring-boot, spec-driven-development, testing]
---

Añadir un filtro por especialidad parece un cambio de una tarde. El fallo más fácil de colar se ve en dos clics: eliges «radiología», pulsas «Siguiente» y vuelves a la lista sin filtrar. También puedes conservar el parámetro y seguir dando un resultado incorrecto si primero paginaste todos los veterinarios y después quitaste los que no coinciden.

En el [artículo anterior](/es/blog/orquestacion-agentes-orca-openspec-sdd/) vimos cómo dividir un cambio en tareas revisables. Este laboratorio comprueba qué sucede al implementar esas condiciones en código. Se probaron OpenSpec y Spring Petclinic; no se ejecutó el flujo de Orca ni se atribuye la implementación a Codex.

## El contrato antes del código

El punto de partida es Spring Petclinic, commit `1a87d2987d2cb7bd4247859db286b068cad1c40c`. La vista `/vets.html` ya pagina de cinco en cinco y `/vets` sirve el listado completo en JSON. La propuesta modifica solo la vista:

- Sin especialidad, conserva el comportamiento de hoy. La API JSON queda fuera del cambio.
- Para un nombre de especialidad completo, ignora los espacios en los extremos y las mayúsculas. El total cuenta solo las coincidencias.
- Si no hay coincidencias, muestra una página vacía con un mensaje; no redirijas al usuario a la misma URL en bucle.
- Al paginar, conserva el filtro. Si se pide una página fuera de rango, vuelve a la primera manteniendo el filtro.

OpenSpec 2.3.0 instaló siete skills para Codex en `.agents/skills/` con `openspec init --tools codex --scope project --profile core`. `openspec new change filter-vets-by-specialty` creó el esqueleto. El contrato lo escribimos en el escenario, no en el comando. Al ejecutar `openspec validate filter-vets-by-specialty --strict` se validó la estructura. Eso todavía no dice qué devuelve Spring al abrir la segunda página.

## El cambio de implementación que importa

`findAll(pageable).filter(...)` parece una solución mínima, pero solo busca coincidencias dentro de la página elegida antes de filtrar. La consulta tiene que filtrar primero y calcular páginas sobre el conjunto resultante. En la ruta filtrada se ordena por ID para que el orden sea estable; en la no filtrada se mantiene la consulta anterior. El formulario envía la especialidad sin número de página; los enlaces de navegación, en cambio, envían ambos.

## La prueba que el conjunto de datos no cubre por sí solo

Petclinic trae dos veterinarios con radiología. Con cinco resultados por página, una prueba basada solo en esos datos nunca verá el enlace «Siguiente». El laboratorio añade cuatro coincidencias transaccionales: la primera página debe tener cinco, la segunda una. La prueba comprueba tanto el total como el enlace renderizado y sigue después la URL.

| Escenario                      | Resultado comprobado                                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Sin filtro                     | 200; diez veterinarios en los datos de prueba, dos páginas y James Carter visible.                                                    |
| Filtro por radiología          | Seis coincidencias, dos páginas; Helen Leary aparece y James Carter no. Se aceptan espacios y mayúsculas.                             |
| Especialidad sin coincidencias | 200, total cero y mensaje de lista vacía.                                                                                             |
| Páginas 1, 2 y 3 con filtro    | El enlace conserva la especialidad; la segunda página tiene una coincidencia; la tercera redirige a la primera con el filtro intacto. |

Con Java 21 y Spring Boot 4.2.0 pasaron las cuatro pruebas de integración y las tres del controlador original, incluida la del endpoint JSON. Se probaron la consulta sobre H2 y los enlaces que genera Thymeleaf; no es una medición de rendimiento en producción.

## Reproduce el laboratorio

[Descarga el parche y los artefactos de OpenSpec](/downloads/openspec-petclinic-lab.zip). Clona el repositorio y descomprime el ZIP en el directorio del proyecto antes de aplicar el parche:

```sh
git clone https://github.com/spring-projects/spring-petclinic.git
cd spring-petclinic
git checkout 1a87d2987d2cb7bd4247859db286b068cad1c40c
npx --yes --package=@fission-ai/openspec@2.3.0 openspec init --tools codex --scope project --profile core
# Descomprime aquí el ZIP del laboratorio.
git apply --check petclinic-filter.patch
git apply petclinic-filter.patch
npx --yes --package=@fission-ai/openspec@2.3.0 openspec validate filter-vets-by-specialty --strict
./mvnw -Dtest=VetControllerTests,VetSpecialtyFilterTests test
```

Si la JVM no admite la carga dinámica de Mockito, arranca las pruebas con su agente en vez de saltarte las pruebas originales.

## Qué pedir en la revisión

En Codex, entrega el diff y los escenarios y pide una comprobación concreta: qué prueba cubre cada requisito y cuál queda sin cubrir. Si organizas el trabajo con [Orca](https://orca.dev/docs/cli/orchestration), haz que la revisión dependa del commit de implementación. Para un cambio así no necesitas tres agentes editando a la vez: basta con que quien revise pueda verificar la consulta, el recuento y el enlace de la segunda página por separado.

Fuentes: [código de Spring Petclinic en el commit probado](https://github.com/spring-projects/spring-petclinic/tree/1a87d2987d2cb7bd4247859db286b068cad1c40c) y [guía de instalación de OpenSpec](https://github.com/Fission-AI/OpenSpec/blob/main/docs-lab/start/setup.md).
