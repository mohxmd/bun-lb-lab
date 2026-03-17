# Bun Load Balancer

Small learning project to understand how a load balancer works.
Not production ready.

## What it does
- starts multiple backend servers from `src/servers.toml`
- runs one load balancer on `http://localhost:8080`
- forwards each request to a backend using `Least Connection`

## Run
```bash
bun install
bun run start
```

## Quick test
```bash
./test.sh 10
```

## Main files
- `src/index.ts` -> load balancer entry
- `src/servers.ts` -> backend server simulator
- `src/strategies/least-connection.ts` -> active strategy
- `src/strategies/round-robin.ts` -> optional strategy
