#!/usr/bin/env python3
"""Rebuild the social cards in public/og-*.jpg at 1200x630.

Why this exists
- 10 of the 13 cards were 3:2 (1536x1024). X, LinkedIn and Slack crop
  summary_large_image previews to about 1.91:1, which cut text off the top
  and bottom. Every card is now 1200x630.
- Three cards printed facts that contradicted the site ("EST. 2009" on the
  about and share cards, "50+ analysts across 10 sector teams" on the team card,
  "Eleven coverage teams" on the sectors card) and the about card said
  "Premier", which house style bans. Rather than pick numbers that will drift
  again, those words are removed; the cards carry no counts or founding year.

How
The artwork is kept. Each card is read from git at SOURCE_REV (the last commit
with the original art), so the script is reproducible and never re-edits its
own output. Edits work on the original glyphs: words are erased by blending the
background from the rows just above and below them, and the remaining words are
moved to close the gaps. No new type is set, so nothing changes font.

Then each card is reframed to 1.905:1: an empty horizontal band is cut where a
card is too tall to fit (the about and recruiting cards), the window is placed
to keep all text, and the result is resized to 1200x630.

Run from the repo root:  python3 scripts/make-og-images.py
Requires Pillow and numpy. After running, LOOK at every card.
"""

from __future__ import annotations

import io
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

SOURCE_REV = "f207676"
OUT = Path("public")
W, H = 1200, 630
RATIO = W / H

# A word box: (x0, x1) in source pixels, inclusive, on a line spanning (y0, y1).
Box = tuple[int, int]


def load(name: str) -> np.ndarray:
    blob = subprocess.run(
        ["git", "show", f"{SOURCE_REV}:public/{name}"], check=True, capture_output=True
    ).stdout
    return np.asarray(Image.open(io.BytesIO(blob)).convert("RGB")).astype(np.float32)


def erase(a: np.ndarray, y0: int, y1: int, x0: int, x1: int, pad: int = 4) -> None:
    """Fill the box with a vertical blend of the rows just outside it."""
    top = a[y0 - pad - 2 : y0 - pad].mean(axis=0)[x0 - pad : x1 + pad + 1]
    bot = a[y1 + pad + 1 : y1 + pad + 3].mean(axis=0)[x0 - pad : x1 + pad + 1]
    n = (y1 + pad) - (y0 - pad) + 1
    t = np.linspace(0.0, 1.0, n)[:, None, None]
    a[y0 - pad : y1 + pad + 1, x0 - pad : x1 + pad + 1] = top[None] * (1 - t) + bot[None] * t


def move(a: np.ndarray, y0: int, y1: int, x0: int, x1: int, dx: int, pad: int = 4) -> None:
    """Move the glyphs in a box horizontally by dx, erasing where they were."""
    patch = a[y0 - pad : y1 + pad + 1, x0 : x1 + 1].copy()
    erase(a, y0, y1, x0, x1, pad)
    a[y0 - pad : y1 + pad + 1, x0 + dx : x1 + dx + 1] = patch


def glyphs(a: np.ndarray, y0: int, y1: int, x0: int, x1: int, thr: int = 70) -> list[Box]:
    """Column runs of bright pixels (one per glyph) inside a box."""
    lum = a[y0 : y1 + 1, x0 : x1 + 1].mean(axis=2)
    cols = np.where((lum > thr).any(axis=0))[0] + x0
    runs: list[Box] = []
    start = prev = int(cols[0])
    for c in cols[1:]:
        c = int(c)
        if c - prev > 1:
            runs.append((start, prev))
            start = c
        prev = c
    runs.append((start, prev))
    return runs


def cut_rows(a: np.ndarray, y0: int, y1: int) -> np.ndarray:
    """Remove rows y0..y1 (inclusive): used only inside empty background."""
    return np.concatenate([a[:y0], a[y1 + 1 :]], axis=0)


def frame(a: np.ndarray, top: int) -> np.ndarray:
    """Crop to 1.905:1 at full width starting at row `top`, then resize."""
    h, w = a.shape[:2]
    ch = round(w / RATIO)
    if ch > h:  # wider than tall enough: crop width instead, centered
        cw = round(h * RATIO)
        x = (w - cw) // 2
        a = a[:, x : x + cw]
    else:
        top = max(0, min(top, h - ch))
        a = a[top : top + ch]
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return np.asarray(img.resize((W, H), Image.LANCZOS)).astype(np.float32)


# ── Per-card edits ──────────────────────────────────────────────────────────


def about(a: np.ndarray) -> np.ndarray:
    # "PREMIER STUDENT-MANAGED INVESTMENT FUND · EST. 2009."
    #   -> "STUDENT MANAGED INVESTMENT FUND."
    y0, y1 = 500, 524
    g = glyphs(a, y0, y1, 60, 1260)
    premier, student_managed = g[0:7], g[7:22]
    hyphen = student_managed[7]
    period = g[-1]
    rest_start = student_managed[0][0]
    fund_end = 989
    erase(a, y0, y1, premier[0][0], premier[-1][1])
    erase(a, y0, y1, hyphen[0], hyphen[1])
    erase(a, y0, y1, 1015, period[0] - 6)  # "· EST. 2009" (keep the period)
    # Close the hyphen gap to one word space (25 px), then put the period
    # after FUND at the letter spacing (12 px).
    managed_x0 = student_managed[8][0]
    student_x1 = student_managed[6][1]
    shift = managed_x0 - (student_x1 + 25)
    move(a, y0, y1, managed_x0, fund_end, -shift)
    move(a, y0, y1, period[0], period[1], (fund_end - shift + 12) - period[0])
    # Align the line with the title's left edge, where "PREMIER" began.
    move(a, y0, y1, rest_start, fund_end - shift + 12 + (period[1] - period[0]), premier[0][0] - rest_start)
    # 1024 rows to fit 806: cut part of the empty band between the eyebrow and
    # the title, then frame just below the water line.
    a = cut_rows(a, 115, 265)
    return frame(a, 30)


def team(a: np.ndarray) -> np.ndarray:
    # "50+ ANALYSTS ACROSS 10 SECTOR TEAMS." -> "ANALYSTS ACROSS SECTOR TEAMS."
    y0, y1 = 523, 556
    g = glyphs(a, y0, y1, 60, 1150)
    fifty, analysts_x0 = g[0:3], g[3][0]
    erase(a, y0, y1, fifty[0][0], fifty[-1][1])
    erase(a, y0, y1, 674, 717)  # "10"
    left = fifty[0][0]
    move(a, y0, y1, analysts_x0, 644, left - analysts_x0)  # ANALYSTS ACROSS
    across_end = 644 + (left - analysts_x0)
    move(a, y0, y1, 747, 1134, (across_end + 30) - 747)  # SECTOR TEAMS.
    return frame(a, 40)


def sectors(a: np.ndarray) -> np.ndarray:
    # "ELEVEN COVERAGE TEAMS. ONE PORTFOLIO." -> "COVERAGE TEAMS. ONE PORTFOLIO."
    y0, y1 = 631, 659
    erase(a, y0, y1, 239, 418)
    center = (239 + 1343) / 2  # keep the line's original center
    width = 1343 - 453
    move(a, y0, y1, 453, 1343, round(center - width / 2) - 453)
    return frame(a, 30)


def share(a: np.ndarray) -> np.ndarray:
    # "DANIELS SCHOOL OF BUSINESS · EST. 2009" -> "DANIELS SCHOOL OF BUSINESS"
    erase(a, 935, 956, 473, 627)
    return frame(a, 180)


def recruiting(a: np.ndarray) -> np.ndarray:
    # Text runs from row 54 to 925; cut empty rows between the eyebrow and the
    # calendar grid so all of it fits.
    a = cut_rows(a, 90, 230)
    return frame(a, 15)


def framed(top: int):
    return lambda a: frame(a, top)


CARDS = {
    "og-about.jpg": about,
    "og-team.jpg": team,
    "og-sectors.jpg": sectors,
    "og-share.jpg": share,
    "og-recruiting.jpg": recruiting,
    "og-holdings.jpg": framed(30),
    "og-learn.jpg": framed(30),
    "og-performance.jpg": framed(30),
    "og-research.jpg": framed(30),
    "og-home.jpg": framed(70),
    # Already close to 1.905:1: resized, a pixel or two trimmed.
    "og-apply.jpg": framed(0),
    "og-contact.jpg": framed(0),
    "og-finance-clubs.jpg": framed(0),
}


def main() -> None:
    for name, fn in CARDS.items():
        out = fn(load(name))
        Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(
            OUT / name, quality=88, optimize=True, progressive=True
        )
        print(f"wrote {OUT / name}")


if __name__ == "__main__":
    main()
