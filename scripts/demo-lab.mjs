#!/usr/bin/env node
/**
 * Demo lab — runs the action against mocked GitHub API responses.
 * No real GitHub App credentials required.
 */

import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createMockAgent } from "../tests/mock-agent.js";
import { parseOutputFile } from "./lib/parse-github-output.mjs";

const labDir = mkdtempSync(join(tmpdir(), "github-app-token-demo-"));
process.env.GITHUB_OUTPUT = join(labDir, "output");
process.env.GITHUB_STATE = join(labDir, "state");
writeFileSync(process.env.GITHUB_OUTPUT, "");
writeFileSync(process.env.GITHUB_STATE, "");

process.env.GITHUB_REPOSITORY_OWNER = "actions";
process.env.GITHUB_REPOSITORY = "actions/create-github-app-token";
process.env["INPUT_CLIENT-ID"] = "Iv1.0123456789abcdef";
process.env["INPUT_PRIVATE-KEY"] = `-----BEGIN RSA PRIVATE KEY-----
MIIEowIBAAKCAQEA280nfuUM9w00Ib9E2rvZJ6Qu3Ua3IqR34ZlK53vn/Iobn2EL
Z9puc5Q/nFBU15NKwHyQNb+OG2hTCkjd1Xi9XPzEOH1r42YQmTGq8YCkUSkk6KZA
5dnhLwN9pFquT9fQgrf4r1D5GJj3rqvj8JDr1sBmunArqY5u4gziSrIohcjLIZV0
cIMz/RUIMe/EAsNeiwzEteHAtf/WpMs+OfF94SIUrDlkPr0H0H3DER8l1HZAvE0e
eD3ZJ6njrF6UHQWDVrekSTB0clpVTTU9TMpe+gs2nnFww9G8As+WsW8xHVjVipJy
AwqBhiR+s7wlcbh2i0NQqt8GL9/jIFTmleiwsQIDAQABAoIBAHNyP8pgl/yyzKzk
/0871wUBMTQ7zji91dGCaFtJM0HrcDK4D/uOOPEv7nE1qDpKPLr5Me1pHUS7+NGw
EAPtlNhgUtew2JfppdIwyi5qeOPADoi7ud6AH8xHsxg+IMwC+JuP8WhzyUHoJj9y
PRi/pX94Mvy9qdE25HqKddjx1mLdaHhxqPkr16/em23uYZqm1lORsCPD3vTlthj7
WiEbBSqmpYvjj8iFP4yFk2N+LvuWgSilRzq1Af3qE7PUp4xhjmcOPs78Sag1T7nl
ww/pgqCegISABHik7j++/5T+UlI5cLsyp/XENU9zAd4kCIczwNKpun2bn+djJdft
ravyX4ECgYEA+k2mHfi1zwKF3wT+cJbf30+uXrJczK2yZ33//4RKnhBaq7nSbQAI
nhWz2JESBK0TEo0+L7yYYq3HnT9vcES5R1NxzruH9wXgxssSx3JUj6w1raXYPh3B
+1XpYQsa6/bo2LmBELEx47F8FQbNgD5dmTJ4jBrf6MV4rRh9h6Bs7UkCgYEA4M3K
eAw52c2MNMIxH/LxdOQtEBq5GMu3AQC8I64DSSRrAoiypfEgyTV6S4gWJ5TKgYfD
zclnOVJF+tITe3neO9wHoZp8iCjCnoijcT6p2cJ4IaW68LEHPOokWBk0EpLjF4p2
7sFi9+lUpXYXfCN7aMJ77QpGzB7dNsBf0KUxMCkCgYEAjw/mjGbk82bLwUaHby6s
0mQmk7V6WPpGZ+Sadx7TzzglutVAslA8nK5m1rdEBywtJINaMcqnhm8xEm15cj+1
blEBUVnaQpQ3fyf+mcR9FIknPRL3X7l+b/sQowjH4GqFd6m/XR0KGMwO0a3Lsyry
MGeqgtmxdMe5S6YdyXEmERECgYAgQsgklDSVIh9Vzux31kh6auhgoEUh3tJDbZSS
Vj2YeIZ21aE1mTYISglj34K2aW7qSc56sMWEf18VkKJFHQccdgYOVfo7HAZZ8+fo
r4J2gqb0xTDfq7gLMNrIXc2QQM4gKbnJp60JQM3p9NmH8huavBZGvSvNzTwXyGG3
so0tiQKBgGQXZaxaXhYUcxYHuCkQ3V4Vsj3ezlM92xXlP32SGFm3KgFhYy9kATxw
Cax1ytZzvlrKLQyQFVK1COs2rHt7W4cJ7op7C8zXfsigXCiejnS664oAuX8sQZID
x3WQZRiXlWejSMUAHuMwXrhGlltF3lw83+xAjnqsVp75kGS6OH61
-----END RSA PRIVATE KEY-----`;
process.env["INPUT_GITHUB-API-URL"] = "https://api.github.com";
process.env["INPUT_SKIP-TOKEN-REVOKE"] = "false";

console.log("=== GitHub App Token Lab (Demo Mode) ===\n");
console.log("This demo uses mocked API responses — no real credentials needed.\n");
console.log(`Repository: ${process.env.GITHUB_REPOSITORY}`);
console.log(`Client ID:    ${process.env["INPUT_CLIENT-ID"]}`);
console.log("\nStep 1: Mock GitHub API endpoints...");

const mockAgent = createMockAgent({ enableCallHistory: true });
const mockPool = mockAgent.get("https://api.github.com");
const mockInstallationId = "123456";
const mockAppSlug = "github-actions";
const mockToken = "ghs_demo_token_not_real";

mockPool
  .intercept({
    path: "/repos/actions/create-github-app-token/installation",
    method: "GET",
    headers: {
      accept: "application/vnd.github.v3+json",
      "user-agent": "actions/create-github-app-token",
    },
  })
  .reply(200, { id: mockInstallationId, app_slug: mockAppSlug }, {
    headers: { "content-type": "application/json" },
  });

mockPool
  .intercept({
    path: `/app/installations/${mockInstallationId}/access_tokens`,
    method: "POST",
    headers: {
      accept: "application/vnd.github.v3+json",
      "user-agent": "actions/create-github-app-token",
    },
  })
  .reply(201, { token: mockToken, expires_at: "2016-07-11T22:14:10Z" }, {
    headers: { "content-type": "application/json" },
  });

console.log("  GET  /repos/actions/create-github-app-token/installation");
console.log("  POST /app/installations/123456/access_tokens");
console.log("\nStep 2: Run create-github-app-token action...");

const { default: runMain } = await import("../main.js");
await runMain;

const outputs = parseOutputFile(process.env.GITHUB_OUTPUT);
console.log("\nStep 3: Action outputs");
console.log(`  installation-id: ${outputs["installation-id"] ?? "(missing)"}`);
console.log(`  app-slug:        ${outputs["app-slug"] ?? "(missing)"}`);
console.log(`  token:           ${outputs.token ? "(created and masked)" : "(missing)"}`);

console.log("\nStep 4: API calls made");
for (const call of mockAgent.getCallHistory().calls()) {
  console.log(`  ${call.method} ${call.path}`);
  if (call.body) console.log(`    body: ${call.body}`);
}

if (!outputs.token) {
  process.exit(1);
}

console.log("\nDemo lab completed successfully.");
console.log("\nTo run against real GitHub:");
console.log("  npm run configure-lab");
console.log("  npm run lab");