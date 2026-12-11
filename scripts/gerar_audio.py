"""Gera os MP3 preparados da voz online (Matilda).

Por padrão gera o dia atual (horário de Brasília) e os 4 seguintes. Os arquivos ficam em
`public/audio/` e são servidos como arquivos estáticos pelo Worker; o cliente usa o
manifest para escolher o MP3 e só chama `/api/tts` nos outros dias.

Arquivos já existentes são aproveitados; use --force para refazê-los.

Uso:
    ELEVENLABS_API_KEY=... python -X utf8 scripts/gerar_audio.py
    ELEVENLABS_API_KEY=... python -X utf8 scripts/gerar_audio.py --days 9
    ELEVENLABS_API_KEY=... python -X utf8 scripts/gerar_audio.py --start 2026-11-30
    ELEVENLABS_API_KEY=... python -X utf8 scripts/gerar_audio.py --days 9 --force
"""

from __future__ import annotations

import argparse
import json
import os
import re
import urllib.error
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
BIBLE = ROOT / "data" / "bible.json"
DAILY_VERSES = ROOT / "src" / "daily-verses.ts"
OUTPUT = ROOT / "public" / "audio"

VOICE = "matilda"
VOICE_ID = "XrExE9yKIg1WjnnlVkGX"
MODEL = "eleven_multilingual_v2"
URL = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}?output_format=mp3_44100_128"
EPOCH = date(1970, 1, 1)
SAO_PAULO = ZoneInfo("America/Sao_Paulo")


def load_verses() -> list[dict]:
    """Versículos do dia na ordem da lista curada de `src/daily-verses.ts`.

    O texto vem de `data/bible.json`; a lista curada é a mesma que o Worker
    usa, então o MP3 preparado sempre corresponde ao versículo exibido.
    """
    data = json.loads(BIBLE.read_text(encoding="utf-8"))
    by_reference: dict[tuple[str, int, int], dict] = {}
    for book in data["books"]:
        for chapter_number, chapter_verses in book["chapters"]:
            for number, text, *_rest in chapter_verses:
                by_reference[(book["id"], chapter_number, number)] = {
                    "bookId": book["id"],
                    "reference": f'{book["name"]} {chapter_number}:{number}',
                    "text": text,
                    "chapter": chapter_number,
                    "verse": number,
                }
    curated = re.findall(
        r'\["([A-Z0-9]+)",\s*(\d+),\s*(\d+)\]',
        DAILY_VERSES.read_text(encoding="utf-8"),
    )
    verses = [by_reference[(book, int(chapter), int(number))] for book, chapter, number in curated]
    if not verses:
        raise SystemExit(f"nenhum versículo curado encontrado em {DAILY_VERSES}")
    return verses


def verse_for(day: date, verses: list[dict]) -> dict:
    """Mesmo cálculo de `verseForDate` do Worker: dias desde 1970 (calendário de
    Brasília) percorrendo a lista curada, não a Bíblia inteira."""
    return verses[(day - EPOCH).days % len(verses)]


def synthesize(text: str, api_key: str) -> bytes:
    payload = {
        "text": text,
        "model_id": MODEL,
        "voice_settings": {
            "stability": 0.55,
            "similarity_boost": 0.8,
            "style": 0.15,
            "use_speaker_boost": True,
            "speed": 0.95,
        },
    }
    request = urllib.request.Request(
        URL,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=90) as response:
            content_type = response.headers.get("Content-Type", "")
            audio = response.read()
    except urllib.error.HTTPError as error:
        detail = error.read(300).decode("utf-8", "replace")
        raise RuntimeError(f"ElevenLabs {error.code}: {detail}") from error

    if "audio" not in content_type.lower() or not audio:
        raise RuntimeError(f" resposta inesperada da ElevenLabs ({content_type or 'vazia'})")
    return audio


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--days", type=int, default=5, help="quantidade de dias (padrão: 5)")
    parser.add_argument("--start", help="data inicial AAAA-MM-DD (padrão: hoje em Brasília)")
    parser.add_argument(
        "--force", action="store_true", help="refaz MP3s que já existem no projeto"
    )
    args = parser.parse_args()

    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if args.days < 1:
        raise SystemExit("--days deve ser pelo menos 1")

    verses = load_verses()
    start = date.fromisoformat(args.start) if args.start else datetime.now(SAO_PAULO).date()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    files: list[dict] = []

    for offset in range(args.days):
        day = start + timedelta(days=offset)
        verse = verse_for(day, verses)
        key = day.isoformat()
        path = OUTPUT / f"{key}.mp3"
        reusable = path.exists() and path.stat().st_size > 0 and not args.force
        if reusable:
            size = path.stat().st_size
            status = "aproveitado"
        else:
            if not api_key:
                raise SystemExit("Defina ELEVENLABS_API_KEY no ambiente para gerar MP3s novos.")
            audio = synthesize(f'{verse["text"]} — {verse["reference"]}', api_key)
            path.write_bytes(audio)
            size = len(audio)
            status = "gerado"
        files.append(
            {
                "date": key,
                "file": path.name,
                "reference": verse["reference"],
                "bookId": verse["bookId"],
                "chapter": verse["chapter"],
                "verse": verse["verse"],
            }
        )
        print(f"{status} {path.name} · {verse['reference']} · {size} bytes")

    manifest = {
        "voice": VOICE,
        "voiceId": VOICE_ID,
        "model": MODEL,
        "generatedAt": datetime.now(timezone.utc)
        .isoformat(timespec="seconds")
        .replace("+00:00", "Z"),
        "dates": [item["date"] for item in files],
        "files": files,
    }
    (OUTPUT / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print("manifest.json atualizado")


if __name__ == "__main__":
    main()
