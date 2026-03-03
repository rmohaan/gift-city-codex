import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { MockDatabase } from "@/lib/types";
import { retry } from "@/lib/retry";

const DB_PATH = path.join(process.cwd(), "data", "mock-db.json");

class MockDatabaseClient {
  private connected = false;

  async connect(): Promise<void> {
    if (!this.connected) {
      await retry(() => readFile(DB_PATH, "utf-8"), {
        attempts: 4,
        baseDelayMs: 120,
        maxDelayMs: 1600,
      });
      this.connected = true;
    }
  }

  async disconnect(): Promise<void> {
    this.connected = false;
  }

  async getData(): Promise<MockDatabase> {
    await this.connect();
    const raw = await retry(() => readFile(DB_PATH, "utf-8"), {
      attempts: 4,
      baseDelayMs: 120,
      maxDelayMs: 1600,
    });
    return JSON.parse(raw) as MockDatabase;
  }

  async saveData(data: MockDatabase): Promise<void> {
    await this.connect();
    await retry(() => writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8"), {
      attempts: 4,
      baseDelayMs: 120,
      maxDelayMs: 1600,
    });
  }
}

const databaseClient = new MockDatabaseClient();

export async function withDatabase<T>(work: (db: MockDatabaseClient) => Promise<T>): Promise<T> {
  try {
    return await work(databaseClient);
  } finally {
    await databaseClient.disconnect();
  }
}
