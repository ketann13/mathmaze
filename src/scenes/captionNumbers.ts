/**
 * Pull the numbers a caption states, so tests can check each one against our own maths.
 * Skips formula bases ("2ⁿ", "10²"), reads "50,000" as 50000 and "−1" as -1.
 */
export function numbersIn(text: string): number[] {
  const cleaned = text.replace(/−/g, "-").replace(/\d+(?=[ⁿ⁰¹²³⁴⁵⁶⁷⁸⁹])/g, "");
  return [...cleaned.matchAll(/-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?/g)].map((m) =>
    Number(m[0].replace(/,/g, "")),
  );
}
