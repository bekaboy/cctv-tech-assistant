# Job-shell web evidence — 2026-12-10

Captured from the local job-file increment on `main`. This evidence covers the web build only.

## What was run

```bash
cd apps/mobile
npx expo export --platform web
cd dist && python3 -m http.server 4173
```

Playwright drove Chromium at 390 × 844 through:

1. Empty Today in English, light theme.
2. New-lead form filled with synthetic data.
3. Created lead `CCT-1001`, detail at Lead.
4. Lead → Survey transition, Survey gate shown locked.
5. Jobs list with search field.
6. Equipment and Tools locked states, More in English.
7. Language switch to Amharic, Today in Amharic.
8. Amharic and English at 200% text scale.
9. English dark theme.
10. Preserved `?state=sample` Piece 0 reference.

Screenshot names match those states.

## Results

- 15 layout checkpoints: no horizontal overflow (`scrollWidth === innerWidth`).
- Browser console and page errors: none.
- Mobile tests: 22/22 pass.
- Mobile typecheck and lint: pass.
- Design scan: 0 hard violations across 37 UI files.
- Android Metro embed bundle: succeeds (3.3 MB); runtime not verified.

## Limits

- Web uses a session-memory store. Jobs disappear on reload, and this build does not claim durable web storage.
- No Android device or emulator was available. Native SQLite is implemented and bundled, but not exercised at runtime.
- Amharic copy is draft; a fluent technical reviewer has not approved it.
- No API, auth, or sync exists. The UI says `Local only` and `Sync not configured`.
- No signed APK or checksum exists.
- Synthetic data only; do not enter real customer data until privacy review.
