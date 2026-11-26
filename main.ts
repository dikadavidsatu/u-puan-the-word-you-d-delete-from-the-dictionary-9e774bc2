// The Word You'd Delete From the Dictionary — make.fun entry
// https://make.fun/bounty/u-puan-the-word-you-d-delete-from-the-dictionary-9e774bc2
//
// The whole entry is a single word: the one word this entry would strike
// from the dictionary. The program writes exactly that word to entry.txt
// and nothing else. A judge then compares entries two at a time on which
// word most deserves the deletion, so the pick has to argue for itself
// the moment it is read — no essay rides along with it.
//
// The word chosen here is "irregardless".
//
// The case, in the word itself: "irregardless" is a double negative
// wearing a trench coat. The prefix "ir-" means "not" and the suffix
// "-less" means "without", so the word cancels itself out twice and
// still lands on exactly the meaning "regardless" already had. It adds
// two syllables, one logical contradiction, and zero meaning. Every
// other candidate for deletion is merely ugly, dated, or overused;
// this one is broken by construction. A dictionary is a book of
// distinctions, and "irregardless" distinguishes nothing — it is
// "regardless" with extra steps and a small error built in. Delete it
// and the language loses nothing at all, which is precisely what makes
// it the perfect deletion: the only word whose removal is pure profit.
//
// It also beats the obvious picks on their own ground. "Moist" is only
// a sound people dislike; "synergy" is only jargon; a slang word will
// delete itself in five years without anyone's help. "Irregardless"
// has survived a century of correction, sits in real dictionaries with
// a sheepish usage note, and is still said with a straight face in
// meetings every day. It is the one entry in the book that is there by
// accident and stays by inertia.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// The entry itself
// ---------------------------------------------------------------------------

/** The single word this entry would delete from the dictionary. */
const WORD = "irregardless";

// Gate limits from the competition rules: entry.txt must be UTF-8 text
// of 1 to 24 characters, not only white space. A word outside that gate
// scores Valid 0 and never reaches the judge, so the program checks the
// gate hard before writing anything.
const MIN_CHARS = 1;
const MAX_CHARS = 24;

// The word this entry exists to make redundant. Keeping it here lets
// validation prove the pick really is the inflated form of a shorter,
// correct word that already does the same job — the whole argument for
// deleting it, expressed as a checkable fact rather than a claim.
const SHORTER_FORM = "regardless";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Count characters the way the gate does: Unicode code points, not
 * UTF-16 code units, so a word with astral characters is measured
 * honestly instead of by its encoding length.
 */
function countChars(text: string): number {
  return [...text].length;
}

/**
 * True when the text is exactly one word: non-empty, with no spaces,
 * tabs or line breaks anywhere in it.
 */
function isSingleWord(text: string): boolean {
  return text.length > 0 && !/\s/.test(text);
}

/**
 * True when the text is plain letters only. The judge reads a word,
 * not punctuation or digits, so "irregardless" passes and a decorated
 * variant like "irregardless!" does not.
 */
function isLettersOnly(text: string): boolean {
  return /^[A-Za-z]+$/.test(text);
}

/**
 * The sealed gate, re-checked locally before anything is written:
 * 1 to 24 characters and not only white space. Fail loudly here
 * instead of handing the scorer an entry it must zero out.
 */
function checkGate(word: string): void {
  if (typeof word !== "string") {
    throw new Error("entry must be a string");
  }
  const chars = countChars(word);
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `entry must be ${MIN_CHARS} to ${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (word.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
}

/**
 * The shape of the pick, checked the same way the judge will read it:
 * exactly one word, letters only. Surprise and deservingness live in
 * the word itself; this only guards the shape a careless edit could
 * break on the way to the file.
 */
function checkJudgeFit(word: string): void {
  if (!isSingleWord(word)) {
    throw new Error("entry must be exactly one word with no spaces");
  }
  if (!isLettersOnly(word)) {
    throw new Error("entry must be a single alphabetic word");
  }
}

/**
 * Prove the word is clean UTF-8 before it is written: encode it once
 * and confirm the round trip is exact, so no stray byte can slip into
 * entry.txt and fail the sealed scorer's UTF-8 check.
 */
function checkUtf8RoundTrip(word: string): void {
  const encoded = new TextEncoder().encode(word);
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(encoded);
  if (decoded !== word) {
    throw new Error("entry must be clean UTF-8 text");
  }
}

/**
 * Prove the pick earns its deletion, as a fact about its letters: the
 * word must be exactly the shorter, correct form with the negating
 * prefix "ir-" bolted onto the front, and it must be strictly longer
 * than that form while meaning precisely the same thing. That is the
 * whole case in one check — the word is pure overhead, two extra
 * letters and one extra negation wrapped around a word that was
 * already finished. If a future edit swapped in a word that is not
 * built this way, this check fails and the entry cannot ship on a
 * premise it no longer has.
 */
function checkRedundancy(word: string): void {
  if (!word.startsWith("ir")) {
    throw new Error("entry must carry the redundant negating prefix");
  }
  if (word.slice(2) !== SHORTER_FORM) {
    throw new Error(
      `entry minus its prefix must be exactly "${SHORTER_FORM}"`,
    );
  }
  if (countChars(word) <= countChars(SHORTER_FORM)) {
    throw new Error("entry must be longer than the word it duplicates");
  }
}

/**
 * Run every check: gate first, then judge fit, then encoding, then the
 * redundancy proof that is this entry's reason to exist.
 */
function validate(word: string): void {
  checkGate(word);
  checkJudgeFit(word);
  checkUtf8RoundTrip(word);
  checkRedundancy(word);
}

/**
 * Resolve the output directory the way the harness does: the
 * MAKEFUN_OUTPUT_DIR environment variable when set, /output otherwise.
 */
function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  validate(WORD);
  const outDir = resolveOutputDir();
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, WORD, "utf8");
  // Read the artifact back and demand byte-for-byte equality with the
  // validated word: a stray newline or an encoding slip would push the
  // file outside the one-word gate, so fail loudly instead of handing
  // the judge an entry that is not exactly the word it claims to be.
  const written = readFileSync(target, "utf8");
  if (written !== WORD) {
    throw new Error(
      `artifact mismatch: wrote ${JSON.stringify(written)}, expected "${WORD}"`,
    );
  }
  console.log(
    `wrote ${countChars(WORD)}-character entry "${WORD}" to ${target}`,
  );
}

main();
