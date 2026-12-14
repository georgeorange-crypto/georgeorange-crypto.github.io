"""Counterpoint, three short movements for a synthetic chamber ensemble.

Run with Python 3.10+, NumPy, SciPy and SoundFile (libsndfile with MP3 support).
Each row is a bar in 3/4. A duration after a slash is in quarter-note beats.
Chord tones, low to high, also give the order of the inner figures.
"""

from pathlib import Path

MOUNTAINS = [
    ("D2 A2 F3 A3 E4", "A4 D5 E5/0.5 C5/0.5"),
    ("C2 G2 E3 A3 D4", "D5/2 A4"),
    ("Bb1 F2 D3 A3 C4", "F4/1.5 G4/0.5 A4"),
    ("A1 E2 G3 C#4 E4", "E4/2 ./0.5 A4/0.5"),
    ("G1 D2 F3 Bb3 D4", "Bb4 D5 F5"),
    ("F1 C2 A2 E3 A3", "E5/1.5 C5/0.5 A4"),
    ("E2 B2 G3 D4 F4", "B4/0.5 C5/0.5 D5 G4"),
    ("A1 E2 G3 C#4 E4", "A4/2.5 ./0.5"),
    ("Bb1 F2 A2 D3 F3", "A4 D5 E5/0.5 C5/0.5"),
    ("G1 D2 A2 Bb3 F4", "D5/1.5 F5/0.5 G5"),
    ("C2 G2 E3 Bb3 D4", "A5/0.5 G5/0.5 E5 D5"),
    ("F1 C2 A2 E3 A3", "C5/2 A4"),
    ("G1 D2 F3 A3 Bb3", "G4 Bb4 D5"),
    ("A1 E2 G3 C#4 E4", "F5/0.5 E5/0.5 C#5/1.5 A4/0.5"),
    ("D2 A2 D3 F3 A3", "D5/2 A4"),
    ("D2 A2 F3 A3 E4", "D4/3"),
]
TIDES = [
    ("D2 A2 F3 A3 C4", "./0.5 A4/0.5 D5/0.5 E5/0.5 C5"),
    ("E2 Bb2 G3 C4 D4", "G4/0.5 A4/0.5 Bb4 G4"),
    ("F2 C3 A3 C4 E4", "F4/0.5 A4/0.5 C5/0.5 E5/0.5 G5"),
    ("A1 E2 G3 C#4 E4", "E5/1.5 C#5/0.5 A4"),
    ("Bb1 F2 D3 F3 A3", "D5/0.5 F5/0.5 A5/1.5 F5/0.5"),
    ("C2 G2 E3 G3 Bb3", "G5 E5 D5/0.5 C5/0.5"),
    ("D2 A2 F3 C4 E4", "A4/0.5 D5/0.5 E5/0.5 C5/0.5 D5"),
    ("F2 C3 A3 C4 D4", "A4/2 ."),
    ("G1 D2 Bb2 D3 A3", "Bb4/0.5 D5/0.5 F5 A5"),
    ("A1 E2 C3 E3 G3", "G5/1.5 E5/0.5 C5"),
    ("Bb1 F2 D3 F3 A3", "F5/0.5 D5/0.5 A4/0.5 D5/0.5 F5"),
    ("B1 G2 D3 F3 G3", "D5/0.5 B4/0.5 G4 D5"),
    ("C2 G2 E3 G3 D4", "E5 G5 B5/0.5 G5/0.5"),
    ("C#2 G2 E3 A3 Bb3", "Bb5 A5/0.5 G5/0.5 E5"),
    ("D2 A2 F3 A3 C4", "A5 D6/1.5 A5/0.5"),
    ("A1 E2 G3 C#4 E4", "G5/0.5 F5/0.5 E5 C#5"),
    ("Bb1 F2 A2 D3 F3", "D5/2 F5"),
    ("G1 D2 A2 Bb2 F3", "C5/0.5 Bb4/0.5 A4 G4"),
    ("A1 E2 G3 D4 E4", "A4 D5 E5/0.5 C5/0.5"),
    ("D2 A2 F3 A3 E4", "D5/3"),
]
GARDEN = [
    ("D2 A2 F#3 A3 E4", "A4/1.5 D5/1.5"),
    ("B1 F#2 D3 A3 C#4", "E5 C#5/2"),
    ("G1 D2 B2 F#3 A3", ". B4 A4"),
    ("F#1 C#2 A2 D3 F#3", "F#4/3"),
    ("E2 B2 G3 B3 D4", "G4 B4 E5"),
    ("A1 E2 G3 D4 E4", "D5/1.5 B4/0.5 A4"),
    ("D2 A2 F#3 A3 E4", "F#4/0.5 A4/0.5 E5/2"),
    ("C2 G2 E3 G3 D4", "C5/2 ."),
    ("Bb1 F2 D3 A3 C4", "A4 D5 E5/0.5 C5/0.5"),
    ("G1 D2 Bb2 D3 A3", "D5/1.5 Bb4/0.5 G4"),
    ("A1 E2 G3 C#4 E4", "A4 C#5 E5"),
    ("B1 F#2 D3 A3 C#4", "F#5/2 D5"),
    ("G1 D2 A2 B2 F#3", "A5/1.5 F#5/0.5 D5"),
    ("A1 E2 G3 D4 E4", "E5/2 C#5"),
    ("D2 A2 F#3 A3 E4", "D5/2 A4"),
    ("D2 A2 D3 F#3 A3", "D4/3"),
]

# Identifier, seconds per bar, bars and dynamic contour.
SUITE = [
    (
        "mountains",
        3.6,
        MOUNTAINS,
        [
            0.72,
            0.62,
            0.62,
            0.57,
            0.72,
            0.7,
            0.8,
            0.54,
            0.8,
            0.91,
            1,
            0.75,
            0.71,
            0.68,
            0.58,
            0.42,
        ],
    ),
    (
        "tides",
        3.0,
        TIDES,
        [
            0.56,
            0.58,
            0.65,
            0.6,
            0.78,
            0.76,
            0.73,
            0.56,
            0.68,
            0.73,
            0.8,
            0.84,
            0.89,
            0.95,
            1,
            0.92,
            0.77,
            0.65,
            0.56,
            0.42,
        ],
    ),
    (
        "garden",
        4.0,
        GARDEN,
        [
            0.65,
            0.56,
            0.51,
            0.46,
            0.55,
            0.56,
            0.68,
            0.52,
            0.64,
            0.6,
            0.77,
            0.8,
            0.85,
            0.72,
            0.58,
            0.42,
        ],
    ),
]


def pitch(key):
    return 12 * (int(key[-1]) + 1) + (
        "C",
        "C#",
        "D",
        "Eb",
        "E",
        "F",
        "F#",
        "G",
        "Ab",
        "A",
        "Bb",
        "B",
    ).index(key[:-1])


def perform(movement, score, dynamics, channel):
    """Send scored notes to an audio renderer or a MIDI writer.

    Channels are keyboard melody, accompaniment, two bowed voices, harp,
    octave doubling and high harp. All durations include natural sustain.
    """
    for i, ((chord, melody), dynamic) in enumerate(zip(score, dynamics)):
        t = i * 3
        bass, fifth, low, mid, high = map(pitch, chord.split())
        final = i == len(score) - 1
        channel(1, bass, t, 3.5, 0.57 * dynamic, -0.18)
        channel(1, fifth, t + 0.042, 3, 0.29 * dynamic, -0.3)
        # Viola counter-line, suspended through chord changes.
        channel(2, low, t + 0.08, 3.12, 0.25 * dynamic, 0.32)
        if i > 1:
            channel(3, mid, t + 0.19, 2.92, 0.16 * dynamic, -0.44)
        if not final and movement == 1:
            for j, k in enumerate([fifth, low, mid, high, mid, low]):
                channel(
                    4,
                    k,
                    t + j * 0.5,
                    1.7,
                    (0.33 if j % 3 == 0 else 0.24) * dynamic,
                    -0.54 + j * 0.15,
                )
        elif not final:
            for j, k in enumerate([low, mid, high]):
                channel(
                    1, k, t + [0.09, 0.56, 1.08][j], 3, 0.31 * dynamic, -0.46 + j * 0.18
                )
            if i % 2 == 0:
                channel(4, high + 12, t + 2.48, 2, 0.18 * dynamic, 0.55)
            if movement == 2 and i % 4 == 1:
                for j, k in enumerate([low, mid, high]):
                    channel(6, k + 12, t + 0.53 + j * 0.51, 1.9, 0.165 * dynamic, -0.55)
        else:
            channel(1, low, t + 0.15, 4, 0.31, -0.1)
            channel(1, mid, t + 0.27, 4, 0.24, 0.35)
        cursor = 0
        for n in melody.split():
            key, _, length = n.partition("/")
            beats = float(length or 1)
            if key != ".":
                k = pitch(key)
                channel(
                    0,
                    k,
                    t + cursor + 0.037,
                    beats + 0.85,
                    dynamic * (1 if cursor == 0 else 0.89),
                    0.15,
                )
                if movement == 1 and 8 <= i <= 15:
                    channel(5, k - 12, t + cursor + 0.1, beats, 0.28 * dynamic, -0.42)
            cursor += beats


if __name__ == "__main__":
    from render import render

    destination = Path(__file__).resolve().parents[1] / "public" / "music"
    destination.mkdir(parents=True, exist_ok=True)
    for i, movement in enumerate(SUITE):
        render(destination, i, *movement)
