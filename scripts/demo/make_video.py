#!/usr/bin/env python3
"""Builds the MathQuest overview video (720p, 30 fps) from the stills that capture.spec.ts films.

    python3 scripts/demo/make_video.py                    # full render to docs/media/mathquest-overview.mp4
    python3 scripts/demo/make_video.py --preview 12,30.5  # write PNG stills at those times to test-results/demo/preview

Needs Pillow, ffmpeg and the Inter font (Debian/Ubuntu: fonts-inter). Every graphic is drawn here; nothing is downloaded.
"""
from __future__ import annotations

import argparse
import math
import os
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FRAMES = ROOT / 'test-results' / 'demo' / 'frames'
MUSIC = ROOT / 'scripts' / 'demo' / 'assets' / 'music.m4a'
OUT = ROOT / 'docs' / 'media' / 'mathquest-overview.mp4'
URL = 'mathquest.moot.es'

W, H, FPS = 1280, 720, 30
NAVY_DEEP = (10, 19, 52)
NAVY = (27, 45, 107)
BLUE = (31, 95, 214)
GOLD = (251, 176, 45)
WHITE = (255, 255, 255)
MUTED = (184, 197, 232)

# ── helpers ──────────────────────────────────────────────────────────────────

FONT_DIRS = ['/usr/share/fonts/opentype/inter', '/usr/share/fonts/truetype/inter', '/usr/local/share/fonts', str(Path.home() / '.local/share/fonts'), '/Library/Fonts', str(Path.home() / 'Library/Fonts')]


@lru_cache(None)
def font(weight: str, size: int, display: bool = True) -> ImageFont.FreeTypeFont:
    names = [f'InterDisplay-{weight}.otf', f'Inter-{weight}.otf'] if display else [f'Inter-{weight}.otf']
    for d in FONT_DIRS:
        for n in names:
            p = Path(d) / n
            if p.exists():
                return ImageFont.truetype(str(p), size)
    for fallback in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        if Path(fallback).exists():
            print(f'warning: Inter not found, using {fallback}', file=sys.stderr)
            return ImageFont.truetype(fallback, size)
    return ImageFont.load_default()


def clamp(x: float, a: float = 0.0, b: float = 1.0) -> float:
    return max(a, min(b, x))


def ease_out(x: float) -> float:
    x = clamp(x)
    return 1 - (1 - x) ** 3


def ease_in_out(x: float) -> float:
    x = clamp(x)
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def prog(t: float, start: float, dur: float) -> float:
    return ease_out((t - start) / dur)


def with_opacity(img: Image.Image, op: float) -> Image.Image:
    if op >= 0.999:
        return img
    out = img.copy()
    out.putalpha(img.getchannel('A').point(lambda v: int(v * op)))
    return out


def paste(dst: Image.Image, img: Image.Image, xy: tuple[float, float], op: float = 1.0) -> None:
    if op <= 0.001:
        return
    dst.alpha_composite(with_opacity(img, op), (int(round(xy[0])), int(round(xy[1]))))


@lru_cache(None)
def rrect(w: int, h: int, r: int, fill: tuple, outline: tuple | None = None, width: int = 0) -> Image.Image:
    ss = 3
    im = Image.new('RGBA', (w * ss, h * ss), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle((0, 0, w * ss - 1, h * ss - 1), r * ss, fill=fill, outline=outline, width=width * ss)
    return im.resize((w, h), Image.LANCZOS)


@lru_cache(None)
def shadow(w: int, h: int, r: int, blur: int = 26, alpha: int = 120) -> Image.Image:
    pad = blur * 3
    im = Image.new('RGBA', (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle((pad, pad, pad + w, pad + h), r, fill=(0, 0, 0, alpha))
    return im.filter(ImageFilter.GaussianBlur(blur))


def wrap(text: str, f: ImageFont.FreeTypeFont, maxw: int) -> list[str]:
    lines, cur = [], ''
    for word in text.split():
        trial = f'{cur} {word}'.strip()
        if f.getlength(trial) <= maxw or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


@lru_cache(None)
def text_img(text: str, weight: str, size: int, fill: tuple, maxw: int = 2000, lh: float = 1.18, tracking: int = 0, display: bool = True) -> Image.Image:
    f = font(weight, size, display)
    lines = wrap(text, f, maxw)
    asc, desc = f.getmetrics()
    line_h = int(size * lh)
    widths = [f.getlength(l) + tracking * len(l) for l in lines]
    im = Image.new('RGBA', (int(max(widths)) + 8, line_h * (len(lines) - 1) + asc + desc + 6), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        if tracking:
            x = 0.0
            for ch in l:
                d.text((x, i * line_h), ch, font=f, fill=fill)
                x += f.getlength(ch) + tracking
        else:
            d.text((0, i * line_h), l, font=f, fill=fill)
    return im


@lru_cache(None)
def load(name: str, width: int | None = None) -> Image.Image:
    p = FRAMES / name
    if not p.exists():
        sys.exit(f'missing still {p}: run `npm run demo:capture` first')
    im = Image.open(p).convert('RGBA' if name.endswith('.png') else 'RGB')
    if width and im.width != width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    return im


# ── background ───────────────────────────────────────────────────────────────

@lru_cache(None)
def background_plate() -> Image.Image:
    bw, bh = W + 240, H + 160
    im = Image.new('RGB', (bw, bh), NAVY_DEEP)
    px = ImageDraw.Draw(im)
    for y in range(bh):  # vertical gradient
        k = y / bh
        px.line([(0, y), (bw, y)], fill=tuple(int(NAVY_DEEP[i] + (NAVY[i] - NAVY_DEEP[i]) * (0.35 + 0.65 * k)) for i in range(3)))
    glow = Image.new('RGBA', (bw, bh), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((bw * 0.55, -bh * 0.35, bw * 1.25, bh * 0.55), fill=(*BLUE, 120))
    g.ellipse((-bw * 0.25, bh * 0.55, bw * 0.35, bh * 1.35), fill=(*GOLD, 46))
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    im = im.convert('RGBA')
    im.alpha_composite(glow)
    glyphs = Image.new('RGBA', (bw, bh), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glyphs)
    gf = font('Medium', 26)
    symbols = '+ − × ÷ = π Σ √ %'.split()
    step = 92
    for row, y in enumerate(range(-20, bh, step)):
        for col, x in enumerate(range(-20 + (row % 2) * step // 2, bw, step)):
            gd.text((x, y), symbols[(row * 3 + col) % len(symbols)], font=gf, fill=(255, 255, 255, 13))
    im.alpha_composite(glyphs)
    return im


def background(t: float) -> Image.Image:
    plate = background_plate()
    x = 120 + 90 * math.sin(t * 0.11)
    y = 80 + 55 * math.cos(t * 0.09)
    return plate.crop((int(x), int(y), int(x) + W, int(y) + H)).copy()


# ── device frames ────────────────────────────────────────────────────────────

BAR = 30


@lru_cache(None)
def chrome_bar(w: int) -> Image.Image:
    bar = Image.new('RGBA', (w, BAR), (238, 241, 248, 255))
    d = ImageDraw.Draw(bar)
    for i, c in enumerate([(255, 95, 87), (254, 188, 46), (40, 200, 64)]):
        cx = 18 + i * 18
        d.ellipse((cx - 5, BAR // 2 - 5, cx + 5, BAR // 2 + 5), fill=c)
    pill_w = min(300, w - 160)
    pill = rrect(pill_w, 20, 10, (255, 255, 255, 255))
    bar.alpha_composite(pill, ((w - pill_w) // 2, 5))
    label = text_img(URL, 'Medium', 12, (95, 104, 125), display=False)
    bar.alpha_composite(label, ((w - label.width) // 2 + 6, 7))
    d.line([(0, BAR - 1), (w, BAR - 1)], fill=(220, 225, 236))
    return bar


@lru_cache(None)
def window_mask(w: int, h: int) -> Image.Image:
    return rrect(w, h, 12, (255, 255, 255, 255)).getchannel('A')


def window(content: Image.Image) -> Image.Image:
    w, h = content.width, content.height + BAR
    win = Image.new('RGBA', (w, h), (255, 255, 255, 255))
    win.alpha_composite(chrome_bar(w), (0, 0))
    win.paste(content.convert('RGBA'), (0, BAR))
    win.putalpha(window_mask(w, h))
    return win


def place_framed(frame: Image.Image, img: Image.Image, x: float, y: float, op: float = 1.0, scale: float = 1.0, r: int = 12) -> None:
    if scale != 1.0:
        nw, nh = max(1, round(img.width * scale)), max(1, round(img.height * scale))
        x += (img.width - nw) / 2
        y += (img.height - nh) / 2
        img = img.resize((nw, nh), Image.BICUBIC)
    sh = shadow(img.width, img.height, r)
    pad = (sh.width - img.width) // 2
    paste(frame, sh, (x - pad, y - pad + 18), op)
    paste(frame, img, (x, y), op)


def kenburns(name: str, cw: int, ch: int, z: float, fx: float, fy: float) -> Image.Image:
    src = load(name, 1600)
    sw, sh = src.size
    vw = sw / z
    vh = vw * ch / cw
    if vh > sh:
        vh = sh
        vw = vh * cw / ch
    x0 = clamp(fx * sw - vw / 2, 0, sw - vw)
    y0 = clamp(fy * sh - vh / 2, 0, sh - vh)
    return src.resize((cw, ch), Image.BICUBIC, box=(x0, y0, x0 + vw, y0 + vh))


@lru_cache(None)
def phone(name: str, sw: int = 228) -> Image.Image:
    shot = load(name)
    sh = round(sw * shot.height / shot.width)
    screen = shot.resize((sw, sh), Image.LANCZOS).convert('RGBA')
    screen.putalpha(rrect(sw, sh, 26, (255, 255, 255, 255)).getchannel('A'))
    bez = 11
    body = rrect(sw + bez * 2, sh + bez * 2, 36, (14, 19, 33, 255), outline=(70, 80, 105, 255), width=2)
    out = body.copy()
    out.alpha_composite(screen, (bez, bez))
    notch = rrect(70, 18, 9, (14, 19, 33, 255))
    out.alpha_composite(notch, ((out.width - 70) // 2, bez + 6))
    return out


# ── text block (left column) ─────────────────────────────────────────────────

TX, TW = 74, 318


def text_block(frame: Image.Image, t: float, kicker: str, title: str, sub: str, cy: int = 360) -> None:
    k = text_img(kicker.upper(), 'Bold', 15, GOLD, tracking=2, display=False)
    ti = text_img(title, 'Bold', 42, WHITE, maxw=TW, lh=1.12)
    su = text_img(sub, 'Regular', 20, MUTED, maxw=TW, lh=1.42, display=False)
    total = k.height + 14 + 4 + 22 + ti.height + 18 + su.height
    y = cy - total // 2
    a = prog(t, 0.10, 0.45)
    paste(frame, k, (TX - 14 * (1 - a), y), a)
    y += k.height + 14
    bar_w = int(52 * prog(t, 0.2, 0.5))
    if bar_w > 0:
        frame.alpha_composite(rrect(max(bar_w, 4), 4, 2, (*GOLD, 255)), (TX, y))
    y += 4 + 22
    a = prog(t, 0.28, 0.55)
    paste(frame, ti, (TX, y + 22 * (1 - a)), a)
    y += ti.height + 18
    a = prog(t, 0.48, 0.55)
    paste(frame, su, (TX, y + 16 * (1 - a)), a)


# ── segments ─────────────────────────────────────────────────────────────────

class Segment:
    dur = 3.0

    def render(self, t: float) -> Image.Image:
        raise NotImplementedError


class Screen(Segment):
    """Text on the left, a browser window on the right with slow camera moves; several shots crossfade inside the window."""
    CW, CH = 800, 450
    XF = 0.45

    def __init__(self, kicker: str, title: str, sub: str, shots: list[tuple], dur: float):
        self.kicker, self.title, self.sub, self.shots, self.dur = kicker, title, sub, shots, dur
        total = sum(s[1] for s in shots)
        self.spans, acc = [], 0.0
        for s in shots:
            span = s[1] / total * dur
            self.spans.append((acc, span))
            acc += span

    def content_at(self, i: int, t: float) -> Image.Image:
        name, _, z0, z1, f0, f1 = self.shots[i]
        start, span = self.spans[i]
        p = ease_in_out((t - start + (self.XF if i else 0)) / (span + self.XF))
        return kenburns(name, self.CW, self.CH, z0 + (z1 - z0) * p, f0[0] + (f1[0] - f0[0]) * p, f0[1] + (f1[1] - f0[1]) * p)

    def render(self, t: float) -> Image.Image:
        frame = background(t)
        text_block(frame, t, self.kicker, self.title, self.sub)
        i = max(j for j, (s, _) in enumerate(self.spans) if t >= s or j == 0)
        content = self.content_at(i, t)
        if i > 0 and t - self.spans[i][0] < self.XF:  # crossfade from the previous shot
            content = Image.blend(self.content_at(i - 1, t), content, ease_in_out((t - self.spans[i][0]) / self.XF))
        win = window(content)
        a = prog(t, 0.0, 0.7)
        place_framed(frame, win, 1280 - 62 - win.width + 40 * (1 - a), (H - win.height) / 2, op=a, scale=0.96 + 0.04 * a)
        return frame


class Duo(Segment):
    """Two windows: the student's device in front, the caregiver's page behind."""

    def __init__(self, kicker, title, sub, front, back, dur):
        self.kicker, self.title, self.sub, self.front, self.back, self.dur = kicker, title, sub, front, back, dur

    def render(self, t):
        frame = background(t)
        text_block(frame, t, self.kicker, self.title, self.sub)
        p = ease_in_out(t / self.dur)
        name, z0, z1, f = self.back
        back = window(kenburns(name, 620, 349, z0 + (z1 - z0) * p, *f))
        a = prog(t, 0.55, 0.7)
        place_framed(frame, back, 596 + 40 * (1 - a), 238, op=a, scale=0.96 + 0.04 * a)
        name, z0, z1, f = self.front
        front = window(kenburns(name, 430, 242, z0 + (z1 - z0) * p, *f))
        a = prog(t, 0.0, 0.7)
        place_framed(frame, front, 430 - 30 * (1 - a), 112, op=a, scale=0.96 + 0.04 * a)
        return frame


class Phones(Segment):
    def __init__(self, kicker, title, sub, items, dur):
        self.kicker, self.title, self.sub, self.items, self.dur = kicker, title, sub, items, dur

    def render(self, t):
        frame = background(t)
        text_block(frame, t, self.kicker, self.title, self.sub)
        for i, (name, label) in enumerate(self.items):
            ph = phone(name)
            x = 448 + i * 262
            y = (H - ph.height) / 2 - 14 + (i == 1) * -10
            a = prog(t, 0.15 + i * 0.22, 0.75)
            drift = -6 * ease_in_out(t / self.dur)
            place_framed(frame, ph, x, y + 46 * (1 - a) + drift, op=a, r=36)
            lab = text_img(label, 'SemiBold', 16, MUTED, display=False)
            paste(frame, lab, (x + (ph.width - lab.width) / 2, y + ph.height + 16 + drift), prog(t, 0.45 + i * 0.22, 0.5))
        return frame


class Chapter(Segment):
    def __init__(self, number: str, title: str, sub: str, dur: float = 2.4):
        self.number, self.title, self.sub, self.dur = number, title, sub, dur

    def render(self, t):
        frame = background(t + 40)
        num = text_img(self.number, 'Black', 150, (*GOLD, 255))
        a = prog(t, 0.05, 0.6)
        paste(frame, num, (TX - 40 * (1 - a), 175), a * 0.95)
        w = int(110 * prog(t, 0.25, 0.5))
        if w:
            frame.alpha_composite(rrect(max(w, 4), 6, 3, (*GOLD, 255)), (TX + 6, 372))
        ti = text_img(self.title, 'Bold', 66, WHITE)
        a = prog(t, 0.3, 0.55)
        paste(frame, ti, (TX, 400 + 24 * (1 - a)), a)
        su = text_img(self.sub, 'Regular', 28, MUTED, display=False)
        a = prog(t, 0.5, 0.55)
        paste(frame, su, (TX + 2, 490 + 18 * (1 - a)), a)
        return frame


class Title(Segment):
    def __init__(self, dur=4.6):
        self.dur = dur

    def render(self, t):
        frame = background(t)
        logo = load('logo.png', 150)
        a = prog(t, 0.05, 0.8)
        s = 0.86 + 0.14 * a
        lw, lh = round(logo.width * s), round(logo.height * s)
        paste(frame, logo.resize((lw, lh), Image.LANCZOS), ((W - lw) / 2, 150 + (logo.height - lh) / 2), a)
        wm = text_img('MathQuest', 'Bold', 78, WHITE)
        a = prog(t, 0.45, 0.6)
        paste(frame, wm, ((W - wm.width) / 2, 322 + 20 * (1 - a)), a)
        w = int(140 * prog(t, 0.75, 0.6))
        if w:
            frame.alpha_composite(rrect(max(w, 4), 5, 2, (*GOLD, 255)), ((W - w) // 2, 432))
        tag = text_img('Ontario math practice that adapts to your child', 'Regular', 28, MUTED, display=False)
        a = prog(t, 0.95, 0.6)
        paste(frame, tag, ((W - tag.width) / 2, 462 + 14 * (1 - a)), a)
        g = text_img('GRADES 5 TO 12  ·  ENGLISH AND FRENCH', 'SemiBold', 15, GOLD, tracking=2, display=False)
        paste(frame, g, ((W - g.width) / 2, 520), prog(t, 1.25, 0.6))
        return frame


def icon(kind: str) -> Image.Image:
    ss, size = 4, 64
    im = Image.new('RGBA', (size * ss, size * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((0, 0, size * ss - 1, size * ss - 1), fill=(*GOLD, 255))
    c, u = size * ss / 2, ss
    if kind == 'shield':
        d.polygon([(c, 14 * u), (c + 16 * u, 20 * u), (c + 15 * u, 36 * u), (c, 50 * u), (c - 15 * u, 36 * u), (c - 16 * u, 20 * u)], fill=NAVY)
        d.line([(c - 7 * u, 32 * u), (c - 2 * u, 37 * u), (c + 8 * u, 26 * u)], fill=GOLD, width=4 * u, joint='curve')
    elif kind == 'book':
        d.polygon([(c - 18 * u, 20 * u), (c - 2 * u, 23 * u), (c - 2 * u, 46 * u), (c - 18 * u, 43 * u)], fill=NAVY)
        d.polygon([(c + 18 * u, 20 * u), (c + 2 * u, 23 * u), (c + 2 * u, 46 * u), (c + 18 * u, 43 * u)], fill=NAVY)
    elif kind == 'mail':
        d.rounded_rectangle((c - 18 * u, 21 * u, c + 18 * u, 44 * u), 3 * u, fill=NAVY)
        d.line([(c - 16 * u, 23 * u), (c, 35 * u), (c + 16 * u, 23 * u)], fill=GOLD, width=3 * u, joint='curve')
    return im.resize((size, size), Image.LANCZOS)


class Trust(Segment):
    CARDS = [
        ('shield', 'Private by design', 'No ads and no trackers. Students need only a display name and a grade.'),
        ('book', 'Ontario curriculum', 'Built on the Ontario math curriculum for Grades 5 to 12, in English and French.'),
        ('mail', 'Invite-only', 'Families join by invitation, and caregivers approve every device.'),
    ]

    def __init__(self, dur=5.6):
        self.dur = dur

    def render(self, t):
        frame = background(t)
        k = text_img('BUILT FOR FAMILIES', 'Bold', 15, GOLD, tracking=2, display=False)
        paste(frame, k, ((W - k.width) / 2, 112), prog(t, 0.05, 0.5))
        ti = text_img('Safe, simple and made for home', 'Bold', 48, WHITE)
        a = prog(t, 0.15, 0.55)
        paste(frame, ti, ((W - ti.width) / 2, 142 + 18 * (1 - a)), a)
        cw, chh, gap = 344, 250, 30
        x0 = (W - (cw * 3 + gap * 2)) // 2
        for i, (kind, head, body) in enumerate(self.CARDS):
            a = prog(t, 0.45 + i * 0.2, 0.65)
            card = rrect(cw, chh, 20, (255, 255, 255, 20), outline=(255, 255, 255, 46), width=1).copy()
            card.alpha_composite(icon(kind), (28, 28))
            card.alpha_composite(text_img(head, 'Bold', 26, WHITE), (28, 110))
            card.alpha_composite(text_img(body, 'Regular', 17, MUTED, maxw=cw - 56, lh=1.45, display=False), (28, 150))
            paste(frame, card, (x0 + i * (cw + gap), 270 + 36 * (1 - a)), a)
        return frame


class Outro(Segment):
    def __init__(self, dur=5.2):
        self.dur = dur

    def render(self, t):
        frame = background(t)
        logo = load('logo.png', 112)
        a = prog(t, 0.05, 0.7)
        paste(frame, logo, ((W - logo.width) / 2, 168 + 16 * (1 - a)), a)
        wm = text_img('MathQuest', 'Bold', 44, WHITE)
        a = prog(t, 0.25, 0.6)
        paste(frame, wm, ((W - wm.width) / 2, 296 + 12 * (1 - a)), a)
        url = text_img(URL, 'Bold', 64, GOLD)
        a = prog(t, 0.5, 0.7)
        paste(frame, url, ((W - url.width) / 2, 372 + 18 * (1 - a)), a)
        w = int(url.width * prog(t, 0.85, 0.8))
        if w > 4:
            frame.alpha_composite(rrect(w, 3, 1, (255, 255, 255, 120)), ((W - url.width) // 2, 462))
        tag = text_img('Adaptive Ontario math practice for Grades 5 to 12', 'Regular', 22, MUTED, display=False)
        paste(frame, tag, ((W - tag.width) / 2, 486), prog(t, 1.0, 0.6))
        fade = clamp((t - (self.dur - 0.9)) / 0.9)
        if fade > 0:
            frame = Image.blend(frame, Image.new('RGBA', (W, H), (*NAVY_DEEP, 255)), ease_in_out(fade))
        return frame


# ── timeline ─────────────────────────────────────────────────────────────────

def timeline() -> list[tuple[Segment, float, str]]:
    """(segment, overlap with the next one, transition kind)."""
    S = Screen
    return [
        (Title(4.6), 0.6, 'wipe'),
        (Chapter('01', 'For caregivers', 'Set up in minutes'), 0.6, 'wipe'),
        (S('For caregivers', 'Sign in with an email link', 'No passwords to remember. MathQuest is invite-only.',
           [('c01_signin.jpg', 1, 1.55, 1.85, (0.5, 0.40), (0.5, 0.36))], 3.6), 0.5, 'fade'),
        (S('For caregivers', 'Add your children', 'A display name, a grade and a language. No email or birthday needed.',
           [('c03_addstudent.jpg', 1, 1.05, 1.3, (0.5, 0.5), (0.5, 0.55))], 3.8), 0.5, 'fade'),
        (Duo('For caregivers', 'You approve every device', "Your child's tablet shows a code. Enter it, and they're in.",
             ('s01_devicecode.jpg', 1.7, 1.85, (0.5, 0.42)), ('c04_approve.jpg', 1.2, 1.35, (0.5, 0.55)), 4.6), 0.6, 'wipe'),
        (Chapter('02', 'For students', 'Practice that adapts'), 0.6, 'wipe'),
        (S('For students', 'A quick check finds their level', 'A few questions, with no pass or fail. Practice starts in the right place.',
           [('s04_placement.jpg', 1, 1.1, 1.28, (0.5, 0.36), (0.5, 0.33))], 3.9), 0.5, 'fade'),
        (S('For students', 'Questions that grow with them', 'Right answers earn XP. Questions get harder as skills are mastered.',
           [('s06_question.jpg', 1, 1.05, 1.15, (0.5, 0.42), (0.5, 0.44)), ('s07_correct.jpg', 1.3, 1.15, 1.3, (0.5, 0.56), (0.5, 0.64))], 4.9), 0.5, 'fade'),
        (S('For students', 'Help, one step at a time', 'A nudge, then a first step, then a full worked example.',
           [('s08_hints.jpg', 1, 1.1, 1.25, (0.5, 0.6), (0.5, 0.7))], 4.0), 0.5, 'fade'),
        (S('For students', 'Mistakes become lessons', 'Feedback is kind and specific: it shows the step where things went off track.',
           [('s09_kindfeedback.jpg', 1, 1.2, 1.45, (0.5, 0.55), (0.42, 0.56))], 4.8), 0.5, 'fade'),
        (S('For students', 'Short lessons with pictures', 'Worked examples walk through each idea before practice.',
           [('s10_lesson.jpg', 1, 1.12, 1.22, (0.5, 0.45), (0.5, 0.5)), ('s11_workedexample.jpg', 1.2, 1.15, 1.3, (0.5, 0.5), (0.48, 0.55))], 4.4), 0.5, 'fade'),
        (S('For students', 'Motivation built in', 'Levels, badges, weekly challenges and a map of every skill.',
           [('s12_rewards.jpg', 1, 1.25, 1.4, (0.45, 0.42), (0.42, 0.45)), ('s13_skillmap.jpg', 1.1, 1.15, 1.3, (0.42, 0.55), (0.4, 0.62))], 5.0), 0.5, 'fade'),
        (Phones('Anywhere', 'Phone, tablet or computer', 'Download questions to practise offline. Switch to French at any time.',
                [('p01_phonequestion.jpg', 'Practise on a phone'), ('p02_offline.jpg', 'Works offline'), ('p03_french.jpg', 'En français')], 5.6), 0.6, 'wipe'),
        (Chapter('03', 'For caregivers', 'Stay in the loop'), 0.6, 'wipe'),
        (S('For caregivers', 'Family goals', 'Pick a reward the whole family works toward together.',
           [('c05_home.jpg', 1, 1.55, 1.7, (0.3, 0.45), (0.3, 0.4))], 3.8), 0.5, 'fade'),
        (S('For caregivers', 'Progress at a glance', 'Practice time, accuracy and mastery for every strand.',
           [('c06_progress.jpg', 1, 1.18, 1.3, (0.5, 0.38), (0.5, 0.36)), ('c07_bytopic.jpg', 1.2, 1.18, 1.32, (0.5, 0.62), (0.5, 0.66))], 5.4), 0.6, 'wipe'),
        (Trust(5.8), 0.6, 'fade'),
        (Outro(5.4), 0.0, ''),
    ]


class Timeline:
    def __init__(self):
        self.items = timeline()
        self.starts, t = [], 0.0
        for seg, ov, _ in self.items:
            self.starts.append(t)
            t += seg.dur - ov
        self.duration = self.starts[-1] + self.items[-1][0].dur

    def frame(self, T: float) -> Image.Image:
        active = [i for i, s in enumerate(self.starts) if s <= T < s + self.items[i][0].dur] or [len(self.items) - 1]
        i = active[0]
        seg, ov, kind = self.items[i]
        img = seg.render(T - self.starts[i])
        if len(active) > 1:
            j = active[1]
            nxt = self.items[j][0].render(T - self.starts[j])
            p = ease_in_out((T - self.starts[j]) / ov)
            img = wipe(img, nxt, p) if kind == 'wipe' else Image.blend(img, nxt, p)
        return img.convert('RGB')


def wipe(a: Image.Image, b: Image.Image, p: float) -> Image.Image:
    slant = 160
    edge = -slant + (W + slant * 2) * p
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).polygon([(0, 0), (edge + slant / 2, 0), (edge - slant / 2, H), (0, H)], fill=255)
    out = Image.composite(b, a, mask)
    d = ImageDraw.Draw(out)
    band = 10
    d.polygon([(edge + slant / 2, 0), (edge + slant / 2 + band, 0), (edge - slant / 2 + band, H), (edge - slant / 2, H)], fill=(*GOLD, 255))
    return out


# ── output ───────────────────────────────────────────────────────────────────

def render(out: Path, music: Path | None) -> None:
    tl = Timeline()
    n = int(round(tl.duration * FPS))
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_name(out.stem + '.partial.mp4')
    cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-']
    if music and music.exists():
        d = tl.duration
        cmd += ['-i', str(music), '-filter_complex', f'[1:a]atrim=0:{d:.3f},afade=t=in:d=0.8,afade=t=out:st={d - 3.5:.3f}:d=3.5,volume=0.9[a]', '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '128k']
    cmd += ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-t', f'{tl.duration:.3f}', str(tmp)]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(n):
        proc.stdin.write(tl.frame(f / FPS).tobytes())
        if f % (FPS * 5) == 0:
            print(f'  {f / FPS:5.1f}s / {tl.duration:.1f}s', flush=True)
    proc.stdin.close()
    if proc.wait() != 0:
        sys.exit('ffmpeg failed')
    os.replace(tmp, out)
    print(f'wrote {out} ({tl.duration:.1f}s, {out.stat().st_size / 1e6:.1f} MB)')


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', type=Path, default=OUT)
    ap.add_argument('--music', type=Path, default=MUSIC)
    ap.add_argument('--no-music', action='store_true')
    ap.add_argument('--preview', help='comma-separated times in seconds; writes PNGs instead of the video')
    ap.add_argument('--poster', type=Path, help='also write the still the app shows before play (title card, 960x540 WebP)')
    args = ap.parse_args()
    if args.preview:
        tl = Timeline()
        dst = ROOT / 'test-results' / 'demo' / 'preview'
        dst.mkdir(parents=True, exist_ok=True)
        print(f'duration {tl.duration:.1f}s; segments start at ' + ', '.join(f'{s:.1f}' for s in tl.starts))
        for ts in args.preview.split(','):
            tl.frame(float(ts)).save(dst / f't{float(ts):06.2f}.png')
        print(f'previews in {dst.relative_to(ROOT)}')
        return
    render(args.out, None if args.no_music else args.music)
    if args.poster:
        write_poster(args.poster)


def write_poster(path: Path) -> None:
    """The title card once everything on it has settled, as the small WebP the app shows until someone presses play."""
    still = Timeline().frame(3.2).resize((960, 540), Image.LANCZOS)
    path.parent.mkdir(parents=True, exist_ok=True)
    for q in (82, 72, 62):
        still.save(path, 'WEBP', quality=q, method=6)
        if path.stat().st_size < 60_000:
            break
    print(f'wrote {path} ({path.stat().st_size // 1000} kB)')


if __name__ == '__main__':
    main()
