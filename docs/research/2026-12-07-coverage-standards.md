# Coverage Standards: DORI 2014 and IEC 62676-4:2025

**Question:** How should the product present pixel-density coverage results without reproducing a paid standard or
implying a guaranteed real-world identification?

**Date accessed:** 2026-12-07  
**Status:** Researched; exact thresholds and labels require licensed-source verification and legal review.  
**Related:** COV-001..012, OD-014, ADR-0005/coverage engine, requirements §6.4.

---

## 1. What the product calculates

```
HFOV = 2 × atan(sensorWidth / (2 × focalLength))
VFOV = 2 × atan(sensorHeight / (2 × focalLength))
coverageWidth = 2 × distance × tan(HFOV / 2)
pixelsPerMetre = horizontalPixels / coverageWidth
```

Inputs: sensor width/height, resolution, focal length, target distance, mounting height, purpose, standard edition.

Outputs: HFOV/VFOV, coverage width, px/m, result state, formula version, assumptions, source reference.

The calculation is an estimate. Lighting, motion blur, WDR, compression, lens distortion, angle, and obstructions can
invalidate a nominal result. The product must say so.

---

## 2. DORI 2014

Prior research indicates the commonly used DORI criteria:

| Purpose   | Approx. px/m |
| --------- | -----------: |
| Detect    |           25 |
| Observe   |         62.5 |
| Recognize |          125 |
| Identify  |          250 |

These values are widely cited but must be verified against a licensed copy of the standard and its definitions. Do not
present them as a guarantee of real-world performance. "Identify" is a pixel-density criterion, not facial recognition.

---

## 3. IEC 62676-4:2025

Prior research indicates a different level structure with seven levels around 20, 40, 80, 125, 250, 500, and 1500 px/m.
The exact edition, definitions, level names, and licensing must be verified before shipping labels or thresholds.

**Do not blend DORI and IEC values.** They are separate configurations with separate labels, sources, and effective
dates. The UI must show which standard produced a result.

---

## 4. Configuration model

```
coverage_standard_versions
  id
  standard_key          -- dori_2014 | iec_62676_4_2025 | custom
  display_name_en
  display_name_am
  source_reference
  source_edition
  effective_date
  status                -- draft | reviewed | active | retired
  reviewed_by
  reviewed_at
```

```
coverage_thresholds
  id
  standard_version_id
  purpose_key           -- overview | detect | observe | recognize | identify | custom
  min_px_per_m
  max_px_per_m          -- optional
  label_en
  label_am
  notes
```

- Thresholds are data, not UI constants.
- A result stores the threshold version and formula version.
- A standard version cannot be edited after activation; create a new version.
- Custom purposes require a reviewed threshold or `insufficient_data`.

---

## 5. Result states

| State               | Meaning                                              | Presentation                                                 |
| ------------------- | ---------------------------------------------------- | ------------------------------------------------------------ |
| `pass`              | Meets the selected threshold with stated assumptions | Plain status text + check icon; no colored box               |
| `marginal`          | Within a configurable tolerance of the threshold     | Plain status text + warning dot; review recommended          |
| `fail`              | Below threshold                                      | Plain status text + danger dot; explain what would change it |
| `insufficient_data` | Missing sensor/lens/target/standard                  | Plain status text + "Add sensor/lens/target" action          |
| `exception`         | Authorized acceptance of a limitation with reason    | Plain status text + reviewer/reason                          |

Color is never the only signal. No green/amber/red chips.

---

## 6. "Why this result?" content

- Formula in plain language.
- Inputs and units.
- Selected standard/edition and threshold.
- Distance definition (horizontal vs slant).
- Limitations.
- Source reference (not a reproduced standard).
- What would change the result (shorter distance, different lens, different camera).
- A clear "estimate, not a guarantee" statement.

---

## 7. Standards licensing gate

Before production:

1. Obtain lawful access to the relevant standard editions.
2. Have a qualified reviewer confirm the thresholds, definitions, and permitted display.
3. Record the source, edition, effective date, and reviewer.
4. Do not copy tables, diagrams, or long excerpts from paid standards.
5. Use our own labels and explanations where permitted; cite the standard.
6. If licensing is unclear, ship only a clearly labelled "custom threshold" configuration or hide the standard until
   resolved.

---

## 8. Test cases

- 4 MP, 1/2.8" sensor, 4 mm lens, 10 m → expected HFOV/px/m with formula.
- Missing sensor size → `insufficient_data`, no guess.
- Switch Detect → Identify → threshold/result changes.
- DORI → IEC → label and threshold change; no silent blend.
- Marginal boundary exactly at threshold.
- Target outside the cone / distance zero / negative values.
- Amharic labels and units in the result.
- Saved snapshot retains standard/formula version after a new standard is published.

---

## 9. Open decisions

- OD-014: licensing, labels, and exact thresholds.
- Which standard is the default for Ethiopian customers.
- Whether custom purposes are allowed in MVP.
- Marginal tolerance value (engineering assumption, must be visible).
- Whether to show both standards side by side or require an explicit choice.

**Research status:** Formulas are standard geometry. DORI/IEC values are reported and must be verified against licensed
sources before production display.
