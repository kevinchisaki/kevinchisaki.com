import { Redis } from "@upstash/redis";
import type { CodeRecord } from "./codes.ts";

/*
 * Redis storage for access codes and the view log. Shared by the app and the
 * admin scripts, so it takes a Redis client instead of reading Next.js state.
 *
 * Keys:
 *   access:hash:<sha256>          → code id (the only way in from a plain code)
 *   access:code:<id>              → CodeRecord (JSON)
 *   access:codes                  → set of every code id
 *   access:seen:<id>:<slug>:<day> → dedupe marker, expires after 2 days
 *   access:views:<id>             → sorted set of views for one code
 *   access:views                  → sorted set of all views, newest last
 */

export type View = {
  codeId: string;
  company: string;
  slug: string;
  /** ISO timestamp of the first view that day. */
  at: string;
};

const DEDUPE_TTL_SECONDS = 2 * 24 * 60 * 60;

/**
 * Redis from the Upstash Marketplace integration's env vars. Accepts the
 * UPSTASH_REDIS_REST_* names and the KV_REST_API_* names the Vercel
 * integration can create. Returns null when neither is set.
 */
export function redisFromEnv(env: NodeJS.ProcessEnv = process.env): Redis | null {
  const url = env.UPSTASH_REDIS_REST_URL ?? env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN ?? env.KV_REST_API_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
}

export function createCodeStore(redis: Redis) {
  return {
    async getById(id: string): Promise<CodeRecord | null> {
      return redis.get<CodeRecord>(`access:code:${id}`);
    },

    async getByHash(hash: string): Promise<CodeRecord | null> {
      const id = await redis.get<string>(`access:hash:${hash}`);
      return id ? this.getById(id) : null;
    },

    async create(record: CodeRecord, hash: string): Promise<void> {
      await redis
        .multi()
        .set(`access:code:${record.id}`, record)
        .set(`access:hash:${hash}`, record.id)
        .sadd("access:codes", record.id)
        .exec();
    },

    async revoke(id: string): Promise<CodeRecord | null> {
      const record = await this.getById(id);
      if (!record) return null;
      const revoked = { ...record, revoked: true };
      await redis.set(`access:code:${id}`, revoked);
      return revoked;
    },

    async list(): Promise<CodeRecord[]> {
      const ids = await redis.smembers("access:codes");
      if (ids.length === 0) return [];
      const records = await redis.mget<(CodeRecord | null)[]>(
        ...ids.map((id) => `access:code:${id}`),
      );
      return records.filter((r): r is CodeRecord => r !== null);
    },

    /** Records one view per code, project and UTC day. */
    async recordView(record: CodeRecord, slug: string, now = new Date()): Promise<void> {
      const day = now.toISOString().slice(0, 10);
      const first = await redis.set(`access:seen:${record.id}:${slug}:${day}`, 1, {
        nx: true,
        ex: DEDUPE_TTL_SECONDS,
      });
      if (!first) return;

      const view: View = {
        codeId: record.id,
        company: record.company,
        slug,
        at: now.toISOString(),
      };
      const score = now.getTime();
      await redis
        .multi()
        .zadd(`access:views:${record.id}`, { score, member: `${slug}:${day}` })
        .zadd("access:views", { score, member: JSON.stringify(view) })
        .exec();
    },

    async viewCount(id: string): Promise<number> {
      return redis.zcard(`access:views:${id}`);
    },

    /** Most recent views first. */
    async recentViews(limit = 50): Promise<View[]> {
      const members = await redis.zrange<(string | View)[]>("access:views", 0, limit - 1, {
        rev: true,
      });
      // The client may already have parsed the JSON members.
      return members.map((m) => (typeof m === "string" ? (JSON.parse(m) as View) : m));
    },
  };
}

export type CodeStore = ReturnType<typeof createCodeStore>;
