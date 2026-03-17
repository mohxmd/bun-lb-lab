# Project logic notes + review updates applied

I checked and updated the project with practical improvements.
These are still learning-friendly changes, not enterprise complexity.

## Core logic used now
- backend list from config file
- least-connection scheduler for target selection
- reverse proxy forwarding with original method/body
- active-connection count increment on assign, decrement on completion

## Important updates I applied
1. Shared type
`ServerConfig` moved to `src/types.ts` so strategy files and servers share one interface.

2. Least-connection fairness
When multiple servers have same minimum count, selection now rotates among them.
So tie-case is fairer than always taking first server.

3. Backend delay is optional
`src/servers.ts` delay simulation is now controlled by env:
- `SIMULATED_DELAY=true`
- `MIN_DELAY_MS` (default 100)
- `MAX_DELAY_MS` (default 600)

4. Proxy timeout support
Upstream fetch now has timeout with `AbortController`.
Env: `UPSTREAM_TIMEOUT_MS` (default 5000).
If timeout happens, response is `504 Gateway Timeout`.

5. Forwarded proxy headers
Proxy now sets:
- `x-forwarded-for`
- `x-forwarded-proto`
- `x-forwarded-host`

6. Better request-completion accounting
Connection is now marked complete when streamed response pipe finishes (or fails), not immediately after fetch returns.
This is more correct for long/streaming responses.

## About `servers.ts`
This file is backend simulator only.
It is intentionally simple and that is good for understanding behavior.
Now it also logs backend error path and has optional delay mode.
