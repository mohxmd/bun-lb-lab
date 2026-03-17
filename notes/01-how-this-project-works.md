# Load balancer basics

A load balancer is a traffic router.
Client sends one request to the balancer, and balancer decides which backend server should handle it.

In CS terms, this is a scheduling problem.
We have many workers (backends) and incoming jobs (HTTP requests).
Goal is usually better throughput, lower latency, and less overload on one machine.

In this repo, balancer is Layer 7 (HTTP level) because it reads HTTP request and forwards it using `fetch`.

Main parts here:
- backend pool comes from `src/servers.toml`
- backend servers are started by `startMultipleServers(...)`
- proxy entry is `src/index.ts`
- strategy decides target backend (`LeastConnection` now)

Simple request path:
1. Request arrives at `localhost:8080`
2. Strategy picks backend
3. Proxy forwards request to selected backend
4. Backend returns response
5. Proxy gives response back to client

So conceptually this project is a reverse proxy + scheduling policy.
