import type { ServerConfig } from "../types";

export class RoundRobin {
  private servers: ServerConfig[];
  private currentIndex: number = 0;

  constructor(servers: ServerConfig[]) {
    if (!servers || servers.length === 0) {
      throw new Error("No servers provided to RoundRobin strategy");
    }
    this.servers = servers;
  }

  /**
   * Returns the next server in the round-robin sequence.
   */
  public getNext(): ServerConfig {
    const server = this.servers[this.currentIndex]!;
    // Increment index and wrap around if necessary
    this.currentIndex = (this.currentIndex + 1) % this.servers.length;
    return server;
  }
}
