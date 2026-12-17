# Brand & Style Guide

## 1. Brand Overview

- **Theme:** Cold War (1945–1989)
- **Tone:** Serious, analytical, historical — not playful
- **Feel:** Strategic, restrained, intellectual
- **Balance:** Evoke tension and rivalry without sacrificing clarity or usability

The design should subtly reference Cold War aesthetics while remaining clean and modern.

---

## 2. Color System

### Primary Brand Colors

These two colors define the identity of the site and should be used consistently.

| Role | Color | Hex |
|------|-------|-----|
| United States (Primary / Links) | Muted Teal | `#345f64` / `#365f65` |
| Soviet Union (Accent / Hover) | Deep Red | `#b12335` |

**Usage philosophy:**

- US color = default state (links, primary accents)
- Soviet color = tension / interaction (hover, active, warnings)

### Neutral Colors (Foundation)

Use neutrals heavily to keep the site readable and professional.

| Purpose | Color |
|---------|-------|
| Primary text | `#1f2937` |
| Muted text | `#6b7280` |
| Background (page) | `#f9fafb` |
| Background (cards / tables) | `#ffffff` |
| Borders / dividers | `#e5e7eb` |

---

## 3. Typography

### Primary Font (Body & UI)

**Open Sans** — Clean, neutral, highly readable. Works well for tables, stats, and dense content.

```css
font-family: "Open Sans", -apple-system, BlinkMacSystemFont,
             "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell,
             "Helvetica Neue", sans-serif;
```

### Headings

Use the same font family, but rely on weight and spacing, not font changes.

| Element | Weight | Notes |
|---------|--------|-------|
| H1 | 700 | Page titles |
| H2 | 600 | Section headers |
| H3 | 600 | Subsections |
| Body | 400 | Standard text |

Avoid decorative fonts: Cold War seriousness > retro novelty.

---

## 4. Link Styles (Key Rule)

Link behavior is codified as part of the brand.

### Default Link (US)

```css
color: #345f64;
font-weight: 600;
text-decoration: none;
```

### Hover / Active (Soviet)

```css
color: #b12335;
text-decoration: underline;
```

**Design Intent:**

- Default: calm, analytical, controlled
- Hover: tension, rivalry, emphasis

This subtle color shift reinforces the Cold War theme without being literal.

---

## 5. Context-Specific Link Variants

Not all links should look the same.

### Navigation / Sidebar Links

- Use primary text color
- No underline, even on hover
- Hover may change color only

```css
color: #1f2937;
text-decoration: none;

&:hover {
  color: #b12335;
  text-decoration: none;
}
```

### Inline Content Links

- Use underline on hover
- Strong visual affordance for reading flow

---

## 6. Tables & Data Presentation

### Tables

- Neutral backgrounds
- Header rows use secondary US color

```css
th {
  background-color: #365f65;
  color: #ffffff;
}
```

### Rows

- Alternating row backgrounds (`#f9fafb`)
- Thin borders only, no heavy gridlines

---

## 7. UI Elements

### Cards / Containers

- Rounded corners (6–10px)
- Soft shadows only

```css
box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
```

### Buttons

- Primary: US color
- Hover: Soviet color

### Clickable Cards

```css
.card {
  background-color: #ffffff;
  border-radius: 8px;
  transition:
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}
```

Mimic small card "lift" effect to emphasize clickability.

---

## 8. Iconography & Flags

- Flags should be small and secondary
- Never overpower text
- Align consistently with player names

---

## 9. Accessibility & Contrast

- Maintain WCAG contrast ratios
- US color on white is safe
- Soviet color is reserved for emphasis, not body text

---

## 10. Design Do / Don't Summary

### ✅ Do

- Use color sparingly
- Let data lead the design
- Keep typography clean and consistent

### ❌ Don't

- Use bright reds everywhere
- Add novelty Cold War imagery
- Mix font families unnecessarily

---

## 11. Dark Mode

### Core Dark Mode Palette

Use cool charcoals instead of black to preserve depth.

#### Backgrounds

| Purpose | Color | Notes |
|---------|-------|-------|
| Primary background | `#0f1416` | Near-black with cool tone |
| Surface / cards | `#161c1f` | Distinct from background |
| Elevated surfaces | `#1c2428` | Modals, dropdowns |

#### Text Colors

| Type | Color | Usage |
|------|-------|-------|
| Primary text | `#e5e7eb` | Body text |
| Secondary text | `#9ca3af` | Metadata, timestamps |
| Muted text | `#6b7280` | Hints, labels |

#### Accent & Brand Colors (Very Important)

| Role | Value | Notes |
|------|-------|-------|
| United States (Links) | `--link-default: #4f8a91` | Softened `#345f64` |
| Soviet Union (Hover / Active) | `--link-hover: #c94a5a` | Softened `#b12335` |

**Why soften them?** Pure saturated colors can glow harshly on dark backgrounds. These variants retain identity but feel refined.

#### Borders & Dividers

Use barely visible separators — think filing cabinets, not UI chrome.

```css
--border-subtle: #2a343a;
--divider: #233036;
```

Tables, card edges, section breaks — avoid thick borders.

#### Tables

```css
--table-header-bg: #1c2428;
--table-row-even: #141b1f;
--table-row-odd: #10171a;
```

Header text: white or slightly muted.

#### Buttons

- **Primary:** `background: #345f64; color: #ffffff;`
- **Hover:** `background: #b12335;`

No gradients. No glow.

### Typography in Dark Mode

Use the same fonts as light mode, but adjust weight & spacing.

**Recommendations:**

- Slightly increase font-weight (e.g. 400 → 450/500)
- Increase line-height by ~4–6%
- Avoid thin fonts

**Ideal Font Pairing:**

- Primary: Inter, Source Sans 3, or Open Sans
- Headings: Same family, heavier weight (600–700)
- Consistency > contrast.

### Subtle Cold War References (Dark Mode)

Without imagery, dark mode can still feel thematic by:

- Muted reds used sparingly (alerts, hover states)
- Slight grain/noise (optional, extremely subtle)
- Monospaced font for IDs, ratings, match metadata

```css
--mono-font: "IBM Plex Mono", "JetBrains Mono", monospace;
```

Use it surgically.

### Accessibility Checklist

- ✔ Text contrast ≥ WCAG AA
- ✔ Links distinguishable without color alone (underline on hover)
- ✔ Focus rings visible:

```css
:focus-visible {
  outline: 2px solid #4f8a91;
  outline-offset: 2px;
}
```
