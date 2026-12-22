/*
 * Admin CLI for access codes. Run through the pnpm scripts:
 *
 *   pnpm code:create "Acme" --projects recovry,traverse --days 60
 *   pnpm code:create "Acme" --projects all --days 30
 *   pnpm code:list
 *   pnpm code:revoke <code or id>
 *   pnpm code:views [company]
 *
 * Reads Redis and SITE_URL from .env.local (vercel env pull .env.local).
 * Runs on Node's built-in TypeScript support (.mts = ES module), so imports
 * keep their .ts extensions.
 */
import { parseArgs } from "node:util";
import {
  generateCode,
  generateCodeId,
  hashCode,
  isActive,
  normalizeCode,
  type CodeRecord,
} from "../src/lib/access/codes.ts";
import { createCodeStore, redisFromEnv } from "../src/lib/access/store.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

function fail(message: string): never {
  console.error(`✗ ${message}`);
  process.exit(1);
}

const redis = redisFromEnv();
if (!redis) {
  fail(
    "Redis isn't configured. Run `vercel env pull .env.local` after connecting Upstash Redis (see .env.example).",
  );
}
const store = createCodeStore(redis);

const [command, ...rest] = process.argv.slice(2);

async function create(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      projects: { type: "string" },
      days: { type: "string", default: "60" },
    },
  });

  const company = positionals.join(" ").trim();
  if (!company) fail('Usage: pnpm code:create "Company" --projects a,b|all --days 60');
  if (!values.projects) fail("--projects is required (comma-separated slugs, or all).");

  const days = Number(values.days);
  if (!Number.isInteger(days) || days < 1) fail("--days must be a whole number of days.");

  const projects =
    values.projects === "all"
      ? ("all" as const)
      : values.projects.split(",").map((s) => s.trim()).filter(Boolean);
  if (projects !== "all" && projects.some((s) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s))) {
    fail("Project slugs are lowercase words separated by hyphens, e.g. recovry,traverse.");
  }

  const now = new Date();
  const code = generateCode(company);
  const record: CodeRecord = {
    id: generateCodeId(),
    company,
    projects,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + days * DAY_MS).toISOString(),
    revoked: false,
  };
  await store.create(record, hashCode(code));

  const next = projects !== "all" && projects.length === 1 ? `/work/${projects[0]}` : "/work";
  const base = process.env.SITE_URL?.replace(/\/$/, "") ?? "";
  const link = `${base}/unlock?key=${code.toLowerCase()}&next=${next}`;

  console.log(`✓ Code for ${company} (shown once; only its hash is stored)\n`);
  console.log(`  Code     ${code}`);
  console.log(`  Link     ${link}`);
  console.log(`  Unlocks  ${projects === "all" ? "all projects" : projects.join(", ")}`);
  console.log(`  Expires  ${record.expiresAt.slice(0, 10)} (${days} days)`);
  console.log(`  Id       ${record.id}`);
  if (!base) console.log("\n  Set SITE_URL in .env.local to print a full link.");
}

async function list() {
  const records = await store.list();
  if (records.length === 0) return console.log("No codes yet.");

  records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const rows = await Promise.all(
    records.map(async (r) => ({
      id: r.id,
      company: r.company,
      projects: r.projects === "all" ? "all" : r.projects.join(","),
      created: r.createdAt.slice(0, 10),
      expires: r.expiresAt.slice(0, 10),
      status: r.revoked ? "revoked" : isActive(r) ? "active" : "expired",
      views: await store.viewCount(r.id),
    })),
  );
  console.table(rows);
}

async function revoke(args: string[]) {
  const input = args[0];
  if (!input) fail("Usage: pnpm code:revoke <code or id>");

  const record = input.startsWith("c_")
    ? await store.getById(input)
    : await store.getByHash(hashCode(normalizeCode(input)));
  if (!record) fail("No code matches that.");

  await store.revoke(record.id);
  console.log(`✓ Revoked ${record.company}'s code (${record.id}). It stops working immediately.`);
}

async function views(args: string[]) {
  const company = args.join(" ").trim().toLowerCase();
  const all = await store.recentViews(200);
  const matching = company ? all.filter((v) => v.company.toLowerCase() === company) : all;
  if (matching.length === 0) return console.log("No views yet.");

  console.table(
    matching.slice(0, 50).map((v) => ({
      when: v.at.replace("T", " ").slice(0, 16),
      company: v.company,
      project: v.slug,
      code: v.codeId,
    })),
  );
}

const commands: Record<string, (args: string[]) => Promise<void>> = {
  create,
  list,
  revoke,
  views,
};

const run = command ? commands[command] : undefined;
if (!run) fail(`Unknown command. Use one of: ${Object.keys(commands).join(", ")}.`);
await run(rest);
