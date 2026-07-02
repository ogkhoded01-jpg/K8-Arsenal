import { readFileSync } from "node:fs";

export function parseOutputFile(path) {
  const content = readFileSync(path, "utf8");
  const values = {};
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const heredocMatch = line.match(/^([^<]+)<<([^\r\n]+)$/);
    if (heredocMatch) {
      const [, key, delimiter] = heredocMatch;
      i++;
      const valueLines = [];
      while (i < lines.length && lines[i] !== delimiter) {
        valueLines.push(lines[i]);
        i++;
      }
      values[key] = valueLines.join("\n");
      continue;
    }

    const index = line.indexOf("=");
    if (index !== -1) {
      values[line.slice(0, index)] = line.slice(index + 1);
    }
  }

  return values;
}