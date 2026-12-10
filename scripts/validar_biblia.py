"""Valida data/bible.json (Bíblia completa em português).

Uso: python scripts/validar_biblia.py
"""

from __future__ import annotations

import json
from pathlib import Path

BIBLE_FILE = Path(__file__).resolve().parent.parent / "data" / "bible.json"


def main() -> None:
    bible = json.loads(BIBLE_FILE.read_text(encoding="utf-8"))
    books = bible["books"]

    chapters = sum(len(book["chapters"]) for book in books)
    verses = sum(len(chapter[1]) for book in books for chapter in book["chapters"])

    assert len(books) == 66, f"Esperava 66 livros, veio {len(books)}."
    assert chapters == 1189, f"Esperava 1189 capítulos, veio {chapters}."
    assert verses == 31103, f"Esperava 31103 versículos, veio {verses}."
    assert books[0]["name"] == "Gênesis", "O primeiro livro deve ser Gênesis."
    assert books[-1]["name"] == "Apocalipse", "O último livro deve ser Apocalipse."

    empty = 0
    for book in books:
        assert book["testament"] in {"antigo", "novo"}, f"{book['name']}: testamento inválido."
        assert book["chapters"], f"{book['name']} sem capítulos."
        for chapter_number, chapter_verses in book["chapters"]:
            assert chapter_number >= 1, f"{book['name']}: capítulo inválido."
            assert chapter_verses, f"{book['name']} {chapter_number} sem versículos."
            for verse in chapter_verses:
                assert len(verse) >= 2, "Entrada de versículo inválida."
                if not verse[1].strip():
                    empty += 1

    print(f"OK: {len(books)} livros, {chapters} capítulos, {verses} versículos.")
    print("De Gênesis a Apocalipse. Tradução: " + bible["translation"]["name"])
    print(f"{empty} versículos vazios (omitidos nos manuscritos antigos) são ignorados no app.")


if __name__ == "__main__":
    main()
