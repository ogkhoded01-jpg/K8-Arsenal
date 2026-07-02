#!/usr/bin/env node
/**
 * Local lab runner for create-github-app-token.
 *
 * Required environment variables:
 *   APP_CLIENT_ID   - GitHub App Client ID
 *   APP_PRIVATE_KEY - GitHub App private key (PEM; use \n for newlines in one line)
 *
 * Optional:
 *   GITHUB_REPOSITORY        - defaults to actions/create-github-app-token
 *   GITHUB_REPOSITORY_OWNER  - defaults to actions
 *   GITHUB_OUTPUT            - temp file for action outputs (auto-created)
 *   GITHUB_STATE             - temp file for action state (auto-created)
 *   INPUT_OWNER              - installation owner override
 *   INPUT_REPOSITORIES       - comma/newline-separated repo list
 */

import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function loadLabEnv() {
  const envPath = join(process.cwd(), "lab.env");
  if (!existsSync(envPath)) return;

  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const index = trimmed.indexOf("=");
    if (index === -1) continue;

    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadLabEnv();

if (!process.env.APP_PRIVATE_KEY && process.env.APP_PRIVATE_KEY_PATH) {
  process.env.APP_PRIVATE_KEY = readFileSync(process.env.APP_PRIVATE_KEY_PATH, "utf8");
}

const required = ["APP_CLIENT_ID", "APP_PRIVATE_KEY"];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(", ")}`);
  console.error("");
  console.error("Option A - create lab.env from the template:");
  console.error("  copy lab.env.example lab.env");
  console.error("  notepad lab.env");
  console.error("  npm run lab");
  console.error("");
  console.error("Option B - set environment variables (PowerShell):");
  console.error('  $env:APP_CLIENT_ID = "Iv1.xxxxx"');
  console.error('  $env:APP_PRIVATE_KEY = Get-Content -Raw .\\app-private-key.pem');
  console.error('  $env:GITHUB_REPOSITORY = "your-org/your-repo"');
  console.error('  $env:GITHUB_REPOSITORY_OWNER = "your-org"');
  console.error("  npm run lab");
  process.exit(1);
}

const labDir = mkdtempSync(join(tmpdir(), "github-app-token-lab-"));
process.env.GITHUB_OUTPUT ??= join(labDir, "output");
process.env.GITHUB_STATE ??= join(labDir, "state");
writeFileSync(process.env.GITHUB_OUTPUT, "");
writeFileSync(process.env.GITHUB_STATE, "");

process.env.INPUT_CLIENT_ID ??= process.env.APP_CLIENT_ID;
process.env.INPUT_PRIVATE_KEY ??= process.env.APP_PRIVATE_KEY.replace(/\\n/g, "\n");
process.env.GITHUB_REPOSITORY ??= "actions/create-github-app-token";
process.env.GITHUB_REPOSITORY_OWNER ??=
  process.env.GITHUB_REPOSITORY.split("/")[0] ?? "actions";

console.log(`Repository: ${process.env.GITHUB_REPOSITORY}`);
console.log(`Owner: ${process.env.INPUT_OWNER || process.env.GITHUB_REPOSITORY_OWNER}`);
if (process.env.INPUT_REPOSITORIES) {
  console.log(`Repositories: ${process.env.INPUT_REPOSITORIES}`);
}
console.log("Creating installation access token...\n");

const { default: runMain } = await import("../main.js");
await runMain;

function parseOutputFile(path) {
  const values = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const index = line.indexOf("=");
    if (index === -1) continue;
    values[line.slice(0, index)] = line.slice(index + 1);
  }
  return values;
}

const outputs = parseOutputFile(process.env.GITHUB_OUTPUT);
if (outputs["installation-id"]) {
  console.log(`installation-id=${outputs["installation-id"]}`);
}
if (outputs["app-slug"]) {
  console.log(`app-slug=${outputs["app-slug"]}`);
}

console.log("\nToken created successfully (value is masked in logs).");

if (outputs.token) {
  console.log("\nVerifying token against GitHub API...");
  const response = await fetch("https://api.github.com/installation/repositories", {
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${outputs.token}`,
      "user-agent": "create-github-app-token-lab",
      "x-github-api-version": "2022-11-28",
    },
  });

  if (!response.ok) {
    console.error(`API verification failed: ${response.status} ${response.statusText}`);
    const body = await response.text();
    if (body) console.error(body);
    process.exit(1);
  }

  const data = await response.json();
  const repos = data.repositories?.map((repo) => repo.full_name) ?? [];
  console.log(`Accessible repositories (${repos.length}):`);
  for (const repo of repos) {
    console.log(`  - ${repo}`);
  }
  console.log("\nLab completed successfully.");
} else {
  console.error("No token found in outputs.");
  process.exit(1);
}