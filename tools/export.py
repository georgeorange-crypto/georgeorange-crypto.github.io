"""Export the melody for the listening guide, and all parts as Type 1 MIDI."""

import json
from pathlib import Path
from struct import pack

from score import SUITE, perform

ROOT = Path(__file__).resolve().parents[1]
PPQ = 480


def variable(n):
    result = [n & 127]
    while n > 127:
        n >>= 7
        result.insert(0, 128 | (n & 127))
    return bytes(result)


def chunk(data):
    return b"MTrk" + pack(">I", len(data)) + data


def write_midi(name, seconds, parts):
    header = b"MThd" + pack(">IHHH", 6, 1, 1 + len(parts), PPQ)
    tempo = round(seconds / 3 * 1_000_000).to_bytes(3, "big")
    tracks = [
        chunk(b"\0\xff\x51\x03" + tempo + b"\0\xff\x58\x04\x03\x02\x18\x08\0\xff\x2f\0")
    ]
    # Separate channels for overlapping voices.
    for channel, (program, events) in enumerate(parts):
        data = bytes([0, 192 + channel, program])
        previous = 0
        for tick, key, velocity in sorted(events):
            data += variable(tick - previous) + bytes([144 + channel, key, velocity])
            previous = tick
        tracks.append(chunk(data + b"\0\xff\x2f\0"))
    (ROOT / "public" / "music" / (name + ".mid")).write_bytes(header + b"".join(tracks))


def arrange(movement, name, seconds, bars, dynamics):
    melody = []
    parts = [(program, []) for program in (0, 0, 41, 41, 46, 0, 46)]

    # Shorten sustained notes at the next attack on the same MIDI key.
    def add(channel, key, start, duration, level, pan):
        if channel == 0:
            start = round(start * 2) / 2
            duration -= 0.85
            melody.append([start, duration, key])
        notes[channel].append((key, start, duration, level))

    notes = [[] for _ in parts]
    perform(movement, bars, dynamics, add)
    for (_, events), track in zip(parts, notes):
        next_attack = {}
        for key, start, duration, level in sorted(
            track, key=lambda n: n[1], reverse=True
        ):
            tick = round(PPQ * start)
            end = min(
                round(PPQ * (start + duration)), next_attack.get(key, float("inf"))
            )
            events.extend([(tick, key, round(104 * level)), (end, key, 0)])
            next_attack[key] = tick
    write_midi(name, seconds, parts)
    return dict(id=name, bar=seconds, bars=len(bars), notes=melody)


if __name__ == "__main__":
    result = [arrange(i, *m) for i, m in enumerate(SUITE)]
    (ROOT / "src" / "data" / "melody.json").write_text(json.dumps(result) + "\n")
