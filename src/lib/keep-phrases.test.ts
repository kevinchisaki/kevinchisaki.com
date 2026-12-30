import { describe, expect, it } from "vitest";
import { keepPhrases } from "./keep-phrases";

/** Shows no-break spaces as "~" and word joiners as "|". */
const show = (text: string) =>
  keepPhrases(text).replaceAll("\u00a0", "~").replaceAll("\u2060", "|");

describe("keepPhrases", () => {
  it("keeps short words with the word they lead into", () => {
    expect(show("A decade of themes for a youth ministry retreat")).toBe(
      "A~decade of~themes for~a~youth ministry~retreat",
    );
  });

  it("keeps both sides of an ampersand together", () => {
    expect(show("Building software & tools for ministry")).toBe(
      "Building software~&~tools for~ministry",
    );
  });

  it("does not break inside a hyphenated word", () => {
    expect(show("Taking on-demand insurance to scale")).toBe(
      "Taking on-|demand insurance to~scale",
    );
  });

  it("never changes the words", () => {
    const text = "Designing the world's first on-demand insurance platform";
    const plain = keepPhrases(text)
      .replaceAll("\u00a0", " ")
      .replaceAll("\u2060", "");
    expect(plain).toBe(text);
  });

  it("leaves a single word alone", () => {
    expect(keepPhrases("Craft")).toBe("Craft");
  });
});
