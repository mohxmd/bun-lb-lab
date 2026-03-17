import config from "./servers.toml";
import { startMultipleServers } from "./servers";
import { LeastConnection } from "./strategies/least-connection";
import { logger } from "./logger";

const withForwardedHeaders = (req: Request, url: URL): Headers => {
  const headers = new Headers(req.headers);
  const existingForwardedFor = headers.get("x-forwarded-for");
  const hop = "127.0.0.1";

  headers.set(
    "x-forwarded-for",
    existingForwardedFor ? `${existingForwardedFor}, ${hop}` : hop,
  );
  headers.set("x-forwarded-proto", url.protocol.replace(":", ""));
  headers.set("x-forwarded-host", url.host);

  return headers;
};

const createPassthroughResponse = (
  upstream: Response,
  onComplete: () => void,
): Response => {
  if (!upstream.body) {
    onComplete();
    return upstream;
  }

  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  upstream.body
    .pipeTo(writable)
    .then(onComplete)
    .catch((err) => {
      logger("[Proxy] Stream forwarding error:", err);
      onComplete();
    });

  return new Response(readable, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: upstream.headers,
  });
};

if (import.meta.main) {
  const timeoutMs = Number(Bun.env.UPSTREAM_TIMEOUT_MS ?? 5000);

  // 1. Start the target backend servers
  startMultipleServers(config.servers);

  // 2. Initialize our chosen load balancing strategy
  const strategy = new LeastConnection(config.servers);

  const LB_PORT = 8080;

  // 3. Start the Load Balancer proxy server
  Bun.serve({
    port: LB_PORT,
    async fetch(req) {
      // Pick the next server
      const target = strategy.getNext();
      let completed = false;
      const markCompleted = () => {
        if (!completed) {
          completed = true;
          strategy.markRequestCompleted(target);
        }
      };

      // Construct the exact destination URL
      const url = new URL(req.url);
      url.hostname = target.host;
      url.port = target.port.toString();
      // url.protocol is naturally preserved from the request unless you explicitly need to force http:
      url.protocol = "http:"; // Since our backends are HTTP local servers

      // Forward the original request with all its headers, methods, and body to the backend
      try {
        logger(
          `[Proxy] Routing request to -> http://${target.host}:${target.port}${url.pathname}`,
        );

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), timeoutMs);
        let upstream: Response;
        try {
          upstream = await fetch(url.href, {
            method: req.method,
            headers: withForwardedHeaders(req, url),
            // We can't pass a body to GET/HEAD requests, so we cautiously check
            body: ["GET", "HEAD"].includes(req.method) ? undefined : req.body,
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timeout);
        }

        return createPassthroughResponse(upstream, markCompleted);
      } catch (err) {
        logger("[Proxy] Error routing request:", err);
        markCompleted();
        if (err instanceof DOMException && err.name === "AbortError") {
          return new Response("Gateway Timeout", { status: 504 });
        }
        return new Response("Bad Gateway", { status: 502 });
      }
    },
  });

  logger(`⚖️  Load balancer is running on http://localhost:${LB_PORT}`);
}
