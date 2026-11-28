---
title: "Checklist de mantenimiento WordPress: copias, actualizaciones y formularios"
metaTitle: "Checklist de mantenimiento WordPress para empresas"
description: "Una rutina de mantenimiento WordPress para probar copias, actualizar plugins y comprobar que las solicitudes siguen llegando al buzón o al CRM."
date: 2026-11-28
author: "José Miguel Fernández"
readingTime: "6 min"
translationSlug: "wordpress-maintenance-checklist"
commercial:
  role: buyer-led
  audience: business
  cluster: wordpress
cover:
  src: "/images/blog/covers/wordpress-maintenance-checklist.avif"
  alt: "Un formulario web junto a un sobre con una marca de verificación y una pila de discos de respaldo"
tags: [wordpress, mantenimiento-web, copias-de-seguridad, formularios]
---

Una web WordPress puede cargar bien y haber dejado de enviar solicitudes de presupuesto. Basta con que falle el correo o que el formulario acepte el envío pero el CRM rechace un campo. Por eso, en una web de empresa, daría por terminado el mantenimiento al ver una solicitud de prueba en su destino y al saber qué copia se puede recuperar si la actualización falla.

Esta checklist sirve para hacer la revisión o pedirle a un proveedor pruebas concretas. Empieza con el formulario que más negocio mueve y apunta quién recibe las alertas. Si hay varios formularios con el mismo recorrido, elige uno por cada configuración de envío o integración distinta.

## Qué revisar y cuándo

| Cuándo                      | Qué comprobar                                                                                                                          | Evidencia que guardaría                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Antes de actualizar         | Hay una copia reciente de archivos y base de datos. Se ha probado la compatibilidad de los cambios delicados en un entorno de pruebas. | Fecha de la copia, versiones y resultado de las pruebas.                         |
| Después de actualizar       | Un visitante puede abrir una página de servicio desde el móvil, completar el formulario y enviar la solicitud.                         | Solicitud de prueba localizada en el buzón o el CRM.                             |
| Entre actualizaciones       | Alguien recibe los avisos de copias fallidas y escucha a quien usa el buzón o el CRM a diario.                                         | Aviso recibido y persona responsable de revisarlo.                               |
| Al ensayar una recuperación | Se puede restaurar una copia en un entorno aislado y recuperar el recorrido de contacto.                                               | Fecha de los datos recuperados, tiempo empleado y resultado del envío de prueba. |

Ajusta la frecuencia al trabajo que perderías. Una web que guarda solicitudes cada día necesita copias con una frecuencia acorde al intervalo de datos que puede perder. La frecuencia de ensayo es otra decisión. Repite la restauración si cambia el alojamiento o el método de copia, porque también pueden cambiar los accesos y pasos necesarios para recuperar la web.

## Restaura una copia antes de depender de ella

WordPress guarda archivos y base de datos por separado. Para recuperar una instalación típica necesitas ambos. Revisa qué se incluye y dónde está almacenado, y verifica que puedes acceder a una copia aunque el alojamiento principal esté indisponible. La [guía oficial de copias de WordPress](https://developer.wordpress.org/advanced-administration/security/backup/) explica qué contiene cada parte.

Haz un ensayo en un entorno aislado. Protege el acceso y desactiva el envío a clientes y las conexiones de producción antes de probar. Abre el administrador, carga una página con imágenes y envía el formulario a un buzón de pruebas. Anota la hora de la copia y cuánto ha tardado el proceso completo desde que alguien pide recuperar la web. Incluye el tiempo de localizar y obtener los archivos.

Un ejemplo ficticio ayuda a ver el coste de restaurar a ciegas. Si la copia es de las 08:00 y a las 12:00 hay que recuperar la web, una solicitud guardada solo en WordPress a las 09:40 desaparecería al sustituir la base de datos. Antes de restaurar, localiza qué cambió después de las 08:00 y qué puedes recuperar desde el correo, el CRM o una exportación de la base actual si sigue siendo accesible. Si el fallo está en un plugin, comprueba primero si se puede revertir ese cambio de forma compatible con el estado de la base de datos. Algunos plugins también actualizan sus datos al instalar una versión nueva.

## Actualiza con un recorrido de prueba preparado

1. **Anota qué va a cambiar.** Identifica el núcleo, los plugins y el tema que se van a actualizar. Revisa las notas de versión y presta especial atención al plugin de formularios, al de correo y a cualquier enlace con el CRM. El orden depende de las compatibilidades, como explica la [documentación de actualización de WordPress](https://wordpress.org/documentation/article/updating-wordpress/).
2. **Prueba el cambio delicado antes de llevarlo a producción.** Usa un entorno de pruebas con versiones y configuración representativas. Si puedes aplicar cambios por grupos, guarda qué se instala en cada uno para acotar el problema cuando algo falle.
3. **En producción, prueba como visitante.** Entra desde una ventana privada en el móvil. Abre una página de servicio, rellena el formulario con datos ficticios y usa una referencia única, por ejemplo `PRUEBA-WP-1128-01`. Si hay varias rutas de entrega, comprueba cada destino acordado.
4. **Busca esa referencia en el destino.** Confirma que el equipo puede abrir el mensaje o registro, que se conservaron los campos necesarios y que llegó al buzón o a la cola comercial prevista. Marca la solicitud como prueba para que nadie la gestione como un contacto real.

Si la web muestra el mensaje de éxito y el equipo no encuentra la referencia, busca primero si el formulario guardó el envío. Con un envío guardado, revisa el registro del envío de correo o la respuesta del CRM. Si falta el envío y el formulario debía guardarlo, revisa el paso de aceptación antes de tocar el conector. El artículo sobre [formularios y CRM](/es/blog/integrar-crm-formularios-pagos/) desarrolla ese diagnóstico.

## Qué pedir en un informe de mantenimiento WordPress

Una fila por intervención es suficiente si permite resolver una incidencia después. Este es un ejemplo ficticio que puedes copiar y adaptar.

| Fecha y cambio                                         | Copia y alcance                               | Prueba y resultado                                                           | Responsable                                                               |
| ------------------------------------------------------ | --------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 28/11, 09:45. Actualización del plugin de formularios. | Copia de las 09:30. Archivos y base de datos. | `PRUEBA-WP-1128-01`. Recepción confirmada en el buzón comercial a las 09:49. | Desarrollo verifica el envío y el equipo comercial confirma la recepción. |

Si estás comparando [planes de mantenimiento WordPress](/es/services/mantenimiento-wordpress/), pregunta quién recibe los avisos, qué incidencias cubre el plan y quién decide si se restaura una copia. Pide la fecha del último ensayo de recuperación y dónde se anotan las solicitudes que hay que volver a cargar. Si además vas a cambiar páginas o direcciones, prepara aparte el [inventario y las pruebas de migración del rediseño](/es/blog/redisenar-web-sin-perder-seo/).
