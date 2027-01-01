# A5 flyer (Croatian, for apartment owners on Krk)

- `../letak-a5-krk-print.pdf`: print file, A5 (148 × 210 mm) + 3 mm bleed, 2 pages (front, back). TrimBox/BleedBox set.
- `../letak-a5-krk-preview.png`: preview of both sides, trimmed.

## Rebuild
```
node render.js        # flyer.html + qr.svg -> out.pdf (needs Playwright + Chromium, fonts from Google Fonts)
python3 export.py     # sets exact 154×216 mm page + trim box, writes the PDF and preview one folder up
```
`phone.png` is the phone screenshot of the /mila demo (Croatian, header shows "Apartmani Mila", cropped). `shot5.js` retakes it from a local dev server.
The QR code (`qr.svg`) points to `https://www.welcomebook.eu/mila?utm_source=letak-krk`.

## Regional versions
`../letak-a5-pasman-*` and `../letak-a5-crikvenica-*` differ from the Krk flyer only in the top-right line and the QR tag (`utm_source=letak-<slug>`).
```
python3 variant.py pasman "Za iznajmljivače na Pašmanu"
python3 variant.py crikvenica "Za iznajmljivače u Crikvenici"
```
Re-run both after changing `flyer.html`.
