# Buy vs Rent Calc

A clean, offline-first Buy vs Rent breakeven calculator for phones, tablets, and desktops (v001 · Beta). Compare buying and renting over 1–40 years with home appreciation, rent inflation, investment opportunity cost, mortgage amortization (including interest-only grace periods), closing costs, renovation, property taxes, HOA, maintenance, insurance, and optional country-agnostic tax savings.

> Live URL (pending first GitHub Pages deployment): `https://peterkuo.github.io/buy-vs-rent/`
> Shared Web Apps directory: `https://peterkuo.github.io/webApps/`

## Core Features

- **Exact Monthly Simulation & Conservation Guarantee**: Both sides start with identical capital (equal to whichever upfront outlay is larger). Every month, whichever side pays less invests the cash-flow difference at your chosen effective annual return, so `Buy Net Cost − Rent Net Cost === Rent Net Wealth − Buy Net Wealth` holds exactly.
- **Breakeven Crossover & Equivalent Rent**: Finds the exact crossover month/year (including multiple crossings and beyond-horizon lookahead to 50 years), plus a binary-search **breakeven monthly rent** where buying and renting tie.
- **Country-Agnostic Tax Savings**: Instead of hard-coding US itemized deductions, enter any flat annual tax benefit (capped at annual interest + property tax). Built-in presets for **Taipei (TWD)**, **US Metro (USD)**, and **Tokyo (JPY)** with 9 display currencies.
- **Interactive SVG Charts & CSV Export**: Switch between **Net Cost**, **Net Wealth**, **Cost Breakdown**, and **Yearly Table** with touch/pointer scrub tooltips and one-click CSV download.
- **Sensitivity Explorer**: Instantly see how ±1% changes in mortgage rate, home growth, investment return, or rent inflation shift the crossover year.
- **Local Scenarios, Share Links & JSON Backup**: Save up to 8 scenarios in `localStorage`, export/restore JSON backups, and copy shareable scenario links encoded strictly in the URL `#fragment`.

## Privacy & Page views

All assumptions, saved scenarios, and backups stay exclusively in your browser. Share links use only the URL `#fragment`, which browsers never transmit to servers.

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/buy-vs-rent/` with a fixed title and random cache buster. URL parameters, fragments, user inputs, local previews, offline launches, and downloaded HTML files are never counted.

## Updates and offline use

- **Browser tabs** check for updates when opened or reloaded.
- **Installed Home Screen / PWA apps** stay pinned until you tap **? → Check for updates and install**.
- **Standalone Offline HTML**: Press `Ctrl+S` / `⌘S` or open **? → Download offline HTML** to save a self-contained single-file snapshot that never auto-updates.

On iPhone/iPad, use Safari → Share → Add to Home Screen. On Android, use Chrome → ⋮ → Install or Add to Home screen.

## Languages (Beta)

`v001 · Beta` includes **English (`en`)** and **Traditional Chinese (`zh-TW`)**, with Automatic browser primary-language detection (unsupported primary languages fall back to English). Full 18-language UI will follow before removing the `Beta` label.

## Limitations (v001 · Beta)

- Excludes country-specific capital gains tax, land value increment tax, and dividend withholding; fold expected effective drag into **Investment return** or **Selling costs**.
- HOA and insurance scale annually alongside rent inflation.
- Security deposit is refunded nominally at exit.

## Development

Requires Node.js 22.15+ (or 24+) and Git.

```sh
node tools/icons.mjs           # Generate app icons (only on initial creation)
node tools/prepare-preview.mjs # Prepare release number & rebuild offline.html
node --test tools/verify.mjs   # Run unit, math conservation, offline & compliance tests
node tools/preview.mjs         # Start local preview server on http://127.0.0.1:4173
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
