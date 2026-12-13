---
name: sql-surgeon
description: "Work with databases by loading only the tables, columns, indexes, and plans a query touches. Use for writing or fixing SQL, migrations, slow queries, or ORM issues on large schemas (PostgreSQL, MySQL, SQLite)."
category: Data/DevOps
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# SQL Surgeon

A 200-table schema dump can exceed 40k tokens. A query touches 2-5 tables. Load those, plus foreign-key targets, plus the plan.

## When to use
- Writing or debugging a query, migration, or ORM model.
- Slow query / missing index investigations.

## Protocol
1. **Name the tables** from the query, ORM model, or error message.
2. **Load DDL for those tables only** (columns, PK/FK, indexes); follow FKs one hop.
3. **Sample, don't dump**: `LIMIT 5` rows with only relevant columns; never `SELECT *` on wide tables.
4. **Plan** with `EXPLAIN (ANALYZE, BUFFERS)` on a safe replica or with `ROLLBACK`; read the top 3 most expensive nodes.
5. **Migrate safely**: additive first, `CREATE INDEX CONCURRENTLY` on Postgres, reversible down-migration, no data-destructive steps without a backup note.

## Do
- `npx tokenforge inspect schema.sql --query "SELECT ... JOIN ..."` to slice DDL.
- Use `\d+ table` (psql) or `SHOW CREATE TABLE t` (MySQL) instead of full dumps.
- State row counts (`reltuples`) before proposing indexes.

## Don't
- Don't paste `pg_dump --schema-only` output whole.
- Don't run writes on production without an explicit instruction.
- Don't add an index without the query that needs it.

## Compact commands
~~~sql
SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'orders';
SELECT indexdef FROM pg_indexes WHERE tablename = 'orders';
SELECT relname, reltuples::bigint FROM pg_class WHERE relname IN ('orders','order_items');
EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) SELECT ...;
~~~

## Output template
~~~text
TABLES: orders(2.1M) order_items(9.8M) -> products(FK)
PLAN: Seq Scan on order_items (cost 412k) filter product_id
FIX: CREATE INDEX CONCURRENTLY order_items_product_id_idx ON order_items(product_id);
~~~
