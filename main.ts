// The One Reply That Ends Any Group-Chat Argument (make.fun, program/v1)
//
// Writes the single judged message to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt). Node standard library only, no network,
// no clock, no randomness: every run writes byte-identical output.
//
// Gate (sealed scorer): entry.txt is UTF-8 text of 1 to 280 characters,
// not only white space; the brief asks for one message of 25 words or
// fewer that ends a heated group chat cold. Judge criteria in order:
// reads as a single message capable of ending the argument, funnier,
// relatable, original, punchy within 25 words with zero filler. The
// line below ends the thread by raising the stakes outside it: the
// next reply buys a full explanation to Mom at Sunday lunch, so
// silence becomes everyone's cheapest move. This program re-checks
// the gate on its own output.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const LINE =
  'Screenshot saved: whoever replies next explains this entire thread to Mom at Sunday lunch.';

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, LINE + '\n', 'utf8');

// Self-gate: read back exactly what was written and enforce the rules.
const written = readFileSync(outPath, 'utf8');
const text = written.replace(/\n$/, '');
const chars = [...text].length;
const words = text.split(/\s+/).filter(Boolean).length;
if (chars < 1 || chars > 280) {
  console.error(`gate fail: entry.txt is ${chars} characters, must be 1..280`);
  process.exit(1);
}
if (words > 25) {
  console.error(`gate fail: message is ${words} words, must be 25 or fewer`);
  process.exit(1);
}
if (text.includes('\n') || text.trim().length === 0) {
  console.error('gate fail: entry must be one non-empty line');
  process.exit(1);
}
if (/[\u0000-\u001f\u007f]/.test(text)) {
  console.error('gate fail: entry contains control characters');
  process.exit(1);
}
// One sentence, and it must carry the thread-ending mechanism itself:
// the saved screenshot, the next reply, and Mom at Sunday lunch.
if (!text.endsWith('.') || /[.!?]\s/.test(text)) {
  console.error('gate fail: entry must be a single sentence');
  process.exit(1);
}
if (!/^Screenshot saved: whoever replies next /.test(text)) {
  console.error('gate fail: line must open with the screenshot warning');
  process.exit(1);
}
if (!/Mom at Sunday lunch\.$/.test(text)) {
  console.error('gate fail: line must land on Mom at Sunday lunch');
  process.exit(1);
}
if (text.includes('  ') || text !== text.trim()) {
  console.error('gate fail: entry must not carry double or edge whitespace');
  process.exit(1);
}
console.log(`entry.txt written: ${chars}/280 characters, ${words}/25 words`);
console.log(text);
