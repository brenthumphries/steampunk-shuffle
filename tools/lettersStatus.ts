// Prints how many shipped letters are still placeholders (tools/ship.sh, runbook §9).
import { LETTERS } from "../src/letters/letters.ts";
import { placeholderCount } from "../src/letters/lettersLogic.ts";

console.log(`${placeholderCount(LETTERS)} of ${LETTERS.length}`);
