---
title: "Plantilla de parte de trabajo: del presupuesto aceptado a la factura"
description: "Descarga una plantilla Excel de parte de trabajo y revisión de oficina. Controla horas, materiales, cambios y facturación sin duplicar presupuestos."
date: 2026-12-28
author: "José Miguel Fernández"
readingTime: "8 min"
translationSlug: "job-sheet-template-quote-to-invoice"
commercial:
  role: buyer-led
  audience: business
  cluster: process-automation
cover:
  src: "/images/blog/covers/job-sheet-quote-to-invoice.avif"
  alt: "Ilustración de un presupuesto, un parte de trabajo y una revisión conectados por la misma referencia"
tags: [automatizacion, herramientas-internas, excel, pymes]
---

Un cliente acepta un presupuesto por WhatsApp. Al día siguiente, un técnico realiza la instalación, emplea más horas de las previstas y avisa de que haría falta una pieza adicional. Cuando oficina prepara la factura, tiene un presupuesto, dos mensajes y ninguna referencia clara que los una.

El problema no se resuelve simplemente con un parte de trabajo más bonito. El parte debe servir de enlace entre lo que se acordó, lo que sucedió y lo que se puede cobrar. Si un dato cambia, oficina necesita saberlo antes de emitir la factura.

He preparado una plantilla Excel con dos pestañas para probar este recorrido en una pequeña empresa de instalaciones, mantenimiento o servicios a domicilio. No necesitas contratar una aplicación para empezar.

**[Descargar plantilla de parte de trabajo en Excel (.xlsx)](/downloads/plantilla-parte-trabajo.xlsx)**. Incluye un ejemplo ficticio, campos editables, cálculo de coste directo y una revisión previa a la factura. Guarda una copia por trabajo. Antes de usarla, borra los valores amarillos del ejemplo en ambas pestañas y rellena únicamente tus datos; conserva las fórmulas azules. No es un programa de facturación ni sustituye tu registro de presupuestos o facturas.

## Una referencia desde el presupuesto hasta la factura

Cuando el cliente acepta un presupuesto, asigna un identificador de trabajo, por ejemplo `TR-001`. Relaciónalo con el presupuesto y su versión, como `P-104 / v1`. Si el presupuesto ya tiene una referencia única que sirve para toda la operación, puedes utilizar esa en lugar de crear otra.

La persona de oficina busca primero el identificador en el registro de presupuestos y partes. Si ya existe, abre el parte existente. Si no, crea uno y asocia el presupuesto aceptado. El técnico recibe la referencia y el trabajo que tiene que realizar; no vuelve a escribir los datos comerciales del cliente.

Al terminar, oficina revisa el parte con la misma referencia. La factura conserva el ID de trabajo en el registro interno junto con su propio número de factura. Si hay varias visitas, mantén un único trabajo con visitas identificadas por separado (por ejemplo, `TR-001-V01` y `TR-001-V02`); no crees dos trabajos para el mismo presupuesto por despiste. La plantilla descargable parte del caso sencillo de una sola visita.

## Qué debe contener el parte de trabajo

Estos son los campos que probaría antes de añadir fotografías, mapas, firmas digitales o un calendario complejo.

| Campo                       | Qué anotar                                                | Responsable       |
| --------------------------- | --------------------------------------------------------- | ----------------- |
| Identificador y presupuesto | `TR-001`, `P-104 / v1`, fecha de aceptación               | Oficina           |
| Visita y trabajo acordado   | Fecha, responsable, alcance aceptado                      | Oficina           |
| Ejecución                   | Programado, en curso, terminado o incidencia              | Técnico           |
| Horas y materiales          | Previstos y reales; unidades o referencia del detalle     | Técnico           |
| Evidencia                   | Referencia al parte firmado, albarán o registro de visita | Técnico           |
| Cambio de alcance           | Descripción, precio propuesto y estado de autorización    | Técnico y oficina |

Registra el tiempo real, no el previsto. Si estaban previstas dos horas y el trabajo duró tres, conserva ambas cifras. Si un coste no se conoce, déjalo pendiente; un cero significa que realmente no hubo coste. No hace falta copiar todos los datos del cliente a cada documento. Mantén las referencias a los datos que tienen que estar disponibles en el lugar adecuado, con el acceso que necesite cada persona.

## Ejemplo: una instalación a precio cerrado

Imagina una empresa ficticia que ha acordado instalar una luminaria por **120 € antes de IVA**. Había previsto dos horas y 15 € de materiales. Finalmente el trabajo requiere tres horas, con un coste interno de 15 €/hora, y consume materiales por 18 €.

| Concepto              | Previsto | Real |
| --------------------- | -------: | ---: |
| Horas                 |      2 h |  3 h |
| Coste de mano de obra |     30 € | 45 € |
| Coste de materiales   |     15 € | 18 € |
| Coste directo         |     45 € | 63 € |

La base acordada sigue siendo 120 €. Los 63 € son el coste directo de la ejecución: `3 × 15 + 18`. La diferencia de 57 € no es beneficio neto, porque faltan otros costes de la empresa. Tampoco es lo mismo el coste interno por hora que la tarifa que se cobra al cliente.

Durante la visita surge una posible ampliación, instalar una canaleta adicional por 25 €. Se propone al cliente, pero todavía no está autorizada ni ejecutada. La ampliación queda registrada por separado, sin modificar silenciosamente el presupuesto aceptado.

En la pestaña **Revisión de oficina**, si se excluye expresamente el extra por ahora y puede facturarse el trabajo base, el importe candidato sigue siendo 120 €. Si se aprueba posteriormente y queda constancia de la autorización, el importe candidato sería 145 € cuando corresponda facturar ese alcance. Si el extra continúa pendiente y no se ha decidido excluirlo, la plantilla deja el importe pendiente. Una revisión nueva es necesaria si cambia el alcance, el coste o la evidencia. No utilices estas cifras ilustrativas como tarifas reales ni como instrucciones fiscales.

## Qué revisar antes de emitir una factura

No es lo mismo terminar un trabajo, aprobar un cambio y tenerlo listo para facturar. La ejecución corresponde al técnico; la autorización del cambio al cliente; la revisión previa a factura a oficina.

| Comprobación                                                  | Si falla                                                                |
| ------------------------------------------------------------- | ----------------------------------------------------------------------- |
| El ID existe una sola vez y no hay factura ya emitida         | Abrir el registro existente y reconciliar antes de crear otro documento |
| El parte está terminado y hay evidencia de ejecución          | Devolverlo al responsable con el dato que falta                         |
| El alcance y el precio base coinciden con la versión aceptada | Revisar el presupuesto, no corregirlo de memoria                        |
| Hay horas y materiales reales                                 | Completar el coste interno o indicar qué falta                          |
| Todo extra incluido tiene autorización y evidencia            | Dejarlo fuera de la propuesta de factura o esperar la decisión          |
| Oficina ha hecho la revisión, dejando responsable y fecha     | No emitir todavía                                                       |

La segunda pestaña enlaza ID, estado, coste y precio del parte sin volver a teclearlos. La comprobación de duplicados es **manual**, contra el registro oficial de la empresa; Excel no puede saber qué otros archivos o facturas existen. Tampoco comprueba por sí mismo la validez de una firma o de una autorización. El resultado orienta la revisión, no ordena emitir una factura automáticamente. Cuando se emita, registra su referencia y conserva el parte. Esta plantilla supone una sola factura por trabajo. Si después de emitir la factura base se aprueba un extra, gestiona esa ampliación en tu sistema de facturación y conserva ambas referencias; no borres la factura emitida ni vuelvas a facturar el importe completo.

## Haz dos pruebas antes de utilizar la plantilla

1. **Duplicado:** intenta crear un segundo parte con `TR-001`. Busca el identificador en el registro antes de guardarlo. Si aparece, la respuesta correcta es abrir el existente. Si el parte ya tiene referencia de factura, no lo marques de nuevo como listo. La plantilla advierte cuando se indica que el ID no es único o ya se ha anotado la factura.
2. **Cambio:** en el ejemplo, cambia la decisión del extra de «Excluir por ahora» a «Pendiente» y después a «Aprobado», dejando la prueba de aprobación vacía. El importe candidato queda pendiente en ambos casos. Introduce una referencia ficticia de aprobación y verás 145 €. Retírala y vuelve a excluir el extra: el importe vuelve a 120 €.

Comprueba también que, al cambiar las horas reales de 3 a 4, el coste directo sube de 63 a 78 €, pero el precio fijo acordado no cambia. Si borras las horas reales, el coste queda pendiente en lugar de convertirse en un cero engañoso.

## Una semana de prueba en tu empresa

Escoge un tipo de trabajo que el equipo realice a menudo, no el más excepcional. Durante una semana, oficina crea el parte a partir de un presupuesto aceptado, el técnico registra la visita y oficina hace la revisión. Apunta cinco datos de cada trabajo:

- minutos dedicados a transferir información desde el presupuesto y preparar la factura;
- veces que se ha tenido que volver a introducir el mismo dato;
- partes devueltos por información incompleta;
- duplicados detectados y cambios sin autorización registrada;
- trabajos terminados que todavía están pendientes de revisión y cuándo se detectaron.

Al final de la semana compara con un grupo similar de trabajos anteriores, si tienes datos. Si no, conserva esta semana como línea de partida. Pregunta qué tarea sigue causando más problemas. No atribuyas a la plantilla un ahorro que todavía no has medido.

## Cuándo merece la pena digitalizar el proceso

Si la hoja compartida, un ID estable y una revisión de cinco minutos resuelven el problema, quédate con ellos. Si quien administra los presupuestos sigue copiando información, puede bastar una integración pequeña que cree un único parte por presupuesto aceptado. Si varios técnicos necesitan consultar y actualizar trabajos desde el móvil, hay permisos distintos, visitas múltiples o se pierde el historial, una aplicación interna puede ser más apropiada.

Antes de pedir un presupuesto de software, lleva un caso completo (sin datos personales innecesarios), la lista de fallos de la prueba y las dos excepciones: duplicado y cambio de alcance. Pide que la primera solución demuestre que crear dos veces el mismo parte no produce dos trabajos y que oficina puede separar una ampliación pendiente del trabajo base.

Puedes ampliar el diagnóstico con la guía de [alternativas a Excel para procesos operativos](/es/blog/alternativas-excel-procesos-operativos/). Si la prueba confirma que el problema está en el traspaso entre presupuesto, visita y factura, puedo ayudarte a evaluar una [herramienta interna a medida](/es/services/internal-tools/) que digitalice solo ese tramo, sin obligarte a sustituir todo tu sistema de gestión.
