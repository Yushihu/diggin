# Services

This folder contains reusable business logic for the server. A service function
encapsulates an operation or rule that can be called by an API handler or
composed with other service functions.

## Transaction boundary

Service functions may read and write through a database transaction, but they
do not commit or roll it back themselves. The caller that owns the complete
unit of work controls the transaction. This keeps individual operations
composable and lets multiple operations succeed or fail together.

For example, creating a session and its first message should use one
transaction when they are part of the same operation:

```ts
await db.transaction(async (tx) => {
  const session = await createSession(tx, sessionOptions)
  await sendMessage(tx, session.id, messageOptions)
})
```

The example illustrates the boundary; adapt the transaction argument and
function signatures to the database API used by the implementation. The
transaction callback commits when it completes successfully and rolls back if
an error escapes it.

## Guidelines

- Keep business rules and persistence for an operation in service functions,
  rather than duplicating them in API handlers.
- Keep service functions focused and reusable so a higher-level operation can
  compose them.
- Pass the active transaction through composed operations. Do not start an
  independent transaction or commit inside a service function when the caller
  may need several operations to be atomic.
- Let errors propagate to the transaction owner unless a service has a clear,
  domain-specific reason to handle them.
