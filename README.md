# DataGuard

Point-in-time data integrity. Identify corrupt events before they contaminate a research join.

[Open in browser](https://ardi-trading.github.io/data-guard/) · [Portfolio](https://ardi-trading.github.io/quant-portfolio/)

![Desktop demonstration](preview.png)

## Desk case study

Identify corrupt events before they contaminate a research join. A desk can use the following exercise to challenge assumptions before committing capital.

Advance the tape past a time reversal and compare event time with receipt time. Export the unmodified snapshot.

Synthetic one-minute UTC feed. Validate arrival sequence per candle stream. Only previously received quotes and closed candles at or before trade time qualify. Quotes older than 60 seconds are stale. Suspicious rows remain visible. No backfill or inferred prices.

## Extended experiment

Two interleaved symbols have independent quote and candle history. Nonpositive and crossed quotes are flagged and excluded from joins while their raw records remain visible. Each match references the original global receipt ID.

## What to look for

Select a numbered arrival to compare its raw message with the checks and eligible matches. Receipt order stays fixed. The age threshold is strictly greater than 60 seconds. A gap is assessed when the record arrives and may later be explained by out-of-order delivery.

## Architecture and verification

Run from the repository root with Python 3.11 or newer. No installation beyond Python is needed.

```sh
python engine.py
python -m unittest -v
```

The reference engine uses the standard library. The engine writes deterministic synthetic inputs or scenario results into docs/sample.js. The demo loads this local file without network requests.
The browser controller in docs/app.js handles the experiment and docs/ui.js supplies the controls. Open docs/index.html or serve docs with python -m http.server 8000 -d docs.

4 Python tests passed locally. The regression checks cover clean feeds, deliberately corrupt records and prefix invariance. These checks cover defined scenarios only.


## Provenance

AI-assisted development. All simulations are hypothetical and use original synthetic fixtures. No investment advice. No external libraries, fonts, analytics or bundled third-party assets. Python is a separate runtime under the PSF License. No license is granted for original code.
