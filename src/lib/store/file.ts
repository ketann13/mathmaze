import { createHash } from "node:crypto";
import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { validateScene, type Scene } from "@/engine/spec";
import type { GenerationLogEntry, SceneSource, SceneStore, StoredScene } from "./types";

/**
 * Scenes as JSON files in .data/scenes/, generations appended to .data/generation-log.jsonl.
 * If the filesystem isn't writable (serverless), it says so once and keeps everything in
 * memory instead. Fine for local use and a demo; not for public launch.
 */
export class FileSceneStore implements SceneStore {
  private memory: Map<string, StoredScene> | null = null;
  private readonly scenesDir: string;
  private readonly logFile: string;

  constructor(root = path.join(process.cwd(), ".data")) {
    this.scenesDir = path.join(root, "scenes");
    this.logFile = path.join(root, "generation-log.jsonl");
  }

  private file(normalizedQ: string) {
    const name = createHash("sha256").update(normalizedQ).digest("hex").slice(0, 40);
    return path.join(this.scenesDir, `${name}.json`);
  }

  private toMemory(err: unknown) {
    if (this.memory) return;
    console.warn(
      `[store] can't write ${this.scenesDir} (${(err as Error).message}); keeping scenes in memory for this process`,
    );
    this.memory = new Map();
  }

  private async read(normalizedQ: string): Promise<StoredScene | null> {
    if (this.memory) return this.memory.get(normalizedQ) ?? null;
    try {
      return JSON.parse(await readFile(this.file(normalizedQ), "utf8")) as StoredScene;
    } catch {
      return null;
    }
  }

  private async write(entry: StoredScene): Promise<void> {
    if (!this.memory) {
      try {
        await mkdir(this.scenesDir, { recursive: true });
        const target = this.file(entry.normalizedQ);
        const tmp = `${target}.${process.pid}.tmp`;
        await writeFile(tmp, JSON.stringify(entry, null, 2));
        await rename(tmp, target);
        return;
      } catch (err) {
        this.toMemory(err);
      }
    }
    this.memory!.set(entry.normalizedQ, entry);
  }

  async get(normalizedQ: string): Promise<StoredScene | null> {
    const entry = await this.read(normalizedQ);
    if (!entry || entry.normalizedQ !== normalizedQ) return null;
    // A block may have changed since this was stored: only serve what still validates.
    const checked = validateScene(entry.spec);
    return checked.ok ? { ...entry, spec: checked.scene } : null;
  }

  async put(normalizedQ: string, question: string, spec: Scene, source: SceneSource): Promise<void> {
    await this.write({ normalizedQ, question, spec, source, hits: 0, createdAt: new Date().toISOString() });
  }

  async incrementHits(normalizedQ: string): Promise<void> {
    const entry = await this.read(normalizedQ);
    if (entry) await this.write({ ...entry, hits: entry.hits + 1 });
  }

  async logGeneration(entry: GenerationLogEntry): Promise<void> {
    if (this.memory) return;
    try {
      await mkdir(path.dirname(this.logFile), { recursive: true });
      await appendFile(this.logFile, `${JSON.stringify(entry)}\n`);
    } catch (err) {
      this.toMemory(err);
    }
  }
}
