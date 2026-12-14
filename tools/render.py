"""Deterministic stereo synthesis. All waveforms and room responses are generated here."""

import numpy as np
from scipy import signal
import soundfile as sf
from score import perform

SR = 44100
TAU = np.pi * 2


def room(rng, length):
    # Early reflections followed by a diffuse, progressively darker tail.
    t = np.arange(int(SR * length)) / SR
    ir = np.zeros_like(t)
    for freq, decay, gain in [(700, 2.9, 1.4), (3100, 2.1, 0.6), (7200, 1.1, 0.3)]:
        noise = signal.sosfilt(
            signal.butter(2, freq, fs=SR, output="sos"), rng.normal(size=len(t))
        )
        ir += gain * noise * np.exp(-6.9 * t / decay)
    ir[: int(0.038 * SR)] = 0
    ir *= 0.11 / np.linalg.norm(ir)
    for delay, level in zip(
        [0.027, 0.044, 0.072, 0.109, 0.164], [0.12, -0.085, 0.07, 0.063, -0.045]
    ):
        ir[int((delay + rng.uniform(-0.003, 0.003)) * SR)] += level
    return ir


def render(folder, movement, name, bar, score, dynamics):
    rng = np.random.default_rng(731 + movement)
    mix = np.zeros((int((bar * len(score) + 5) * SR), 2), dtype=np.float32)
    beat = bar / 3

    def note(channel, key, start, beats, level, pan):
        voice = ("felt", "felt", "bow", "bow", "harp", "felt", "harp")[channel]
        f = 440 * 2 ** ((key - 69) / 12)
        onset = round((0.13 + beat * start + rng.normal(0, 0.009)) * SR)
        duration = beats * beat
        t = np.arange(round((duration + 2.2) * SR)) / SR
        y = np.zeros_like(t)
        if voice == "bow":
            # Two gently detuned voices with a delayed vibrato and soft bow change.
            for cents in (-4.5, 4.5):
                phase = TAU * f * t * 2 ** (cents / 1200)
                phase += (
                    0.00033
                    * f
                    * np.sin(TAU * rng.uniform(4.7, 5.2) * t)
                    * np.minimum(1, t * 1.6)
                )
                for j, amp in enumerate(
                    [1, 0.46, 0.26, 0.11, 0.085, 0.054, 0.036, 0.02], 1
                ):
                    y += 0.5 * amp * np.sin(j * phase + rng.uniform(-0.24, 0.24))
            y *= np.sin(np.minimum(1, t / 0.62) * np.pi / 2) ** 2
            y *= np.exp(-(np.maximum(0, t - duration + 0.16) ** 2) * 3.4)
            y *= 0.8 + 0.2 * np.sin(np.pi * t / duration)
        else:
            harp = voice == "harp"
            partials = (
                [1, 0.43, 0.16, 0.098, 0.065, 0.04, 0.022, 0.011, 0.006]
                if not harp
                else [1, 0.32, 0.13, 0.045, 0.016]
            )
            for i, amp in enumerate(partials, 1):
                stretch = np.sqrt(1 + 0.00011 * i * i)
                phase = TAU * f * i * stretch * t
                decay = (
                    (0.51 + 0.092 * i**1.35) * (f / 330) ** 0.28 * (1.55 if harp else 1)
                )
                vibrating = 0.62 * np.sin(phase) + 0.38 * np.sin(phase * 1.00145)
                y += amp * vibrating * np.exp(-decay * t)
            y *= 1 - np.exp(-t * (190 if harp else 230))
            y *= np.exp(-np.maximum(t - duration, 0) * 4.3)
            y += 0.024 * rng.normal(size=len(t)) * np.exp(-t * 148)
        level *= rng.uniform(0.96, 1.04)
        mix[onset : onset + len(t)] += (level * y)[:, None] * np.sqrt(
            [(1 - pan) / 2, (1 + pan) / 2]
        )

    perform(movement, score, dynamics, note)

    for channel in range(2):
        dry = mix[:, channel]
        wet = signal.fftconvolve(dry, room(rng, 3.15))[: len(dry)]
        mix[:, channel] = dry + 0.85 * wet
    mix = signal.sosfilt(signal.butter(2, 32, "high", fs=SR, output="sos"), mix, axis=0)
    mix = np.tanh(0.88 * mix)
    mix *= 0.78 / np.max(np.abs(mix))
    mix[-2 * SR :] *= np.linspace(1, 0, 2 * SR)[:, None]
    sf.write(str(folder / (name + ".mp3")), mix, SR)
    print(name, len(mix) / SR, "seconds", flush=True)
