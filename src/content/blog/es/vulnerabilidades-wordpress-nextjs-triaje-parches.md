---
title: "Cómo verificar los parches de seguridad de WordPress y Next.js"
metaTitle: "Cómo verificar parches de WordPress y Next.js"
description: "Guía técnica para evaluar vulnerabilidades en WordPress y Next.js, confirmar qué versiones están desplegadas y verificar que el parche funciona en producción."
date: 2026-11-28
author: "José Miguel Fernández"
readingTime: "6 min"
translationSlug: "wordpress-nextjs-vulnerabilities-patch-verification"
commercial:
  role: technical-authority
  audience: technical
  cluster: technical-audit
cover:
  src: "/images/blog/covers/backend-audit-before-rewrite.avif"
  alt: "Lupa sobre una alerta en un diagrama de arquitectura de software"
tags: [seguridad-web, wordpress, nextjs, vulnerabilidades, despliegue]
---

El triaje empieza en producción. Puedes tener un `pnpm-lock.yaml` actualizado mientras una réplica sigue sirviendo tráfico con una imagen anterior. Para decidir la urgencia, cruza el artefacto desplegado, la superficie expuesta y los datos o privilegios que dependen de ella.

Los casos de WordPress y Next.js muestran cómo aplicar ese criterio a fallos de permisos, sesión y caché. La tabla indica las versiones que incorporaron cada corrección. Para desplegar, elige una versión compatible de una rama mantenida que incluya el parche.

## Avisos, alcance y versión corregida

| Aviso                    | Qué comprobar en tu despliegue                                                                                                                                                           | Versión corregida                                                                                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WordPress core           | La publicación incluye divulgación de términos privados en la búsqueda REST sin autenticación y escalada de privilegios de Administrator a Super Admin en Multisite, entre otros fallos. | `7.1.5` en la rama `7.1`. Para ramas anteriores, consulta el backport publicado para tu rama. [Aviso de WordPress](https://wordpress.org/news/2026/11/wordpress-7-1-5-release/). |
| Next.js, CVE-2026-119346 | Afecta a `15.0.0–15.5.28` y `16.0.0–16.4.4` cuando una ruta Edge del App Router o una Edge API route del Pages Router establece cookies con `NextResponse`.                              | `15.5.29` y `16.4.5`, respectivamente. [Aviso del mantenedor](https://github.com/vercel/next.js/security/advisories/GHSA-f3mh-rxg3-f5g2).                                        |
| Next.js, CVE-2026-119349 | Afecta a `16.0.0–16.4.4` en aplicaciones App Router que pasan argumentos binarios a funciones con la directiva `use cache`.                                                              | `16.4.5`. [Aviso del mantenedor](https://github.com/vercel/next.js/security/advisories/GHSA-rhh4-g77r-r9qj).                                                                     |

En CVE-2026-119346, una cabecera interna, `x-middleware-set-cookie`, duplicaba el valor de la cookie en la respuesta pública. El efecto relevante es que JavaScript del mismo origen podía leer ese valor en las respuestas afectadas aunque la cookie llevara `HttpOnly`. En CVE-2026-119349, una colisión en la clave de caché podía cruzar resultados entre usuarios. El impacto depende de qué devuelve la función cacheada. La caché de aplicación puede seguir interviniendo aunque la CDN esté configurada para omitir la caché en rutas privadas.

## Cómo confirmar la exposición

1. **Inventaría la versión en ejecución.** En WordPress, comprueba el núcleo y si la instalación usa Multisite. Anota también las versiones de los plugins y del tema para revisar sus avisos por separado. En Next.js, identifica la versión de `next` del artefacto que sirve tráfico y anota el identificador del despliegue. Incluye las regiones o réplicas que puedan seguir sirviendo una versión anterior.
2. **Relaciona cada aviso con la funcionalidad que usas.** Registra si hay términos privados y administradores locales en WordPress. En Next.js, localiza las rutas Edge que establecen cookies y las funciones con `use cache` que reciben datos binarios. Señala cuáles devuelven datos personalizados. Registra también cuánto tiempo estuvo activa la versión afectada.
3. **Prioriza con el impacto de tu aplicación.** Una pérdida de aislamiento entre cuentas merece atención urgente si el resultado puede contener documentos privados. Si encuentras indicios de exposición o cambios de privilegios inesperados, conserva los registros y abre una investigación en paralelo al despliegue.

## Qué validar después del parche

| Superficie                     | Comprobación con datos de prueba                                                                                                                                                                    | Resultado esperado                                                                                                                                                            |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WordPress REST y Multisite     | Comprueba con los flujos habituales que la búsqueda pública devuelve contenido público. En Multisite, verifica con una cuenta de administración local que sus permisos siguen limitados a su sitio. | Los términos privados quedan fuera de la respuesta pública y el administrador local conserva solo los permisos previstos.                                                     |
| Sesiones en Next.js Edge       | Ejecuta un inicio de sesión normal con una cuenta de prueba e inspecciona los nombres y atributos de las cabeceras de la ruta parcheada.                                                            | La respuesta pública carece de `x-middleware-set-cookie` y la cookie de sesión conserva `HttpOnly`. El flujo de acceso funciona y la evidencia excluye el valor de la cookie. |
| Caché de aplicación en Next.js | Usa dos cuentas ficticias con datos distintos y recorre el flujo habitual de cada una tras el despliegue. Comprueba la respuesta tanto en la primera visita como en visitas posteriores.            | Cada cuenta recibe exclusivamente su resultado y la aplicación sigue funcionando con la caché activa.                                                                         |

Si una caché compartida pudo guardar resultados cruzados antes del parche, identifica la capa y las entradas afectadas, e invalídalas según el mecanismo de tu despliegue. Si hay indicios de exposición de sesiones, evalúa qué sesiones hay que revocar y qué registros permiten acotar el periodo y las cuentas afectadas. Evita volcar tokens, cookies o datos de clientes en el ticket de seguimiento.

## Qué guardar al cerrar la intervención

Deja en el ticket el aviso, la versión previa, el artefacto corregido, la hora del despliegue y el resultado de las pruebas. Registra cuándo dejó de servirse la versión afectada y qué queda pendiente de investigar, si procede. Si el parche rompe un flujo crítico y hay que revertir, usa un artefacto corregido que ya hayas validado o retira temporalmente la funcionalidad afectada mientras preparas una nueva versión.

Si tienes que trasladar el alcance a quien gestiona la web, comparte el [resumen de impacto y las preguntas para el proveedor](/es/blog/vulnerabilidades-seguridad-web/).
