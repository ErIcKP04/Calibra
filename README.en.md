<div align="center">

<img src="docs/logo.png" width="96" alt="Logo" />

# Calibra

**Carry your aim from one game to another without relearning it.**

[![Download](https://img.shields.io/badge/download-Windows-0ea5e9?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/ErIcKP04/Calibra/releases/latest)
&nbsp;
![License GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-8b5cf6?style=for-the-badge)

[Versão em português](README.md)

</div>

Calibra is a modern Windows app to convert and match mouse sensitivity between FPS games. The interface and the built-in guide are in Brazilian Portuguese.

## Features

- **Converter** between any pair of games, plus a table with every game at once.
- **Physical sensitivity**: cm/360°, in/360°, deg/mm, MPI, counts per turn, degrees per count.
- **Manual measurement (safe)**: with a ruler, or by recording your own hand-made 360° turn via Raw Input (read-only, nothing is sent to the game). Tag attempts as exact / overshoot / undershoot to bound the true value.
- **CPI calibration** and a **lock** that keeps your cm/360° when you change CPI.
- **Saved measured games** usable like built-in presets.
- **Auto-turn repeater and bisection fine-tuner** *(optional, off by default)*: same residual-preserving algorithm as the original, with a convergence chart and CSV export.
- **Global hotkeys**, configurable (defaults match the original: `Alt+Backspace`, `Alt+Shift+Backspace`, `Alt+\`, `Alt+-`, `Alt+=`, `Alt+0`, `Alt+,`, `Alt+.`, `Alt+/`).

## Safety

The app never opens, reads or modifies game processes or files. The converter and manual measurement modes are safe. The optional auto-turn sends **synthetic mouse input** (`SendInput`), which some anti-cheats (Vanguard, FACEIT, ESEA, EAC, BattlEye…) can detect, so it ships disabled and requires reading a warning first. Use it only in games without anti-cheat, offline/practice modes, or aim trainers.

## Download

Get the portable `.exe` or the installer from **[Releases](https://github.com/ErIcKP04/Calibra/releases/latest)**. Windows 10/11, 64-bit. If SmartScreen appears (the app is not code-signed), click *More info → Run anyway*.

## Build from source

```bash
npm install
npm start      # build UI and launch
npm run dist   # build Windows executables into release/
```

Stack: Electron, React (Vite), koffi (`user32.dll` Raw Input / SendInput).

## Credits & license

Inspired by and based on the ideas and math of **[Sensitivity Matcher](https://github.com/KovaaK/SensitivityMatcher)** by KovaaK and contributors. Not affiliated with KovaaK's. Licensed under **[GPL-3.0-or-later](LICENSE)**, same as the original.
