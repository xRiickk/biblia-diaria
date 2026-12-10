"""Gera o kit de marca LUME em SVG.

Uso:
    python -X utf8 scripts/gerar_marca.py

Os arquivos são escritos em `brand/`. Para gerar os PNGs do app,
rode `python -X utf8 scripts/render_brand.py`.
"""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "brand"

VERDE = "#214C39"
CREME = "#FFF6F1"
ICONE_TOPO = "#1D4429"
ICONE_MEIO = "#11341E"
ICONE_BASE = "#062315"
ICONE_LINHA = "#F2F7EC"
ICONE_DOURADO = "#D8C24E"
AREIA = "#E8D6C2"
SALVIA = "#7B8E61"
TERRACOTA = "#A65230"
DOURADO = "#D59E44"
TINTA = "#1A1A1A"
BRANCO = "#FFFFFF"
MUTED = "#617454"

SERIF = "Georgia, 'Times New Roman', 'Noto Serif', serif"
SANS = "'Segoe UI', Roboto, Arial, sans-serif"

ARC = "M132 232 C132 138 190 78 256 78 C322 78 380 138 380 232"
FLAME = (
    "M256 106 C302 178 330 220 318 268 C308 308 282 330 256 342 "
    "C230 330 204 308 194 268 C182 220 210 178 256 106 Z"
)
BOOK_LEFT = "M256 332 C214 304 168 296 120 308 L120 402 C170 392 216 400 256 428 Z"
BOOK_RIGHT = "M256 332 C298 304 344 296 392 308 L392 402 C342 392 296 400 256 428 Z"
SPINE = "M256 332 V428"
PAGE_LINES = [
    ("M146 344 C184 338 214 344 240 360", "M366 344 C328 338 298 344 272 360"),
    ("M146 368 C184 362 214 368 240 384", "M366 368 C328 362 298 368 272 384"),
]

FOLHA_ARCO = "M95 354 A163 163 0 0 1 337 152"
FOLHA_CRUZ = "M331 197 V356 M284 251 H383"
FOLHA_BORDA = (
    "M440 119 C434.7 123.3 418.8 138.3 408 145 C397.2 151.7 388.3 154.2 375 159 "
    "C361.7 163.8 344.7 169.2 328 174 C311.3 178.8 289.7 183.2 275 188 "
    "C260.3 192.8 250 198.2 240 203 C230 207.8 222.5 212.3 215 217 "
    "C207.5 221.7 200.7 226.2 195 231 C189.3 235.8 185.3 241.2 181 246 "
    "C176.7 250.8 172.8 255.2 169 260 C165.2 264.8 161.2 270.2 158 275 "
    "C154.8 279.8 152.5 284.3 150 289 C147.5 293.7 145.2 298.2 143 303 "
    "C140.8 307.8 138.7 313.2 137 318 C135.3 322.8 134.3 327.2 133 332 "
    "C131.7 336.8 130.3 342.2 129 347 C127.7 351.8 126.3 356.3 125 361 "
    "C123.7 365.7 122 370.2 121 375 C120 379.8 120 385.2 119 390 "
    "C118 394.8 115.7 401.7 115 404"
)
FOLHA_BASE = (
    "M440 119 C439.7 123.3 438.3 135.8 438 145 C437.7 154.2 438 164.3 438 174 "
    "C438 183.7 438.2 193.5 438 203 C437.8 212.5 437.7 221.5 437 231 "
    "C436.3 240.5 435.8 250.3 434 260 C432.2 269.7 429.7 279.3 426 289 "
    "C422.3 298.7 417.8 308.3 412 318 C406.2 327.7 400.2 337.5 391 347 "
    "C381.8 356.5 367.8 367.8 357 375 C346.2 382.2 339.7 385.2 326 390 "
    "C312.3 394.8 289.3 402.7 275 404 C260.7 405.3 253.3 399.7 240 398 "
    "C226.7 396.3 209.8 394.7 195 394 C180.2 393.3 164.3 392.3 151 394 "
    "C137.7 395.7 121 402.3 115 404"
)
FOLHA_NERVURAS = [
    "M240 318 C232.5 320.3 207.5 327.3 195 332 C182.5 336.7 173 341.2 165 346 "
    "C157 350.8 150 358.5 147 361",
    "M275 361 C267 360.5 243 358 227 358 C211 358 187 360.5 179 361",
    "M240 390 C235 389.3 220 386.7 210 386 C200 385.3 189.8 385.3 180 386 "
    "C170.2 386.7 155.8 389.3 151 390",
]


def symbol(
    paper: str,
    page_line: str,
    accent: str,
    *,
    transform: str = "",
    opacity: float = 1.0,
) -> str:
    lines = "\n".join(
        f'      <path d="{left}" fill="none" stroke="{page_line}" stroke-width="6" '
        f'stroke-linecap="round" opacity="0.62"/>\n'
        f'      <path d="{right}" fill="none" stroke="{page_line}" stroke-width="6" '
        f'stroke-linecap="round" opacity="0.62"/>'
        for left, right in PAGE_LINES
    )
    return f"""    <g transform="{transform}" opacity="{opacity}">
      <path d="{ARC}" fill="none" stroke="{accent}" stroke-width="12" stroke-linecap="round" opacity="0.42"/>
      <mask id="corte-cruz" maskUnits="userSpaceOnUse" x="170" y="80" width="172" height="280">
        <rect x="170" y="80" width="172" height="280" fill="black"/>
        <path d="{FLAME}" fill="white"/>
        <rect x="246" y="176" width="20" height="112" rx="10" fill="black"/>
        <rect x="220" y="220" width="72" height="20" rx="10" fill="black"/>
      </mask>
      <path d="{FLAME}" fill="{accent}" mask="url(#corte-cruz)"/>
      <path d="{BOOK_LEFT}" fill="{paper}"/>
      <path d="{BOOK_RIGHT}" fill="{paper}"/>
{lines}
      <path d="{SPINE}" fill="none" stroke="{accent}" stroke-width="10" stroke-linecap="round"/>
    </g>"""


def leaf_mark(
    ink: str,
    accent: str,
    *,
    transform: str = "",
    opacity: float = 1.0,
) -> str:
    veins = "\n".join(
        f'      <path d="{d}" fill="none" stroke="{ink}" stroke-width="9" '
        f'stroke-linecap="round"/>'
        for d in FOLHA_NERVURAS
    )
    return f"""    <g transform="{transform}" opacity="{opacity}" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="{FOLHA_ARCO}" stroke="{accent}" stroke-width="14"/>
      <path d="{FOLHA_BORDA}" stroke="{ink}" stroke-width="10"/>
      <path d="{FOLHA_BASE}" stroke="{ink}" stroke-width="10"/>
{veins}
      <path d="{FOLHA_CRUZ}" stroke="{ink}" stroke-width="14"/>
    </g>"""


def svg(view_box: str, width: int, height: int, body: str, title: str) -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view_box}" width="{width}" height="{height}" role="img" aria-label="{title}">
  <title>{title}</title>
{body}
</svg>
"""


def write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
    print(f"criado {path.relative_to(ROOT)}")


def icon(maskable: bool = False) -> str:
    scale = 0.82 if maskable else 1.0
    transform = (
        f"translate(256 256) scale({scale}) translate(-256 -256)" if maskable else ""
    )
    radius = "" if maskable else ' rx="115"'
    body = f"""  <defs>
    <linearGradient id="fundo-icone" x1="0.05" y1="0" x2="0.55" y2="1">
      <stop offset="0" stop-color="{ICONE_TOPO}"/>
      <stop offset="0.55" stop-color="{ICONE_MEIO}"/>
      <stop offset="1" stop-color="{ICONE_BASE}"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512"{radius} fill="url(#fundo-icone)"/>
{leaf_mark(ICONE_LINHA, ICONE_DOURADO, transform=transform)}"""
    title = "LUME — ícone maskable" if maskable else "LUME — ícone"
    return svg("0 0 512 512", 512, 512, body, title)


def horizontal_logo(
    ink: str,
    paper: str,
    page_line: str,
    accent: str,
    descriptor: str,
    *,
    title: str,
) -> str:
    body = f"""  <g transform="translate(20 18) scale(0.4)">
{symbol(paper, page_line, accent)}
  </g>
  <text x="245" y="132" font-family="{SERIF}" font-size="92" font-weight="600" letter-spacing="8" fill="{ink}">LUME</text>
  <text x="250" y="174" font-family="{SANS}" font-size="20" font-weight="700" letter-spacing="7" fill="{descriptor}">BÍBLIA DIGITAL</text>
  <path d="M250 194 H314" stroke="{accent}" stroke-width="5" stroke-linecap="round"/>"""
    return svg("0 0 620 240", 620, 240, body, title)


def vertical_logo() -> str:
    body = f"""  <g transform="translate(208 30) scale(0.4375)">
{symbol(VERDE, CREME, DOURADO)}
  </g>
  <text x="320" y="318" font-family="{SERIF}" font-size="104" font-weight="600" letter-spacing="14" text-anchor="middle" fill="{VERDE}">LUME</text>
  <text x="320" y="362" font-family="{SANS}" font-size="22" font-weight="700" letter-spacing="7" text-anchor="middle" fill="{DOURADO}">BÍBLIA DIGITAL</text>
  <path d="M284 394 H356" stroke="{DOURADO}" stroke-width="5" stroke-linecap="round"/>"""
    return svg("0 0 640 440", 640, 440, body, "LUME — logo vertical")


def submarca() -> str:
    body = f"""  <text x="320" y="78" font-family="{SERIF}" font-size="78" font-weight="600" letter-spacing="12" text-anchor="middle" fill="{VERDE}">LUME</text>
  <text x="320" y="112" font-family="{SANS}" font-size="17" font-weight="700" letter-spacing="6" text-anchor="middle" fill="{DOURADO}">BÍBLIA DIGITAL</text>
  <path d="M292 136 H348" stroke="{DOURADO}" stroke-width="4" stroke-linecap="round"/>"""
    return svg("0 0 640 150", 640, 150, body, "LUME — submarca")


def element_arco() -> str:
    body = f"""  <path d="M28 148 C28 58 80 20 120 20 C160 20 212 58 212 148" fill="none" stroke="{DOURADO}" stroke-width="10" stroke-linecap="round"/>
  <circle cx="120" cy="20" r="8" fill="{TERRACOTA}"/>"""
    return svg("0 0 240 180", 240, 180, body, "Elemento arco de luz")


def element_folha() -> str:
    body = f"""  <path d="M80 18 C136 54 150 118 80 202 C10 118 24 54 80 18 Z" fill="{DOURADO}"/>
  <path d="M80 42 V178 M80 82 C58 74 46 60 40 48 M80 112 C104 102 118 88 124 74" fill="none" stroke="{VERDE}" stroke-width="6" stroke-linecap="round"/>"""
    return svg("0 0 160 220", 160, 220, body, "Elemento folha")


def element_cruz() -> str:
    body = f"""  <rect x="68" y="18" width="24" height="174" rx="12" fill="{VERDE}"/>
  <rect x="28" y="66" width="104" height="24" rx="12" fill="{VERDE}"/>
  <circle cx="80" cy="78" r="4" fill="{DOURADO}"/>"""
    return svg("0 0 160 210", 160, 210, body, "Elemento cruz")


def element_paginas() -> str:
    body = f"""  <path d="M110 42 C86 28 54 24 24 32 V132 C56 124 86 128 110 144 Z" fill="{CREME}" stroke="{VERDE}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M110 42 C134 28 166 24 196 32 V132 C164 124 134 128 110 144 Z" fill="{CREME}" stroke="{VERDE}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M110 44 V144" stroke="{DOURADO}" stroke-width="6" stroke-linecap="round"/>
  <path d="M44 54 C66 50 86 54 100 64 M44 76 C66 72 86 76 100 86 M120 64 C134 54 154 50 176 54 M120 86 C134 76 154 72 176 76" fill="none" stroke="{SALVIA}" stroke-width="5" stroke-linecap="round"/>"""
    return svg("0 0 220 160", 220, 160, body, "Elemento páginas")


def element_linhas() -> str:
    body = f"""  <path d="M20 30 H196 M20 60 H154 M20 90 H112" stroke="{VERDE}" stroke-width="8" stroke-linecap="round"/>
  <circle cx="202" cy="30" r="7" fill="{DOURADO}"/>"""
    return svg("0 0 220 120", 220, 120, body, "Elemento linhas")


def app_icon(name: str, body: str) -> str:
    return svg("0 0 64 64", 64, 64, body, f"Aplicação {name}")


def app_icons() -> dict[str, str]:
    stroke = f'fill="none" stroke="{VERDE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'
    return {
        "leitura": app_icon(
            "leitura",
            f"""  <path d="M32 18 C26 14 17 13 10 16 V48 C17 45 26 46 32 50 Z" {stroke}/>
  <path d="M32 18 C38 14 47 13 54 16 V48 C47 45 38 46 32 50 Z" {stroke}/>
  <path d="M32 20 V48" stroke="{DOURADO}" stroke-width="2.5" stroke-linecap="round"/>""",
        ),
        "audio": app_icon(
            "audio",
            f"""  <circle cx="32" cy="32" r="19" {stroke}/>
  <path d="M27 24 L41 32 L27 40 Z" fill="{DOURADO}" stroke="{DOURADO}" stroke-width="2" stroke-linejoin="round"/>""",
        ),
        "favoritos": app_icon(
            "favoritos",
            f"""  <path d="M20 12 H44 V52 L32 44 L20 52 Z" {stroke}/>
  <path d="M32 22 V34 M26 28 H38" stroke="{DOURADO}" stroke-width="2.5" stroke-linecap="round"/>""",
        ),
        "notas": app_icon(
            "notas",
            f"""  <path d="M18 12 H42 L48 18 V52 H18 Z" {stroke}/>
  <path d="M26 26 H40 M26 34 H40 M26 42 H34" stroke="{SALVIA}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M42 12 V20 H48" {stroke}/>""",
        ),
        "devocional": app_icon(
            "devocional",
            f"""  <path d="M32 10 C38 20 42 26 40 32 C39 38 36 41 32 43 C28 41 25 38 24 32 C22 26 26 20 32 10 Z" fill="{DOURADO}"/>
  <path d="M32 22 V36 M27 28 H37" stroke="{VERDE}" stroke-width="2.5" stroke-linecap="round"/>""",
        ),
        "busca": app_icon(
            "busca",
            f"""  <circle cx="28" cy="28" r="13" {stroke}/>
  <path d="M38 38 L50 50" {stroke}/>
  <path d="M22 28 H34 M28 22 V34" stroke="{DOURADO}" stroke-width="2.5" stroke-linecap="round"/>""",
        ),
        "ajustes": app_icon(
            "ajustes",
            f"""  <path d="M14 20 H50 M14 32 H50 M14 44 H50" {stroke}/>
  <circle cx="26" cy="20" r="4" fill="{CREME}" stroke="{VERDE}" stroke-width="3"/>
  <circle cx="40" cy="32" r="4" fill="{CREME}" stroke="{VERDE}" stroke-width="3"/>
  <circle cx="30" cy="44" r="4" fill="{CREME}" stroke="{VERDE}" stroke-width="3"/>""",
        ),
    }


def main() -> None:
    BRAND.mkdir(parents=True, exist_ok=True)

    write(
        BRAND / "simbolo.svg",
        svg("0 0 512 512", 512, 512, symbol(VERDE, CREME, DOURADO), "LUME — símbolo"),
    )
    write(
        BRAND / "simbolo-claro.svg",
        svg("0 0 512 512", 512, 512, symbol(CREME, VERDE, DOURADO), "LUME — símbolo claro"),
    )
    write(BRAND / "icone.svg", icon())
    write(BRAND / "icone-maskable.svg", icon(maskable=True))
    write(
        BRAND / "logo-horizontal.svg",
        horizontal_logo(
            VERDE,
            VERDE,
            CREME,
            DOURADO,
            MUTED,
            title="LUME — logo horizontal",
        ),
    )
    write(
        BRAND / "logo-horizontal-creme.svg",
        horizontal_logo(
            CREME,
            CREME,
            VERDE,
            DOURADO,
            DOURADO,
            title="LUME — logo horizontal creme",
        ),
    )
    write(
        BRAND / "logo-horizontal-terracota.svg",
        horizontal_logo(
            TERRACOTA,
            VERDE,
            CREME,
            DOURADO,
            MUTED,
            title="LUME — logo horizontal terracota",
        ),
    )
    write(
        BRAND / "logo-horizontal-mono-preto.svg",
        horizontal_logo(
            TINTA,
            TINTA,
            BRANCO,
            TINTA,
            TINTA,
            title="LUME — logo horizontal preto",
        ),
    )
    write(
        BRAND / "logo-horizontal-mono-branco.svg",
        horizontal_logo(
            BRANCO,
            BRANCO,
            VERDE,
            BRANCO,
            BRANCO,
            title="LUME — logo horizontal branco",
        ),
    )
    write(BRAND / "logo-vertical.svg", vertical_logo())
    write(BRAND / "submarca.svg", submarca())

    elements = {
        "arco-de-luz.svg": element_arco(),
        "folha.svg": element_folha(),
        "cruz.svg": element_cruz(),
        "paginas.svg": element_paginas(),
        "linhas.svg": element_linhas(),
    }
    for filename, content in elements.items():
        write(BRAND / "elementos" / filename, content)

    for filename, content in app_icons().items():
        write(BRAND / "aplicacoes" / f"{filename}.svg", content)

    print("kit de marca LUME gerado")


if __name__ == "__main__":
    main()
