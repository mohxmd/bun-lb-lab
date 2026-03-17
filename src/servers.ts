import { logger } from "./logger";
import type { ServerConfig } from "./types";

/**
 * Creates and starts a new Bun HTTP server on the specified host and port.
 *
 * @param host - The hostname to bind the server to (e.g., "127.0.0.1" or "localhost")
 * @param port - The port number to listen on
 * @returns The started Bun server instance
 */
export const createServer = (host: string, port: number) => {
  const simulateDelay = Bun.env.SIMULATED_DELAY === "true";
  const minDelay = Number(Bun.env.MIN_DELAY_MS ?? 100);
  const maxDelay = Number(Bun.env.MAX_DELAY_MS ?? 600);

  const server = Bun.serve({
    hostname: host,
    port,
    async fetch(req): Promise<Response> {
      const url = new URL(req.url);

      // Optional latency simulation for learning/demo behavior.
      if (simulateDelay) {
        const range = Math.max(maxDelay - minDelay + 1, 1);
        const delay = Math.floor(Math.random() * range) + minDelay;
        await Bun.sleep(delay);
      }

      return new Response(
        JSON.stringify({
          message: "Request handled successfully",
          backend: `${host}:${port}`,
          path: url.pathname,
          method: req.method,
          timestamp: new Date().toISOString(),
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "X-Served-By": `${host}:${port}`,
          },
        },
      );
    },

    error(err) {
      logger(`[Backend ${host}:${port}] Error:`, err);
      return new Response(`Backend Error: ${err.message}`, { status: 500 });
    },
  });

  logger(
    `✅ Backend server listening on http://${server.hostname}:${server.port}`,
  );
  return server;
};

/**
 * Utility function to start multiple backend servers at once.
 * Useful for spinning up your target servers for the load balancer.
 *
 * @param configs - Array of objects containing host and port for each server
 * @returns Array of started Bun server instances
 */
export const startMultipleServers = (configs: ServerConfig[]) => {
  logger(`🚀 Starting ${configs.length} backend servers...`);

  const servers = configs.map((config) =>
    createServer(config.host, config.port),
  );

  return servers;
};
