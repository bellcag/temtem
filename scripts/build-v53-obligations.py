"""Build src/lib/process-v53-obligations.json from the screener backlog.

Usage: python3 scripts/build-v53-obligations.py ~/Downloads/backlog-v2.csv

Each obligation is filed under the section of the source document it cites.
Section names are the headings in Renovation Requirements Version 2.0 (Jun 2026)
and the Tenant-Contractor Kit. No obligation is linked to a question here.
"""

import csv
import json
import re
import sys
from collections import Counter
from pathlib import Path

RR_SECTIONS = {
    "1": "rr-1",
    "2": "rr-2",
    "3.1": "rr-3.1",
    "3.2": "rr-3.2",
    "3.3": "rr-3.3",
    "3.4": "rr-3.4",
    "3.5": "rr-3.5",
    "3.6": "rr-3.6",
    "3.7": "rr-3.7",
    "4.1": "rr-4.1",
    "4.2": "rr-4.2",
    "4.3": "rr-4.3",
    "4.4": "rr-4.3",
    "5.1": "rr-5.1",
    "5.2": "rr-5.2",
    "5.3": "rr-5.3",
    "5.4": "rr-5.4",
    "5.5": "rr-5.5",
    "5.6": "rr-5.6",
    "5.7": "rr-5.7",
    "5.8": "rr-5.8",
    "5.9": "rr-5.9",
    "5.10": "rr-5.10",
    "5.11": "rr-5.10",
    "5.12": "rr-5.12",
    "5.13": "rr-5.13",
    "5.14": "rr-5.14",
    "5.15": "rr-5.15",
    "6.1": "rr-5.1",
    "6.2": "rr-5.1",
    "6.3": "rr-5.4",
    "6.5": "rr-5.4",
    "6.6": "rr-5.2",
    "6.7": "rr-4.3",
    "6.8": "rr-5.5",
    "6.9": "rr-6.9",
    "6.10": "rr-6.10",
    "6.11": "rr-6.11",
    "7": "rr-7",
    "8": "rr-8",
    "10": "rr-10",
}

KIT_RENOVATION = (
    "Section I. Renovation Matters",
    "Section H (FAQ)",
    "Section Hoarding",
    "Section c) Water-proofing",
    "Section b) Sprinkler Burst-Test",
    "Section Pre-Opening Inspection",
    "Section Commencement of Business",
)


def rr_topic(cite: str) -> str:
    upper = cite.upper()
    if upper.startswith("ANNEX C - HOT WORK"):
        return "rr-hot-work"
    if upper.startswith("ANNEX C - FIRE ALARM"):
        return "rr-5.4"
    if upper.startswith("ANNEX D"):
        return "rr-annex-d"
    if upper.startswith("APPENDIX B"):
        return "rr-appendix-b"
    if upper.startswith("APPENDIX D"):
        return "rr-appendix-d"
    if upper.startswith("APPENDIX E"):
        return "rr-appendix-e"
    if upper.startswith("PAGE 50"):
        return "rr-4.3"
    if upper.startswith("PART 4"):
        return "rr-annex-forms"
    match = re.match(r"\s*(?:Section\s+)?(\d+(?:\.\d+)?)", cite)
    if not match:
        return "rr-other"
    number = match.group(1)
    if number in RR_SECTIONS:
        return RR_SECTIONS[number]
    return RR_SECTIONS.get(number.split(".")[0], "rr-other")


def kit_topic(cite: str) -> str:
    return "kit-renovation" if cite.startswith(KIT_RENOVATION) else "kit-operations"


def quote(cite: str) -> str:
    """Where the line is in the source, without the quoted text."""
    return re.split(r"\s+[—-]\s+\"", cite, maxsplit=1)[0].strip()


def main() -> None:
    source = Path(sys.argv[1]).expanduser()
    out = Path(__file__).resolve().parent.parent / "src/lib/process-v53-obligations.json"
    rows = [
        row
        for row in csv.DictReader(source.open(encoding="utf-8-sig"))
        if row["kind"] == "obligation"
    ]
    items = []
    for row in rows:
        cite = row["source_citation"]
        topic = rr_topic(cite) if row["source"] == "renovation_requirements" else kit_topic(cite)
        items.append(
            {
                "id": row["statement_id"],
                "topic": topic,
                "text": row["requirement_text"].strip(),
                "who": row["applicability"].strip(),
                "cite": quote(cite),
                "doc": "RR" if row["source"] == "renovation_requirements" else "Kit",
            }
        )
    out.write_text(json.dumps(items, ensure_ascii=False, separators=(",", ":")) + "\n")
    counts = Counter(item["topic"] for item in items)
    print(f"{len(items)} obligations -> {out}")
    for topic, count in sorted(counts.items()):
        print(f"  {topic}: {count}")


if __name__ == "__main__":
    main()
