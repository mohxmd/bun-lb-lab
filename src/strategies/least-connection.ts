import type { ServerConfig } from "../types";

export class LeastConnection {
  private servers: ServerConfig[];
  private connections: Map<ServerConfig, number>;
  private tieBreakerIndex: number;

  constructor(servers: ServerConfig[]) {
    if (!servers || servers.length === 0) {
      throw new Error("No servers provided to LeastConnection strategy");
    }
    this.servers = servers;
    this.connections = new Map();
    this.tieBreakerIndex = 0;

    // Initialize all connection counts to 0
    for (const server of servers) {
      this.connections.set(server, 0);
    }
  }

  /**
   * Returns the server with the fewest active connections.
   */
  public getNext(): ServerConfig {
    let minConnections = this.connections.get(this.servers[0]!)!;
    const candidates: ServerConfig[] = [];

    for (let i = 0; i < this.servers.length; i++) {
      const server = this.servers[i]!;
      const connections = this.connections.get(server)!;

      if (connections < minConnections) {
        minConnections = connections;
        candidates.length = 0;
        candidates.push(server);
      } else if (connections === minConnections) {
        candidates.push(server);
      }
    }

    const leastConnectedServer =
      candidates[this.tieBreakerIndex % candidates.length]!;
    this.tieBreakerIndex = (this.tieBreakerIndex + 1) % this.servers.length;

    // Immediately register the connection
    this.connections.set(leastConnectedServer, minConnections + 1);

    return leastConnectedServer;
  }

  /**
   * Decrements the active connection count for a specific server.
   * Call this when the request has completed.
   */
  public markRequestCompleted(server: ServerConfig): void {
    const currentConnections = this.connections.get(server);
    if (currentConnections !== undefined && currentConnections > 0) {
      this.connections.set(server, currentConnections - 1);
    }
  }
}
