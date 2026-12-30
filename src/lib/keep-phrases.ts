const NBSP = "\u00a0";
/** Invisible. After a hyphen, it stops the line from breaking there. */
const WORD_JOINER = "\u2060";

/** Short words that read badly at the end of a line. */
const LEADS_INTO_NEXT_WORD =
  /(?<=^|\s)(a|an|the|of|to|for|from|in|on|at|by|with) /gi;

/**
 * Joins words that belong together, so short copy breaks between phrases at
 * any width: "for patients", "software & tools", "on-demand", and the last two
 * words, which never leave one alone. Only spaces and break points change.
 */
export function keepPhrases(text: string): string {
  return text
    .replace(/(?<=\p{L})-(?=\p{L})/gu, `-${WORD_JOINER}`)
    .replace(/ & /g, `${NBSP}&${NBSP}`)
    .replace(LEADS_INTO_NEXT_WORD, `$1${NBSP}`)
    .replace(/ (?=\S+$)/, NBSP);
}
