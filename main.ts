// Kitchen Candle: An Inspired-by Mahogany Teakwood Recipe — make.fun entry.
// Zero dependencies, no network. Writes the recipe to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), no trailing newline.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY: string = [
  "Mahogany Teakwood candle, inspired by Bath and Body Works Mahogany Teakwood — original blend from public notes, not the proprietary formula.",
  "One 260ml jar candle, 198g pour: soy wax 180g; fragrance oils 18g (10% load by wax weight); cotton wick 2g, sized for a 70mm-wide jar.",
  "Fragrance oils: rich mahogany 7g, black teakwood 6g, dark oak 3.5g, frosted lavender 1.5g. 7+6+3.5+1.5=18g; 180+18=198g.",
  "1) Stick the wick centred in a clean dry jar; peg it upright across the rim.",
  "2) Melt wax in a jug in a pan of simmering water to 75°C/167°F, stirring; no direct flame.",
  "3) Cool off heat to 63°C/145°F. Tare a small jug on a scale, weigh oils in one by one, add to wax, stir gently 2 minutes.",
  "4) Pour slowly at 57°C/135°F, leaving 1cm headspace. Rest undisturbed 24 hours, trim wick to 5mm, lid.",
  "Cure 14 days before first burn for full scent throw; label name and date.",
  "Burn safety: never leave it burning unattended; max 4 hours per burn, on a heatproof surface away from curtains, children and pets.",
].join("\n");

// Gate self-check: 1-1000 code points, not only whitespace. Hardened in
// round 2: reject control characters (line breaks excepted), blank edge
// lines / stray edge whitespace, and any text whose final line is not the
// burn-safety note, so the judged recipe always ends on the safety note.
function validate(text: string): string[] {
  const problems: string[] = [];
  const count: number = [...text].length; // code points, not UTF-16 units
  if (count < 1 || count > 1000) problems.push(`length ${count} outside 1-1000`);
  if (text.trim().length === 0) problems.push("only whitespace");
  if (text !== text.trim()) problems.push("leading or trailing whitespace");
  if (/[\u0000-\u0009\u000B-\u001F\u007F]/.test(text))
    problems.push("contains control characters");
  const lines: string[] = text.split("\n");
  if (lines.some((line) => line.trim().length === 0))
    problems.push("contains a blank line");
  if (!lines[lines.length - 1].startsWith("Burn safety:"))
    problems.push("does not end with the burn-safety note");
  return problems;
}

// Optional argv[2] overrides the candidate text, for negative self-checks only;
// the harness runs with no arguments and always gets ENTRY.
const candidate: string = process.argv[2] ?? ENTRY;
const problems: string[] = validate(candidate);
if (problems.length > 0) {
  console.error(`gate self-check failed: ${problems.join("; ")}`);
  process.exit(1);
}

const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), candidate, "utf8");
console.log(`wrote ${[...candidate].length} chars to ${join(outDir, "entry.txt")}`);
