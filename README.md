# Pulsar X2H — Hardware Showcase

## Overview
A monochrome hardware showcase page for the **Pulsar X2H** high-hump symmetrical esports gaming mouse. Built with clean Swiss-inspired typography, `tabular-nums` telemetry metrics, and interactive buyer decision tools.

## Features
- **Hero Hardware Showcase**: High-contrast monochrome frame featuring `pulsarX2H.webp` and core telemetry specs (`54 g`, `PAW3395`, `26,000 DPI`, `4000 Hz`).
- **Grip-Style & Hand-Size Fit Calculator**: Select `Claw`, `Fingertip`, or `Palm` grip and adjust hand length/width sliders to compute size recommendations (`Size 1 Mini` vs `Size 2 Medium`) and fit scores.
- **Interactive Benchmark Spec Comparator**: Toggle and compare the Pulsar X2H against flagship benchmark mice (`G Pro X Superlight 2`, `Razer Viper V3 Pro`, `Zowie U2`) across weight, sensor, polling rate, switches, and hump geometry.
- **Technical Specification Sheet**: Complete hardware breakdown covering sensor architecture, switches, encoder, mass, and connectivity.
- **Pre-Order Configurator Drawer (`localStorage`)**: Configure edition, shell size, colorway, and skate pack with live pricing and persistent reservation storage.

## Tech Stack
- Semantic HTML5
- Monochrome CSS3 (Responsive Grid, Flexbox, `tabular-nums`)
- Vanilla ES6+ JavaScript (`localStorage`)

## Live Demo
- [https://e6nola.github.io/landing-page-produk-mouse/](https://e6nola.github.io/landing-page-produk-mouse/)

## Local Run
```bash
git clone https://github.com/E6nola/landing-page-produk-mouse.git
cd landing-page-produk-mouse
python -m http.server 8000
```
Open `http://localhost:8000` in your browser.
