---
title: "Integración WooCommerce y ERP: cómo sincronizar pedidos y stock"
metaTitle: "Integración WooCommerce y ERP: pedidos y stock"
description: "Decide qué controla WooCommerce y qué controla el ERP. Prueba pedidos repetidos, stock por variante y devoluciones antes de activar el conector."
date: 2026-11-28
author: "José Miguel Fernández"
readingTime: "7 min"
translationSlug: "woocommerce-erp-integration"
commercial:
  role: buyer-led
  audience: business
  cluster: api-integrations
cover:
  src: "/images/blog/covers/woocommerce-erp-integration.avif"
  alt: "Una tienda online conectada mediante dos flechas a una estantería de almacén con cajas"
tags: [woocommerce, erp, inventario, pedidos, integraciones-api]
---

Para integrar WooCommerce con un ERP, empieza por dos decisiones: qué pedidos debe recibir el almacén y quién calcula las unidades disponibles para vender. Si el conector registra un pedido dos veces o vuelve a publicar el stock anterior a una venta, el problema lo ve el cliente cuando le confirmas un producto que ya no puedes enviar.

Esta guía parte de una tienda que ya usa WooCommerce y un ERP como registro de almacén. El ejemplo y las pruebas se pueden usar tanto para evaluar un plugin como para especificar una integración a medida.

## Decide qué escribe cada sistema

Para una tienda con un almacén empezaría con estas reglas. Si vendes bajo pedido, tienes varios almacenes o separas preparación y facturación, adapta las reglas con la persona que gestiona esos pasos.

| Dato o acción                 | Sistema responsable                                                                | Qué debe hacer el conector                                                                                                           |
| ----------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Pedido listo para preparar    | WooCommerce, según el medio de pago                                                | Enviar el pedido cuando cumpla la condición pactada. Conservar el ID de la tienda y del pedido.                                      |
| Unidades disponibles          | ERP                                                                                | Publicar en WooCommerce la disponibilidad calculada para cada variante, descontando compromisos como las reservas ya contabilizadas. |
| Expedición                    | ERP                                                                                | Devolver el estado o seguimiento que se haya acordado mostrar en la tienda.                                                          |
| Reembolso y devolución física | WooCommerce para el reembolso iniciado en la tienda. ERP para la recepción física. | Identificar el reembolso y actualizar el pedido del ERP. Reponer stock cuando el almacén acepte la mercancía para la venta.          |

Elige la condición de exportación según cómo cobras. Con tarjeta puede ser la confirmación del pago. Con pago contra reembolso, puede ser la autorización para preparar y expedir. Prueba los medios activos en tu tienda y revisa los [estados de pedido de WooCommerce](https://woocommerce.com/document/managing-orders/order-statuses/) antes de configurar el disparador.

## Sincroniza el stock por variante y prueba el último artículo

Enlaza cada variante que almacenas con su referencia en el ERP. Por ejemplo, registra `CAM-AZ-M` para la camiseta azul de talla M y `CAM-AZ-L` para la L. Si falta la referencia de una variante, el conector debe dejar el pedido en revisión con un motivo visible. Usar la ficha genérica como sustituto puede descontar la talla equivocada. La [API de WooCommerce](https://woocommerce.github.io/woocommerce-rest-api-docs/) distingue productos y variantes y permite consultar el SKU y el stock.

**Ejemplo ficticio.** El ERP registra 10 unidades físicas de `CAM-AZ-M`. Hay 6 comprometidas con otros pedidos y se reservan 2 como margen. La tienda debe mostrar 2 disponibles. Entra un pedido web de una unidad y el ERP la reserva. Queda una a la venta: `10 − 7 − 2 = 1`. Si WooCommerce ya bajó de 2 a 1 durante la compra, la publicación del ERP debe dejar el valor en 1. Enviar «resta una unidad» volvería a descontar la misma venta.

Prueba también lo que ocurre **entre** la venta y la recepción en el ERP. Si WooCommerce ya muestra 1 y todavía hay una venta pendiente de exportar, un valor antiguo de 2 puede volver a ofrecer esa unidad. El conector necesita una regla para ese intervalo. Por ejemplo, puede descontar de la disponibilidad que publica el ERP las reservas web que el ERP todavía no ha contabilizado. Marca una reserva como contabilizada solo cuando puedas comprobar que la cifra del ERP ya la incluye.

Cuando WooCommerce y un punto de venta comparten la última unidad, prueba dos compras casi simultáneas. Un margen puede reducir incidencias. Si evitar una sobreventa es imprescindible, comprueba si ambos canales pueden confirmar la reserva de forma coordinada en el sistema que controla el inventario antes de comprometer la unidad.

## Comprueba los casos que descubre un pedido de prueba

Los [webhooks de WooCommerce](https://woocommerce.com/document/webhooks/) avisan de cambios y tienen un registro de entregas. Para aceptar la integración, busca cada pedido también en el ERP. Una entrega del aviso y un pedido listo para preparar son dos comprobaciones distintas.

| Prueba en un entorno aislado                                                                 | Resultado que debes poder ver                                                                                     |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| El ERP guarda el pedido, pero el conector no recibe la respuesta y lo reintenta.             | El ERP conserva un solo pedido para la pareja tienda + ID de WooCommerce y reserva una sola vez.                  |
| Un pedido con dos tallas tiene una variante sin referencia.                                  | El pedido queda señalado para revisión. Puedes corregir la referencia y reenviarlo sin duplicar lo ya registrado. |
| El ERP devuelve una cifra antigua mientras el pedido web sigue pendiente.                    | La tienda no vuelve a ofrecer la unidad que acaba de vender.                                                      |
| Se reembolsa una de dos unidades y la devuelta todavía no ha pasado la revisión del almacén. | Se registra el importe reembolsado y el stock vendible se mantiene hasta que el almacén acepta esa unidad.        |
| El ERP está indisponible durante una compra y luego vuelve a responder.                      | El pedido queda visible como pendiente, se puede recuperar y aparece una vez en el ERP.                           |

Pide que se pruebe el primer caso con una respuesta perdida **después de guardar**. Demuestra si el ERP admite una referencia externa única o si el conector tiene otra forma fiable de localizar el pedido existente. Si un alta queda en estado incierto y el ERP no permite confirmarla, debe quedar para revisión antes de repetirla a ciegas. La guía de [APIs idempotentes](/es/blog/apis-idempotentes-que-sobreviven-a-reintentos/) desarrolla por qué importa esa diferencia.

En la prueba del reembolso parcial, comprueba cómo se detecta el reembolso aunque el pedido no pase al estado «Reembolsado». WooCommerce también permite reponer artículos desde el mismo formulario. Si en tu proceso repone el ERP al inspeccionar el artículo, deja esa opción sin marcar y comprueba que cualquier extensión de devoluciones sigue la misma regla. [Documentación de reembolsos de WooCommerce](https://woocommerce.com/document/woocommerce-refunds/).

## Pilota con un grupo de productos y cuadra ambos sistemas

Durante el piloto, compara los pedidos que cumplen el criterio de exportación con los que aparecen en el ERP, usando los identificadores de cada pedido. Suma los importes por moneda y revisa aparte los reembolsos. Pide una lista de los pedidos que llevan pendientes más tiempo del pactado, con su antigüedad y su motivo. Eso permite comprobar qué pasó sin leer todos los avisos del conector.

Para el inventario, empieza con un lote pequeño que incluya variantes, un producto con poco stock y un caso de devolución. Compara la disponibilidad vendible después de cada prueba. Acuerda quién puede pausar la exportación o la publicación de stock y cómo recuperará lo pendiente cuando vuelva a activarse.

Un plugin puede bastar si pasa estas pruebas con tu ERP, tus métodos de pago y tus variantes. Si los fallos aparecen al combinar almacenes o conciliar pedidos, usa esos casos para definir el alcance de una [integración API a medida](/es/services/integraciones-api/). Si el problema está en el carrito o en la propia tienda, resuélvelo como parte del [trabajo sobre WooCommerce](/es/services/woocommerce/) antes de ampliar el alcance del conector.
