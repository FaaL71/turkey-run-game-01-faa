// Turkey Run — Thanksgiving Escape: the hand-in program.
//
// Run it from the repository root with Node 22:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// It gathers game/ and screenshots/ into the output directory and
// writes dossier.json there, using make.fun's own dossier builder.
// With no MAKEFUN_OUTPUT_DIR set it writes to /output, the grader's
// directory. Only the Node standard library is used, plus the kit's
// vendored dossier builder.

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// The repository root is the directory this file lives in.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Where the entry goes: the environment's override, else /output.
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

// The gate's own caps, so this program fails exactly where the
// scorer would: text, screenshots, file counts and sizes.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function copyTree(name) {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  if (!existsSync(from)) fail(`missing ${name}/ in the repository`);
  cpSync(from, to, { recursive: true, dereference: false });
}

// Make the output directory, then clear only what this program owns
// inside it: a previous run's game/, screenshots/ and dossier.json.
// The directory itself is never removed — the grader owns it.
mkdirSync(outDir, { recursive: true });
for (const owned of ["game", "screenshots", "dossier.json"]) {
  const target = join(outDir, owned);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}

copyTree("game");
copyTree("screenshots");

const dossier = buildDossier(outDir, DOSSIER_CAPS);
writeFileSync(join(outDir, "dossier.json"), dossier);

// Self-check: build the dossier a second time from what was just
// written and refuse to finish if the two disagree, so a bad run
// never passes as a good one.
const dossierAgain = buildDossier(outDir, DOSSIER_CAPS);
const written = readFileSync(join(outDir, "dossier.json"));
if (!written.equals(dossierAgain)) {
  fail("dossier.json does not match a fresh buildDossier run");
}

console.log(`main.ts: wrote ${outDir} (dossier.json ${dossier.length} bytes)`);
