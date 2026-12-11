"""Synthesise the game's sound effects (no recordings, no music) into assets/sounds/*.wav.

Run:  python3 scripts/make-sounds.py
Pure standard library, so it runs anywhere. Output is deterministic (fixed seed).
"""
import math
import os
import random
import struct
import wave

SR = 22050
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sounds')
random.seed(1909)


def lowpass(xs, cutoff):
    a = 1 - math.exp(-2 * math.pi * cutoff / SR)
    y, out = 0.0, []
    for x in xs:
        y += a * (x - y)
        out.append(y)
    return out


def highpass(xs, cutoff):
    lp = lowpass(xs, cutoff)
    return [x - l for x, l in zip(xs, lp)]


def noise(n):
    return [random.uniform(-1, 1) for _ in range(n)]


def normalise(xs, peak=0.9):
    m = max(abs(x) for x in xs) or 1
    return [x * peak / m for x in xs]


def loopable(xs, fade_s=0.6):
    """Crossfade the tail into the head so the clip loops without a click."""
    f = int(fade_s * SR)
    body = xs[: len(xs) - f]
    for i in range(f):
        t = i / f
        body[i] = body[i] * t + xs[len(xs) - f + i] * (1 - t)
    return body


def mix(*tracks):
    n = max(len(t) for t in tracks)
    out = [0.0] * n
    for t in tracks:
        for i, v in enumerate(t):
            out[i] += v
    return out


def save(name, xs, peak=0.9):
    os.makedirs(OUT, exist_ok=True)
    xs = normalise(xs, peak)
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, x)) * 32767)) for x in xs))
    print('wrote', name, f'{len(xs) / SR:.2f}s')


def burst(n, cutoff, decay):
    """A short noise burst with exponential decay."""
    src = lowpass(noise(n), cutoff)
    return [v * math.exp(-i / (decay * SR)) for i, v in enumerate(src)]


def place(track, clip, at, gain=1.0):
    for i, v in enumerate(clip):
        j = at + i
        if 0 <= j < len(track):
            track[j] += v * gain


# ───────────── ambience loops ─────────────
def lava():
    n = int(9.6 * SR)
    # deep rumble: low-passed noise, slowly breathing
    rumble = lowpass(lowpass(noise(n), 90), 120)
    rumble = [v * (0.75 + 0.25 * math.sin(2 * math.pi * i / n * 2)) for i, v in enumerate(rumble)]
    # a fire-like hiss
    hiss = lowpass(highpass(noise(n), 900), 4000)
    hiss = [v * 0.06 * (0.6 + 0.4 * math.sin(2 * math.pi * i / n * 3 + 1)) for i, v in enumerate(hiss)]
    # crackles and pops
    crack = [0.0] * n
    for _ in range(170):
        c = highpass(burst(int(0.012 * SR), 6000, 0.003), 1500)
        place(crack, c, random.randrange(n), random.uniform(0.15, 0.6))
    # slow molten bubbles: a soft low "blup" with rising pitch
    for _ in range(7):
        L = int(0.22 * SR)
        f0 = random.uniform(70, 110)
        clip, ph = [], 0.0
        for i in range(L):
            t = i / L
            ph += 2 * math.pi * f0 * (1 + 1.5 * t) / SR
            clip.append(math.sin(ph) * math.sin(math.pi * t) ** 2)
        place(crack, clip, random.randrange(n), 0.35)
    return loopable(mix([v * 28 for v in rumble], [v * 4 for v in hiss], crack))


def sea():
    n = int(9.6 * SR)
    base = lowpass(noise(n), 500)
    waves = []
    for i, v in enumerate(base):
        t = i / n
        swell = 0.25 + 0.75 * max(0, math.sin(2 * math.pi * t * 3)) ** 3
        waves.append(v * swell)
    foam = lowpass(highpass(noise(n), 1500), 5000)
    foam = [v * 0.25 * max(0, math.sin(2 * math.pi * (i / n) * 3 - 0.4)) ** 4 for i, v in enumerate(foam)]
    return loopable(mix(waves, foam))


def wind(level=1.0):
    n = int(9.6 * SR)
    a = lowpass(highpass(noise(n), 200), 700)
    b = lowpass(highpass(noise(n), 500), 1400)
    out = []
    for i in range(n):
        t = i / n
        s1 = 0.6 + 0.4 * math.sin(2 * math.pi * t * 2)
        s2 = 0.5 + 0.5 * math.sin(2 * math.pi * t * 3 + 2)
        out.append((a[i] * s1 + b[i] * 0.5 * s2) * level)
    return loopable(out)


def chirp(f0, f1, dur, vib=0.0):
    L = int(dur * SR)
    out, ph = [], 0.0
    for i in range(L):
        t = i / L
        f = f0 + (f1 - f0) * t + vib * math.sin(2 * math.pi * 30 * t)
        ph += 2 * math.pi * f / SR
        out.append(math.sin(ph) * math.sin(math.pi * t))
    return out


def crickets():
    n = int(9.6 * SR)
    track = [v * 0.5 for v in wind(0.6)] + [0.0] * (n - len(wind(0.6)))
    track = track[:n]
    t = 0.3
    while t < 9.0:
        for k in range(3):
            place(track, chirp(4300, 4400, 0.03), int((t + k * 0.06) * SR), 0.12)
        t += random.uniform(0.55, 0.9)
    return loopable(track)


def meadow():
    n = int(9.6 * SR)
    track = [v * 0.35 for v in lowpass(highpass(noise(n), 150), 600)]
    t = 0.4
    while t < 9.0:
        # little birds: quick upward sweeps in a short phrase
        base = random.uniform(2400, 3400)
        for k in range(random.randint(2, 4)):
            place(track, chirp(base, base * 1.35, 0.07, vib=60), int((t + k * 0.11) * SR), 0.18)
        t += random.uniform(1.2, 2.4)
    return loopable(track)


# ───────────── one-shots ─────────────
def step():
    """Landing on a stone: a low thud with grit, and a light click of the shoe."""
    L = int(0.42 * SR)
    thud, ph = [], 0.0
    for i in range(L):
        t = i / SR
        f = 55 + 75 * math.exp(-t * 28)
        ph += 2 * math.pi * f / SR
        thud.append(math.sin(ph) * math.exp(-t * 11))
    grit = [v * 3.5 for v in burst(L, 1800, 0.05)]
    click = highpass(burst(int(0.02 * SR), 7000, 0.004), 2500)
    return mix(thud, grit, [v * 0.5 for v in click])


def bell(freqs, dur, decay):
    L = int(dur * SR)
    out = [0.0] * L
    for k, f in enumerate(freqs):
        for p, amp in ((1, 1.0), (2.76, 0.35), (5.4, 0.12)):
            for i in range(L):
                t = i / SR
                out[i] += amp * math.sin(2 * math.pi * f * p * t) * math.exp(-t * decay * p) * (1 - math.exp(-t * 300))
    return out


def complete():
    L = int(3.2 * SR)
    out = [0.0] * L
    for k, f in enumerate((523.25, 659.25, 783.99, 1046.5)):
        place(out, bell([f], 3.2 - k * 0.18, 1.6), int(k * 0.18 * SR), 1.0)
    return out


def chime():
    return bell([880.0, 1318.5], 1.4, 2.6)


if __name__ == '__main__':
    save('lava.wav', lava(), 0.85)
    save('sea.wav', sea(), 0.8)
    save('wind.wav', wind(), 0.7)
    save('crickets.wav', crickets(), 0.7)
    save('meadow.wav', meadow(), 0.7)
    save('step.wav', step(), 0.95)
    save('complete.wav', complete(), 0.8)
    save('chime.wav', chime(), 0.7)
