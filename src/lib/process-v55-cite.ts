/**
 * v55 citation wording. The source rows copy each document's own heading style
 * ("5.3 MECHANICAL VENTILATION SYSTEM, p. 71", "57 | Page"). This writes them one way:
 * "Section 5.3, page 71", "Page 57". Section, item, and page numbers are never changed.
 */
export function v55Cite(cite: string) {
  const text = cite
    // Printed page footers: "57 | Page", "Section 22 | Page 22", "Page 2 of 3 (108 | Page)".
    .replace(/^Section (\d+) \| Page \1$/, "page $1")
    .replace(/Page \d+ of \d+ \((\d+) \| Page\)/, "page $1")
    .replace(/(\d+) \| Page/, "page $1")
    // Page labels and ranges.
    .replace(/\b(?:[Pp]ages?|p\.) (\d+)-(\d+)/, "pages $1–$2")
    .replace(/\b(?:Page|p\.) (\d+)/, "page $1")
    // Capital headings after a number or letter: the number already names the section.
    .replace(/^(?:Section )?(\d+(?:\.\d+)*) [^,a-z]{4,}(?=,)/, "Section $1")
    .replace(/^([A-Z])\. [^,a-z]{4,}(?=,)/, "Section $1")
    .replace(/^ANNEX ([A-Z]) - [^,a-z]{4,}(?=,)/, "Annex $1")
    .replace(/^(ANNEX|APPENDIX|SECTION|PART)\b/, (word) => word[0] + word.slice(1).toLowerCase())
    // "5.5 (ii)" and "5.5(ii)" are the same clause.
    .replace(/^(\d)/, "Section $1")
    .replace(/^(Section \d+(?:\.\d+)*) (\([ivx]+\))/, "$1$2")
    // Kit headings that are a name, not a section number.
    .replace(/^Section (?=[A-Z][A-Za-z-]+[a-z])/, "");
  return text[0].toUpperCase() + text.slice(1);
}
