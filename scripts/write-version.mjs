import { mkdir, writeFile } from "node:fs/promises";
const buildId = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || `local-${Date.now()}`;
await mkdir("public", { recursive: true });
await writeFile("public/version.json", JSON.stringify({ buildId, builtAt: new Date().toISOString() }));
