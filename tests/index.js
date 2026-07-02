import { readdirSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { snapshot, test } from "node:test";

const execFileAsync = promisify(execFile);

// Serialize strings as-is so multiline output is human-readable in snapshots
snapshot.setDefaultSnapshotSerializers([
  (value) => (typeof value === "string" ? value : undefined),
]);

function normalizeOutput(text) {
  return text.replaceAll(/\r\n/g, "\n");
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeStderr(stderr) {
  const cwd = process.cwd();
  const cwdUrl = cwd.replace(/\\/g, "/");
  const cwdFileUrl = new RegExp(`file:///${escapeRegExp(cwdUrl)}`, "gi");

  return normalizeOutput(stderr)
    .replaceAll(/\u001B\[[0-9;]*m/g, "")
    .replaceAll(cwdFileUrl, "file://<cwd>")
    .replaceAll(cwd, "<cwd>")
    .replaceAll(
      /at async node:internal\/modules\/esm\/loader:\d+:\d+/g,
      "at async onImport.tracePromise.__proto__ (node:internal/modules/esm/loader:<line>:<column>)",
    )
    .replaceAll(/:\d+:\d+/g, ":<line>:<column>");
}

// Get all files in tests directory
const files = readdirSync("tests");

// Files to ignore
const ignore = [
  "index.js",
  "index.js.snapshot",
  "main.js",
  "mock-agent.js",
  "README.md",
];

const testFiles = files.filter((file) => !ignore.includes(file)).sort();

// Throw an error if there is a file that does not end with test.js in the tests directory
for (const file of testFiles) {
  if (!file.endsWith(".test.js")) {
    throw new Error(`File ${file} does not end with .test.js`);
  }
  test(file, async (t) => {
    // Override Actions environment variables that change `core`’s behavior
    const {
      GITHUB_OUTPUT,
      GITHUB_STATE,
      HTTP_PROXY,
      HTTPS_PROXY,
      http_proxy,
      https_proxy,
      NO_PROXY,
      no_proxy,
      NODE_OPTIONS,
      NODE_USE_ENV_PROXY,
      ...env
    } = process.env;
    let stderr, stdout;
    try {
      ({ stderr, stdout } = await execFileAsync("node", [`tests/${file}`], {
        env,
      }));
    } catch (error) {
      if (!(error instanceof Error) || !("stderr" in error) || !("stdout" in error)) {
        throw error;
      }

      ({ stderr, stdout } = error);
    }
    const trimmedStderr = normalizeStderr(stderr).replace(/\n$/, "");
    const trimmedStdout = normalizeOutput(stdout).replace(/\n$/, "");
    await t.test("stderr", (t) => {
      if (trimmedStderr) t.assert.snapshot(trimmedStderr);
      else t.assert.strictEqual(trimmedStderr, "");
    });
    await t.test("stdout", (t) => {
      if (trimmedStdout) t.assert.snapshot(trimmedStdout);
      else t.assert.strictEqual(trimmedStdout, "");
    });
  });
}
