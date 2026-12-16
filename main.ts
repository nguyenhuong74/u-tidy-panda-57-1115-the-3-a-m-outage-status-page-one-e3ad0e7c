// The 3 A.M. Outage Status Page: one calm line.
// The whole entry is the sentence below; this program just guards it
// against the gate's rules and writes it where the grader looks.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const STATUS_LINE =
  "It's 3 a.m., production's down, and panic didn't get paged — we did; we're fixing it, update in 15, go back to sleep.";

// Gate self-check: 1–140 characters, not only whitespace, exactly one line.
const problems: string[] = [];
if (STATUS_LINE.trim().length === 0) problems.push("line is blank");
if (STATUS_LINE.length > 140)
  problems.push(`line is ${STATUS_LINE.length} characters, over the 140 cap`);
if (/[\r\n]/.test(STATUS_LINE)) problems.push("line contains a line break");
if (problems.length > 0) {
  throw new Error(`Refusing to write an invalid entry: ${problems.join("; ")}`);
}

const payload = STATUS_LINE + "\n";

// Prefer the grader's /output, then the working directory, then stdout.
const destinations = ["/output/entry.txt", "./entry.txt"];
let delivered = false;
for (const destination of destinations) {
  try {
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, payload, "utf8");
    delivered = true;
    break;
  } catch {
    // Not writable here; fall through to the next destination.
  }
}
if (delivered) {
  console.log(STATUS_LINE);
} else {
  process.stdout.write(payload);
}
