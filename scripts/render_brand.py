"""Rasteriza o kit de marca LUME para os PNGs usados pelo app.

Depende apenas do Chrome/Edge instalado. Gere os SVGs antes com
`python -X utf8 scripts/gerar_marca.py`.

Uso:
    python -X utf8 scripts/render_brand.py
"""

from __future__ import annotations

import os
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "brand"
ICONS = ROOT / "public" / "icons"

BROWSERS = [
    Path(os.environ.get("PROGRAMFILES", r"C:\Program Files"))
    / "Google"
    / "Chrome"
    / "Application"
    / "chrome.exe",
    Path(os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)"))
    / "Google"
    / "Chrome"
    / "Application"
    / "chrome.exe",
    Path(os.environ.get("PROGRAMFILES", r"C:\Program Files"))
    / "Microsoft"
    / "Edge"
    / "Application"
    / "msedge.exe",
    Path(os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)"))
    / "Microsoft"
    / "Edge"
    / "Application"
    / "msedge.exe",
    Path("/usr/bin/google-chrome"),
    Path("/usr/bin/chromium"),
    Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
]

TARGETS = [
    ("icone.svg", "icon-192.png", 192, True),
    ("icone.svg", "icon-512.png", 512, True),
    ("icone-maskable.svg", "icon-maskable-512.png", 512, False),
    ("icone-maskable.svg", "apple-touch-icon.png", 180, False),
]


def find_browser() -> str:
    for candidate in BROWSERS:
        if candidate.is_file():
            return str(candidate)
    for name in ("chrome", "google-chrome", "chromium", "msedge"):
        found = shutil.which(name)
        if found:
            return found
    raise SystemExit(
        "Chrome ou Edge não encontrado. Instale um navegador Chromium para rasterizar os SVGs."
    )


def render(browser: str, source: Path, target: Path, size: int, transparent: bool) -> None:
    if not source.is_file():
        raise SystemExit(f"SVG ausente: {source}. Rode scripts/gerar_marca.py primeiro.")

    with tempfile.TemporaryDirectory(prefix="lume-render-") as tmp:
        profile = Path(tmp) / "profile"
        page = Path(tmp) / "page.html"
        page.write_text(
            "<!doctype html><html><head><meta charset='utf-8'>"
            "<style>html,body{margin:0;width:100%;height:100%;overflow:hidden}"
            f"img{{display:block;width:{size}px;height:{size}px}}</style></head>"
            f"<body><img src='{source.as_uri()}' alt=''></body></html>",
            encoding="utf-8",
        )
        args = [
            browser,
            "--headless",
            "--disable-gpu",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            f"--user-data-dir={profile}",
            f"--window-size={size},{size}",
            f"--screenshot={target}",
        ]
        if transparent:
            args.insert(5, "--default-background-color=00000000")
        args.append(page.as_uri())

        result = subprocess.run(args, capture_output=True, text=True, timeout=120)
        if result.returncode != 0 or not target.is_file():
            raise SystemExit(
                f"Falha ao renderizar {source.name}: {result.stderr.strip() or result.stdout.strip()}"
            )

    print(f"criado: {target.relative_to(ROOT)} ({size}x{size})")


def copy_app_icons() -> None:
    source = BRAND / "aplicacoes"
    target = ICONS / "apps"
    target.mkdir(parents=True, exist_ok=True)
    for svg in sorted(source.glob("*.svg")):
        shutil.copyfile(svg, target / svg.name)
        print(f"copiado: {(target / svg.name).relative_to(ROOT)}")

    for svg in ("logo-vertical.svg", "logo-horizontal.svg"):
        target_brand = ROOT / "public" / "brand"
        target_brand.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(BRAND / svg, target_brand / svg)
        print(f"copiado: {(target_brand / svg).relative_to(ROOT)}")


def main() -> None:
    browser = find_browser()
    ICONS.mkdir(parents=True, exist_ok=True)
    for svg_name, png_name, size, transparent in TARGETS:
        render(browser, BRAND / svg_name, ICONS / png_name, size, transparent)
    copy_app_icons()


if __name__ == "__main__":
    main()
