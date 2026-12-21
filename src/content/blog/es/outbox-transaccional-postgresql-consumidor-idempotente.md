---
title: "Outbox transaccional en PostgreSQL: reproduce una entrega duplicada"
metaTitle: "Outbox en PostgreSQL: prueba los duplicados"
metaDescription: "Fuerza un fallo tras la respuesta HTTP, reenvía el mismo evento y evita que el consumidor aplique dos veces su efecto en PostgreSQL."
description: "Un laboratorio reproducible que compara un receptor sin protección con un consumidor idempotente y comprueba que un fallo no impide reintentar el evento."
date: "2026-12-21"
language: "es"
author: "José Miguel Fernández"
readingTime: "6 min"
translationSlug: "postgresql-transactional-outbox-idempotent-consumer"
commercial:
  role: technical-authority
  audience: technical
  cluster: api-integrations
cover:
  src: "/images/blog/covers/postgresql-outbox-replay.avif"
  alt: "Dos entregas con el mismo identificador se traducen en un único efecto confirmado."
tags: [postgresql, transactional-outbox, idempotencia, pruebas]
---

El receptor guarda una confirmación y devuelve HTTP 204. Antes de anotar esa respuesta, el proceso que envía el evento se cae. Como la fila sigue pendiente en el outbox, al reiniciar vuelve a enviar **el mismo identificador de evento**. Si el receptor incrementa un contador con cada petición, el pedido queda confirmado dos veces en el contador.

El outbox transaccional resuelve un problema concreto: la operación de negocio y la intención de publicar se guardan juntas o se deshacen juntas. No evita que una entrega se repita. En este laboratorio puedes ver la diferencia con PostgreSQL, un receptor HTTP local y un proceso de envío que se detiene justo después de recibir la respuesta.

## Reproduce el fallo antes de corregirlo

[Descarga el laboratorio de reenvío](/downloads/postgresql-outbox-replay-lab.zip) y extráelo en una carpeta vacía. Necesitas Python 3, el cliente `psql` y una base de datos PostgreSQL desechable. El script crea y elimina su propio esquema. Si el esquema ya existe, se detiene. No lo ejecutes contra producción.

```sh
# Si no tienes una base de pruebas desechable, arranca una dedicada.
docker run --rm -d --name outbox-lab \
  -e POSTGRES_PASSWORD=outbox_lab_only -e POSTGRES_DB=outbox_lab \
  -p 127.0.0.1:55432:5432 postgres:18.7

# Espera a que acepte conexiones TCP antes de ejecutar la prueba.
export PGHOST=127.0.0.1 PGPORT=55432 PGDATABASE=outbox_lab PGUSER=postgres
export PGPASSWORD=outbox_lab_only
python3 replay.py
docker stop outbox-lab
```

El productor inserta el pedido y su fila de outbox en una transacción. La primera prueba fuerza un rollback y comprueba que no existe ninguna de las dos filas. Después confirma la transacción y comprueba que existen ambas.

El proceso de envío lee la fila pendiente, entrega su UUID por HTTP local y cierra la respuesta. Cuando activamos el fallo, sale con código 70 **después de que el receptor confirme la transacción y responda, pero antes de ejecutar `UPDATE outbox SET sent_at = ...`**. La prueba arranca otro proceso con la misma base y el mismo receptor. Así demuestra que el proceso original terminó y que el trabajo pendiente sobrevivió, no solo que se llamó dos veces a una función.

## Usa un efecto que deje el duplicado a la vista

Registramos las peticiones por separado y usamos un contador de confirmaciones como efecto de negocio. Si en lugar de incrementar el contador nos limitáramos a poner el pedido en estado `confirmed`, la segunda petición dejaría el mismo valor y ocultaría el problema.

Tras reiniciar, este fue el resultado:

| Receptor                   | Peticiones con el mismo ID | Confirmaciones guardadas | Filas pendientes |
| -------------------------- | -------------------------: | -----------------------: | ---------------: |
| Sin deduplicación          |                          2 |                        2 |                0 |
| Protegido por ID de evento |                          2 |                        1 |                0 |

En el segundo caso, las dos entregas reciben HTTP 204. El duplicado es válido: el efecto del evento original ya se guardó. Cada variante parte de datos de prueba nuevos. El script también comprueba que una tercera ejecución no envía nada cuando ya no quedan filas pendientes. El ZIP incluye la salida real de la prueba con PostgreSQL nativo.

## Guarda el registro del evento y el efecto juntos

La columna `processed_event.event_id` es una clave primaria. Si el evento es nuevo, la inserción devuelve una fila. Si el ID ya existe, no devuelve ninguna. Utiliza esa diferencia para aplicar el efecto solo en la primera entrega:

```sql
WITH claimed AS (
  INSERT INTO processed_event (event_id)
  VALUES ($1::uuid)
  ON CONFLICT (event_id) DO NOTHING
  RETURNING event_id
)
UPDATE projection
SET confirmations = confirmations + 1
WHERE order_id = $2::uuid
  AND EXISTS (SELECT 1 FROM claimed);
```

El laboratorio primero comprueba que exista la fila de destino y después guarda el identificador y el efecto con la misma conexión, en la misma transacción. En producción, si registras un evento nuevo pero no puedes aplicar su efecto, deshaz la transacción en vez de responder como si todo hubiera ido bien. Si lo implementas con dos sentencias parametrizadas, decide si aplicar el efecto según lo que devolvió la primera y verifica cuántas filas modificó la segunda.

La tercera prueba introduce un error SQL **después** de actualizar el contador y **antes** del commit. El receptor devuelve HTTP 500. Se deshacen tanto el efecto como la inserción del ID y el outbox sigue pendiente. En el siguiente intento se procesa el mismo evento: dos peticiones, un ID registrado, una confirmación guardada y ninguna fila pendiente. Si hubieras guardado el ID en otra transacción, el reintento podría haberse descartado sin que el efecto se produjera.

## Hasta dónde vale esta prueba

- **Entrega exactamente una vez:** el receptor vio dos peticiones. La prueba demuestra un único efecto confirmado por ID en esta base de datos, no una única entrega.
- **Pagos, emails y APIs externas:** PostgreSQL no puede revertir lo que ya hizo otro servicio. Usa una clave idempotente estable si el proveedor la admite o un flujo de entrega separado que pueda conciliar resultados dudosos.
- **Varios procesos u orden de entrega:** solo probamos un proceso de envío a la vez y un evento. Antes de añadir trabajadores, prueba cómo toman las filas pendientes, qué ocurre cuando expira una reserva y si el orden importa.
- **Retención:** conserva los identificadores procesados al menos durante el periodo en que puedas volver a entregar eventos antiguos. Vigila la antigüedad de la fila pendiente más vieja y decide qué hacer con un evento que falla una y otra vez.

Si todavía estás decidiendo qué infraestructura necesitas, consulta [cuándo usar Kafka, RabbitMQ o una base de datos](/es/blog/cuando-deberias-usar-kafka-rabbitmq-o-simplemente-una-base-de-datos/). Este laboratorio prueba la frontera entre la transacción y la confirmación de entrega; no mide cómo se comportan esos brokers.

Referencias: [`INSERT`, `ON CONFLICT` y `RETURNING` en PostgreSQL](https://www.postgresql.org/docs/18/sql-insert.html) y [el enrutador de eventos de outbox de Debezium](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html), un ejemplo de envío por captura de cambios que también conserva un ID de evento estable.
