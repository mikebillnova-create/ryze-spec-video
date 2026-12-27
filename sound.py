"""Makes public/mix.wav from src/timing.json, so sound and picture share one clock. Everything is synthesised here; no samples."""
import json, wave
import numpy as np
T = json.load(open("src/timing.json")); SR = 48000; F = T["fps"]
N = int(T["total"] / F * SR); mix = np.zeros((N, 2)); rng = np.random.default_rng(7)
t = lambda s: np.arange(int(s * SR)) / SR
def put(x, frame, gain=1.0, pan=0.0):
    i = int(frame / F * SR); x = x[: max(0, N - i)]
    mix[i:i + len(x), 0] += x * gain * (1 - max(0, pan)); mix[i:i + len(x), 1] += x * gain * (1 + min(0, pan))
def low(x, a):  # one-pole low-pass, a may be a curve
    y = np.empty_like(x); s = 0.0; a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def tick(f0=2100): x = t(.05); return np.sin(2*np.pi*f0*x) * np.exp(-x*140) + .4*rng.standard_normal(len(x)) * np.exp(-x*500)
def key(): x = t(.03); return rng.standard_normal(len(x)) * np.exp(-x*260)
def thud(f0=70): x = t(.32); return np.sin(2*np.pi*(f0*x + 5*(1-np.exp(-x*28)))) * np.exp(-x*11)
def bell(f0, d=.9): x = t(d); return (np.sin(2*np.pi*f0*x) + .35*np.sin(4*np.pi*f0*x) + .12*np.sin(6*np.pi*f0*x)) * np.exp(-x*5.5) * np.minimum(1, x*300)
def whoosh(d, up=True):
    x = t(d); e = np.sin(np.pi * x / d) ** 2; c = np.linspace(.02, .3, len(x)) if up else np.linspace(.3, .02, len(x)); return low(rng.standard_normal(len(x)), c) * e
def pad(notes, d, bright=.05):
    x = t(d); y = sum(np.sin(2*np.pi*n*x) + .5*np.sin(2*np.pi*n*1.004*x) + .25*np.sin(4*np.pi*n*x) for n in notes) / len(notes)
    return y * np.minimum(1, x / .5) * np.minimum(1, (d - x) / .6)
sec = lambda a, b: (b - a) / F
put(pad([55, 82.4, 110], sec(0, T["audit"]) + .5), 0, .16)
for i, f in enumerate(range(0, T["zoom"] + 6, 15)): put(tick(2100 if i % 2 == 0 else 1650), f, .34)
put(whoosh(sec(T["zoom"], T["grid"]) + .25, up=False), T["zoom"] - 2, .9); put(thud(52), T["grid"], .75)
put(thud(60), T["audit"] + 7, .4); put(pad([65.4, 98, 130.8], sec(T["audit"], T["click"]) + .6), T["audit"], .13)
for f in np.linspace(T["type"], T["rows"][0] - 6, 24): put(key(), f, .16 + .06 * rng.random(), rng.uniform(-.3, .3))
for i, f in enumerate(T["rows"]): put(thud(82 - i * 7), f + 3, .7); put(tick(900), f + 3, .16)
put(tick(1500), T["click"], .55); put(tick(1100), T["click"] + 2, .35)
for f, n in zip(T["fixed"], (523.25, 659.25, 783.99, 1046.5)): put(bell(n), f, .2)
put(whoosh(1.5), T["click"] + 8, .5)
put(pad([130.8, 196, 261.6, 329.6], sec(T["click"], T["total"]) + .2), T["click"] + 4, .15)
put(whoosh(.8), T["end"] - 12, .6); put(thud(65), T["end"] + 6, .7)
for i, n in enumerate((523.25, 783.99, 1046.5)): put(bell(n, 1.6), T["end"] + 8 + i * 3, .16)
mix = np.tanh(mix * 1.25); mix *= .84 / np.abs(mix).max(); mix[-4800:] *= np.linspace(1, 0, 4800)[:, None]
with wave.open("public/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
print("mix.wav", round(N / SR, 2), "s, peak", round(float(np.abs(mix).max()), 2))
