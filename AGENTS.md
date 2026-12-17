# Agent Instructions

## Style Guide — MANDATORY

All agents **must** read and follow [`STYLE_GUIDE.md`](./STYLE_GUIDE.md) before writing or modifying any UI code.

### Key rules

1. **Always read `STYLE_GUIDE.md`** before creating new components, pages, or styles.
2. **Use the defined color system** — never hardcode colors outside the palette. Use CSS variables where the project already defines them.
3. **Typography** — Open Sans only. Rely on weight/spacing for hierarchy, not font changes.
4. **Link behavior** — US teal default, Soviet red on hover. Navigation links: no underline, color change only. Inline links: underline on hover.
5. **Dark mode** — Use cool charcoals (`#0f1416`, `#161c1f`, `#1c2428`), softened accents (`#4f8a91`, `#c94a5a`). No gradients, no glow.
6. **Accessibility** — Maintain WCAG AA contrast. Visible focus rings (`2px solid #4f8a91`). Links distinguishable without color alone.
7. **Cold War tone** — Serious, analytical, restrained. No playful or novelty imagery.

### When reviewing or writing CSS / styled-components

- Verify colors match the palette in `STYLE_GUIDE.md`.
- Verify link hover behavior follows the US → Soviet transition.
- Verify table headers use the correct background (`#365f65` light / `#1c2428` dark).
- Verify cards use soft shadows and rounded corners (6–10px).
- Verify buttons use US color primary, Soviet color on hover.

### When adding new components

- Use the project's existing higher-level components (`Button`, `Checkbox`, `DropdownMenu`, etc.) — never raw HTML elements.
- Use CSS variables over hardcoded hex values.
- Follow the component patterns already established in `components/`.
