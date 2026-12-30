# Aftertone

Ultra-light offline voice dictation for **macOS** (8.2 MB native AppKit app) and **Android** (9.3 MB APK).

- **Website:** https://zahintapadar.github.io/aftertone/
- **Downloads:** https://github.com/ZahinTapadar/aftertone/releases/tag/v0.6.0
- **macOS (v0.6.0, Apple Silicon, macOS 15+):** `Aftertone-0.6.0-macOS-arm64.dmg` (4.3 MB) / `.zip` (4.1 MB)
- **Android (v0.6.0, ARM64, Android 13+):** `Aftertone-0.6.0-Android-arm64.apk` (9.3 MB)

## Highlights
- **Dynamic Notch (macOS)** — click-through overlay matching the display's camera cutout, static dots when silent, 5 live lime bars when speaking.
- **Global solo-modifier hotkeys** — Left/Right Option, Control, Command, Shift, fn, or custom chords (tap-to-toggle or hold-to-talk).
- **Live-focus auto-paste** — always targets the window/field active when dictation finishes, with clipboard preservation and password-field protection.
- **Blood + WebAssembly core (196 KB)** — zero-import instant English cleanup, spoken translation command parsing, dictionary replacement, and activity stats.
- **On-device model library** — 38 TinyASR INT4 language packs (75 languages), Parakeet 110M, Fluid Speech Mini, Nemotron 3.5 ASR 0.6B, and optional Hy-MT3 1.8B (102 languages offline translation). All pinned by revision and SHA-256.
- **100% private** — audio stays in memory; zero accounts, zero telemetry, zero cloud servers.

## Licenses
- FluidVoice-derived macOS components: [GPLv3](licenses/FluidVoice-GPLv3.txt)
- Hy-MT3 1.8B model license: [Apache 2.0](licenses/Hy-MT3-LICENSE.txt)
- Voice activity detection: [libfvad (BSD)](licenses/libfvad-BSD.txt)
