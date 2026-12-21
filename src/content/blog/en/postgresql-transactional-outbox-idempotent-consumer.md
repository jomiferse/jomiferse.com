---
title: "Transactional outbox in PostgreSQL: reproduce a duplicate delivery"
metaTitle: "PostgreSQL Outbox: Test Duplicate Delivery"
metaDescription: "Crash a relay after HTTP acknowledgement, replay the same event, and use PostgreSQL to make the consumer apply its local effect once."
description: "A runnable PostgreSQL lab that compares an unsafe receiver with an idempotent consumer and verifies that rolling back a failed effect leaves the event retryable."
date: "2026-12-21"
language: "en"
author: "José Miguel Fernández"
readingTime: "6 min"
translationSlug: "outbox-transaccional-postgresql-consumidor-idempotente"
commercial:
  role: technical-authority
  audience: technical
  cluster: api-integrations
cover:
  src: "/images/blog/covers/postgresql-outbox-replay.avif"
  alt: "Two deliveries with the same event ID lead to one committed effect."
tags: [postgresql, transactional-outbox, idempotency, testing]
---

The receiver commits a confirmation and returns HTTP 204. Before the relay records the acknowledgement, its process stops. The outbox row is still pending, so the restarted relay sends the **same event ID** again. If the receiver increments a counter on every request, the confirmation is counted twice.

The transactional outbox solves one boundary: a business transaction and its intent to publish either commit together or roll back together. It does not make the delivery unique. This lab makes that gap visible with a native PostgreSQL server, a local HTTP receiver and a separate relay process that exits at the awkward moment.

## Run the failure before adding the guard

[Download the replay lab](/downloads/postgresql-outbox-replay-lab.zip). Extract it into an empty directory. Use Python 3 and the `psql` client with a disposable PostgreSQL database. The example creates and removes its own schema; it refuses to start if that schema already exists. Never run it against production.

```sh
# Start a dedicated database if you do not already have a disposable one.
docker run --rm -d --name outbox-lab \
  -e POSTGRES_PASSWORD=outbox_lab_only -e POSTGRES_DB=outbox_lab \
  -p 127.0.0.1:55432:5432 postgres:18.7

# Wait for the database to accept TCP connections, then run the test.
export PGHOST=127.0.0.1 PGPORT=55432 PGDATABASE=outbox_lab PGUSER=postgres
export PGPASSWORD=outbox_lab_only
python3 replay.py
docker stop outbox-lab
```

The producer inserts the order and its outbox row in one transaction. One assertion rolls that transaction back and verifies that neither row exists. A second attempt commits and verifies that both exist.

The relay reads the pending row, sends its UUID over local HTTP, and closes the response. In crash mode it exits with code 70 **after the receiver commits and replies, but before `UPDATE outbox SET sent_at = ...`**. The test starts a new relay process while leaving the database and receiver running. Unlike a test that merely calls a function twice, this replay verifies that the first process actually exits and that its outbox state survives.

## Make the business effect measurable

The receiver records both deliveries separately from its business effect. The effect increments an order-confirmation counter. Updating a status to `confirmed` on both requests would hide the duplicate, which is exactly why the lab uses a non-idempotent effect.

After restart, the observed result is:

| Receiver            | Requests carrying the same ID | Committed confirmations | Pending outbox rows |
| ------------------- | ----------------------------: | ----------------------: | ------------------: |
| No deduplication    |                             2 |                       2 |                   0 |
| Guarded by event ID |                             2 |                       1 |                   0 |

Both guarded deliveries return HTTP 204. A duplicate is valid for this consumer; it has already applied the original effect. The test runs both modes against fresh fixtures and verifies that a third relay run, with no pending rows, does not deliver again. The downloadable archive includes the actual native PostgreSQL run output.

## Commit the claim and effect together

Give `processed_event.event_id` a primary key. In the receiver transaction, inserting an unseen ID returns a row. A conflict returns nothing. Use that result to decide whether to mutate local business state:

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

The lab checks that its seeded projection exists first and keeps the claim and effect on the same connection in the same transaction. In real code, handle a missing target explicitly. If a new claim does not produce its required effect, roll the transaction back instead of acknowledging it. If you split this into two prepared statements, branch on whether the first statement returned an ID and verify the row count of the second.

A third test injects a SQL error **after** the guarded mutation but **before** commit. The receiver responds with HTTP 500, the claim and effect both roll back, and the outbox stays pending. On the next delivery the same event is still eligible. The final state is two requests, one claim, one confirmation and no pending outbox row. A claim committed separately would have suppressed that retry.

## What this does not guarantee

- **Exactly-once transport:** two calls reached the receiver even when only one effect committed. The guarantee here applies to the local database transaction for one stable event ID, not to the network.
- **External side effects:** a payment, email or third-party API call cannot be rolled back by PostgreSQL. Pass a stable idempotency key to a provider that honors it, or use a separate delivery workflow and reconcile ambiguous results.
- **Concurrent workers or ordering:** this replay uses one relay and one event. Add a claim or lease strategy and test expiry, retries and out-of-order cases before running multiple workers.
- **Infinite retention:** decide how long an event can be replayed and keep deduplication records long enough to cover that horizon. Monitor the age of the oldest pending outbox row and give repeatedly failing events an explicit handling path.

If you're deciding whether you need a broker in the first place, start with the [Kafka, RabbitMQ or database comparison](/en/blog/when-should-you-use-kafka-rabbitmq-or-just-a-database/). This experiment tests the database and acknowledgement boundary, not the delivery behavior of either broker.

References: [PostgreSQL `INSERT`, `ON CONFLICT` and `RETURNING`](https://www.postgresql.org/docs/18/sql-insert.html) and the [Debezium outbox event router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html) for a CDC-based relay that also carries a stable event ID.
