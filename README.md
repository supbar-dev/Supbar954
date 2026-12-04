# Supbar954

A step-by-step calculator for **STPM 954 Mathematics (T)**. Every answer comes with its working: wizards for all 18 syllabus
topics (equations, matrices, vectors, integration with a technique advisor, differential equations, statistics ...), a board view
that keeps the steps connected, colour-coded symbols, and a Present mode for the classroom.

Vite + vanilla JavaScript, [Giac/Xcas](https://www-fourier.univ-grenoble-alpes.fr/~parisse/giac.html) (via
[@basthon/xcas-wasm](https://www.npmjs.com/package/@basthon/xcas-wasm)) for the computer algebra, MathLive for input, KaTeX for output.

## Run it

    npm install
    npm run dev          # http://localhost:5173/  (also reachable from an iPad on the same Wi-Fi)

Tests run in the browser on the dev server: `/tests.html` (engine), `/wizards.html` (every wizard). See `TESTING.md` and `NOTES.md`.

## Windows app

    npm run desktop      # makes release/Supbar954-win32-x64/Supbar954.exe

Copy the whole folder to another PC to use it there; it needs no internet. The app is not signed, so Windows may warn on
first start.

    npm run installer    # also makes release/installer/Supbar954-Setup-<version>.exe

The setup wizard shows the licence, lets the user choose the folder, adds desktop and Start menu shortcuts and an
uninstaller, and needs no administrator password. Anyone who is given it must also be able to get the source (GPL-3.0).

## Versions

New work is listed under `[Unreleased]` in `CHANGELOG.md`. To make a version: commit, then `npm run release -- 0.52.0`
(a new feature raises the middle number, a fix the last), then `npm run desktop`. The release is tagged `v0.52.0`.

## Licence

Supbar954 is free software under the **GNU General Public License, version 3 or later** (see `LICENSE`), because it ships the Giac
computer algebra system (GPL-3.0-or-later). You may use, study, change and share it under the same licence; the complete source of
the version you are using is at <https://github.com/supbar-dev/Supbar954>.

Third-party components: Giac/Xcas (GPL-3.0-or-later), MathLive (MIT), KaTeX (MIT, fonts under the SIL OFL), Vite (MIT), Electron (MIT).
