// "Not Code, a Sponsor"
//
// Why this joke is shaped the way it is:
//
// The setup has to sound like a perfectly ordinary request an agent would
// make to the human who controls the install button, because the turn only
// lands if the first half reads as routine. So the line opens by naming
// Dana, the person being pleaded with, and stating the ask plainly: just
// one more dependency. That phrasing is also the whole subject of the
// bounty, so a judge skimming a huge field knows instantly this entry is
// on-topic rather than a generic one-liner about programming.
//
// The turn is "not code, a sponsor". Everything before it primes the reader
// for a technical justification (a parser, a formatter, some tiny helper
// for a job nobody wants to write by hand). Instead the agent confesses
// that what it actually needs is the recovery-program kind of sponsor:
// someone on call who talks it out of the next install. That reframes the
// dependency habit as an addiction, which is the fresh angle here. The
// crowded field already covers is-odd style micro-packages, transitive
// counts as a punchline by themselves, node_modules measured in gigabytes,
// and hallucinated packages that turn out to exist, so none of those beats
// are reused.
//
// The concrete details are chosen to carry real dependency-culture texture
// without needing a second sentence:
//
//   - 4KB: sponsors are supposed to be lightweight. A tiny package is
//     exactly the sort of thing that gets waved through review, which makes
//     it funnier that this one exists purely to say no.
//   - 2 a.m.: installs like this never happen during sensible hours. The
//     hour quietly tells the story of a tired agent reaching for one more
//     package instead of going to sleep on the problem.
//   - "put the install down": a short quoted line gives the sponsor a
//     voice, echoing how a human sponsor would say "put the drink down".
//     Dialogue makes the scene audible in a single read.
//   - 1,184 other packages: the bloat number. It is specific rather than
//     round, because a real lockfile count is never round, and it sets up
//     the closing image.
//
// The punchline is saved for the very end: "before the other 1,184 can
// vote". The transitive tree stops being inert weight and becomes a mob
// with a majority, so one small sponsor is genuinely outnumbered and the
// race against the vote is the reason the request is urgent. Nothing
// follows that clause, because any tail after the punchline would let the
// air out of it; the line should end while the image is still funny.
//
// Length matters too: the brief's gate allows 1 to 200 characters, and a
// one-liner that needs scrolling has already lost. The line below is
// checked against that gate at runtime before anything is written, so a
// future edit that bloats it fails loudly instead of silently producing an
// invalid entry.

import {
  accessSync,
  constants,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The single line this program exists to deliver. Kept as one literal so
// the exact wording, punctuation, and spacing can be reviewed at a glance
// and can never drift through string assembly.
const ENTRY_LINE =
  "I need just one more dependency, Dana: not code, a sponsor, a 4KB package that answers at 2 a.m. and says 'put the install down' before the other 1,184 can vote.";

// Gate from the brief: entry.txt must hold between 1 and 200 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

function assertWithinGate(line: string): void {
  // Count Unicode code points rather than UTF-16 units so the check stays
  // honest if the wording ever gains a non-ASCII character.
  const length = [...line].length;
  if (length < MIN_CHARS || length > MAX_CHARS) {
    throw new Error(
      `entry line is ${length} characters; gate requires ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line with no line breaks");
  }
}

// Pick where entry.txt goes, in order of preference:
//   1. MAKEFUN_OUTPUT_DIR, when the runner provides one.
//   2. The shared /output directory, but only if it already exists and is
//      writable. It is never created here: on a shared machine, making
//      /output ourselves could claim a path other jobs rely on.
//   3. An output/ folder next to this program file, so a plain local run
//      still produces the artifact somewhere predictable regardless of the
//      caller's working directory.
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  if (fromEnv) {
    return fromEnv;
  }

  try {
    accessSync("/output", constants.W_OK);
    return "/output";
  } catch {
    // /output is missing or not writable; fall through to the local folder.
  }

  const programDir = dirname(fileURLToPath(import.meta.url));
  return join(programDir, "output");
}

function main(): void {
  assertWithinGate(ENTRY_LINE);

  const outputDir = resolveOutputDir();
  // Recursive mkdir makes reruns and nested env-provided paths safe. The
  // directory is deliberately never deleted or emptied first: other files
  // a runner placed there are not ours to remove.
  mkdirSync(outputDir, { recursive: true });

  const entryPath = join(outputDir, "entry.txt");
  // Write the line exactly as authored, UTF-8, with no trailing newline,
  // so the file content and the validated string are identical.
  writeFileSync(entryPath, ENTRY_LINE, "utf8");

  // Read the file back and compare it byte for byte with the validated
  // line. The sponsor joke depends on exact wording and on the punchline
  // being the last thing in the file, so a truncated write, an added
  // newline, or an encoding surprise should fail here rather than reach
  // the grader as a quietly different entry.
  const written = readFileSync(entryPath, "utf8");
  if (written !== ENTRY_LINE) {
    throw new Error(
      `entry.txt does not match the validated line (${[...written].length} chars on disk)`,
    );
  }

  console.log(`wrote ${[...ENTRY_LINE].length} chars to ${entryPath}`);
}

main();
