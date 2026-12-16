// The 3 A.M. Outage Status Page: one calm line.
// The whole entry is the sentence below; this program just guards it
// against the gate's rules and writes it where the grader looks.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const STATUS_LINE =
  "It's 3 a.m., production's down, and panic didn't get paged — we did; we're fixing it, update in 15, go back to sleep.";

// Gate self-check: 1–140 characters, not only whitespace, exactly one line.
// Count code points via [...line].length, not .length: .length counts UTF-16
// code units, so an astral character (most emoji) would count as 2 and could
// wrongly reject a line that is within the cap — or, read the other way,
// misreport its true length. Also reject leading/trailing whitespace, which
// would waste cap characters and look sloppy on a status page.
const charCount = [...STATUS_LINE].length;
const problems: string[] = [];
if (STATUS_LINE.trim().length === 0) problems.push("line is blank");
if (charCount < 1 || charCount > 140)
  problems.push(`line is ${charCount} characters, outside the 1–140 gate`);
if (STATUS_LINE !== STATUS_LINE.trim())
  problems.push("line has leading or trailing whitespace");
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
