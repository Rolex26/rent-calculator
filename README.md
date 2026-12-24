# Rent Calculator & Receipt Generator

Lightweight, zero-build web app for calculating monthly rent, water meter usage, utility charges, and custom adjustments, with a live receipt preview and one-click PNG export.

## Features

- **Live Receipt Preview** — Updates the formatted receipt in real time as form fields change.
- **Core Rent & Date** — Captures tenant name, receipt date (defaults to today), and base rent amount.
- **Water Meter Calculation** — Computes consumption as `(present - previous) * rate` and displays the full breakdown on the receipt.
- **Optional Toggle Charges** — Independent checkboxes to include or exclude **Motor** and **Maintenance** charges (hiding both the input group and receipt row when disabled).
- **Dynamic Extra Charges** — Add any number of custom line items, including negative values (e.g. `-200`) for deductions or adjustments.
- **Quick-Add Chips & Saved Suggestions** — One-click presets (`Balance`, `Cleaning`, `Electricity`, `Repairs`), built-in `<datalist>` options (`Balance`, `Cleaning`, `Electricity`, `Repairs`, `Parking`, `Water Tanker`, `Garbage`, `Advance`), and custom charge names persisted locally in `localStorage` (`rent_calc_custom_charge_names_v1`).
- **PNG Receipt Export** — Renders `#receipt` at 2× scale on a white background using `html2canvas` (`1.4.1`) and downloads it as `Receipt_<Tenant>_<YYYY-MM-DD>.png`.

## Folder Structure

```text
.
├── index.html      # Form markup, datalist suggestions, receipt preview, and CDN links
├── css/
│   └── styles.css  # Responsive layout (desktop ≥ 960px, mobile ≤ 600px) and receipt styling
└── js/
    └── main.js     # Calculation logic, validation, localStorage suggestions, and PNG export
```

## Usage Flow

1. Enter the **Tenant Name**, **Receipt Date**, and **Rent Amount**.
2. Fill in the **Previous** and **Present** water meter readings along with the **Rate** per unit.
3. Toggle **Motor** and **Maintenance** charges on or off and adjust their amounts as needed.
4. Click **+ Add Charge** or use a quick-add chip to add extra charges or deductions (prefix with `-` to subtract).
5. Verify the breakdown in **Receipt Preview**, then click **Download Receipt** to save the PNG image.

## Export & Print Notes

- **PNG Export:** Uses `html2canvas` from `cdnjs.cloudflare.com`, so an internet connection is required when loading the page for image export to work. Filenames sanitize special path characters (`\ / : * ? " < > |`).
- **Printing / Saving as PDF:** `css/styles.css` includes `@media print` rules that hide the input form and preview controls so you can print or save `#receipt` directly as a clean PDF via `Ctrl+P` / `Cmd+P` (or export as PNG first).

## Running Locally

No build step or package manager is required. Open `index.html` directly in a browser, or serve the folder locally:

```bash
# Python 3
python -m http.server 8000

# or Node.js
npx serve .
```

Then open `http://localhost:8000`.
