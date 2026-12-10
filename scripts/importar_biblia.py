"""Importa a Bíblia completa em português (BSL) da Free Use Bible API.

Fonte: https://bible.helloao.org/api/por_bsl/complete.simple.json
Licença: domínio público (https://ebible.org/Scriptures/details.php?id=porbrbsl)

Uso:
    python scripts/importar_biblia.py
    python scripts/importar_biblia.py --input caminho/para/complete.simple.json
"""

from __future__ import annotations

import argparse
import json
import urllib.request
from pathlib import Path

SOURCE_URL = "https://bible.helloao.org/api/por_bsl/complete.simple.json"
OUTPUT = Path(__file__).resolve().parent.parent / "data" / "bible.json"

EXPECTED_BOOKS = 66
EXPECTED_CHAPTERS = 1189
EXPECTED_VERSES = 31103


def load_source(input_path: str | None) -> dict:
    if input_path:
        return json.loads(Path(input_path).read_text(encoding="utf-8"))

    print(f"Baixando {SOURCE_URL} ...")
    with urllib.request.urlopen(SOURCE_URL, timeout=180) as response:
        return json.loads(response.read().decode("utf-8"))


def compact(data: dict) -> dict:
    translation = data["translation"]
    assert translation["id"] == "por_bsl", "Tradução inesperada."

    books: list[dict] = []
    total_chapters = 0
    total_verses = 0

    for book in data["books"]:
        if book.get("isApocryphal"):
            continue  # queremos apenas os 66 livros canônicos

        chapters: list[list] = []
        for chapter in book["chapters"]:
            verses: list[list] = []
            pending_heading = ""

            for item in chapter["chapter"]["content"]:
                kind = item.get("type")
                if kind == "heading":
                    text = item["text"].strip()
                    if text:
                        pending_heading = (
                            f"{pending_heading}\n{text}" if pending_heading else text
                        )
                elif kind == "verse":
                    entry = [item["number"], item["text"]]
                    if pending_heading:
                        entry.append(pending_heading)
                        pending_heading = ""
                    verses.append(entry)

            chapters.append([chapter["chapter"]["number"], verses])
            total_chapters += 1
            total_verses += len(verses)

        order = int(book["order"])
        books.append(
            {
                "id": book["id"],
                "name": book["name"],
                "order": order,
                "testament": "antigo" if order <= 39 else "novo",
                "chapters": chapters,
            }
        )

    assert len(books) == EXPECTED_BOOKS, f"Esperava {EXPECTED_BOOKS} livros, veio {len(books)}."
    assert total_chapters == EXPECTED_CHAPTERS, (
        f"Esperava {EXPECTED_CHAPTERS} capítulos, veio {total_chapters}."
    )
    assert total_verses == EXPECTED_VERSES, (
        f"Esperava {EXPECTED_VERSES} versículos, veio {total_verses}."
    )

    return {
        "translation": {
            "id": translation["id"],
            "name": translation["name"],
            "shortName": translation["shortName"],
            "license": "domínio público",
            "licenseUrl": translation["licenseUrl"],
            "source": SOURCE_URL,
        },
        "books": books,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", help="Arquivo JSON local em vez de baixar da API.")
    args = parser.parse_args()

    result = compact(load_source(args.input))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        json.dumps(result, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    size_mb = OUTPUT.stat().st_size / 1_048_576
    print(f"OK: {len(result['books'])} livros, {EXPECTED_CHAPTERS} capítulos, {EXPECTED_VERSES} versículos.")
    print(f"Arquivo: {OUTPUT.relative_to(OUTPUT.parent.parent)} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
