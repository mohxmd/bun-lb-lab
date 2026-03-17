# Round robin vs least connection (CS view)

## Round robin
Idea: cycle servers in fixed order.

Example with servers A, B, C:
A -> B -> C -> A -> B -> C

Why it is good:
- very simple
- O(1) selection
- fair if all backends are similar and requests are similar cost

Where it is weak:
- if one request is very heavy, round robin still keeps sending same amount to that server
- no awareness of current load

## Least connection
Idea: pick backend with smallest active in-flight requests.

Why it is good:
- adaptive to variable request durations
- better when traffic cost is uneven

Where it is weak:
- needs active counters
- tie-case logic matters (otherwise one server can get bias)

In this project I added tie-breaker rotation so equal-count servers are chosen more fairly.
That keeps least-connection behavior but avoids first-server preference.

## What strategy means here
A strategy is just policy logic, not network code.
Network code (proxying) is in `index.ts`.
Policy code (who gets next request) is in `src/strategies/*`.

This separation is good design because you can swap policy without changing proxy flow.
