# Foundational Layout tokens

🍎 Foundational Library · collection **`Layout`**. These are **variables**, not styles. `search_design_system` with `entity: "variable"` and `query: "spacing-32"` (or `radius-2xl`), scoped to the Foundational `libraryKey`.

Do not look for a “spacing style” or a layout-grid style. Bind with `node.setBoundVariable('paddingTop', var)` / `itemSpacing` / `topLeftRadius` (all four corners).

Reference already in-file: `_Components/UsefulLinks/AppCard` `104:673` binds `Gap/spacing-24` to padding and gap.

## Keys (import with `figma.variables.importVariableByKeyAsync`)

| Name | px | key | Bind to |
|---|---:|---|---|
| `Gap/spacing-2` | 2 | `00aae10c74e2bab06250d2d2aea5e91fce2aa3ee` | hairline stack |
| `Gap/spacing-4` | 4 | `c0e34847412efe00e69874d237bfb45fc7aaf523` | tight stack |
| `Gap/spacing-6` | 6 | `ffcc299c051dfe0dde8995d7c5c9a103fd8152dc` | icon gap |
| `Gap/spacing-8` | 8 | `67d64746c621211ac6b7c2b6152977fc57b6d1b7` | gap, small stack |
| `Gap/spacing-12` | 12 | `8ff83c75af107ea3ff3f24fc38bd215154f15472` | list row, card pad |
| `Gap/spacing-16` | 16 | `41c25be08d782273e75ed6c50f34489d5105de0c` | card pad, section gap |
| `Gap/spacing-20` | 20 | `c0c65614357e4e3c0aa02db45da67cfa8a0c9a71` | section pad |
| `Gap/spacing-24` | 24 | `8d0196f4cf49cdcfd70f8ee109e9036dfde54dc4` | mobile side pad |
| `Gap/spacing-32` | 32 | `43c6ef8259e8802a4b18a1b756094e467ba2340b` | desktop side pad, mobile vertical, section top |
| `Gap/spacing-40` | 40 | `6c10db2510cb06424e956c422b8b900567319204` | desktop vertical pad |
| `Gap/spacing-48` | 48 | `ee49e5f91881f832b40aca05cc48324b07ffecfe` | form field stack |
| `Radius/radius-xs` | 4 | `e575554bc1f149598d4496b44c66d117ead78a01` | CSS `--radius-sm` |
| `Radius/radius-sm` | 8 | `4d1dc38823f2f27fd8b09a4d4582117d20681e5d` | CSS `--radius-md`. Inner panels |
| `Radius/radius-md` | 12 | `cbfe6dcfa204581e85e7a9e13cad1e4736438b98` | CSS `--radius-xl` |
| `Radius/radius-lg` | 16 | `37822351f338482d01797cea08aa909166e3b78d` | CSS `--radius-2xl`. Cards. AppCard uses this |
| `Radius/radius-xl` | 20 | `9e0612739bf5bff5716de7a2d03fbbe04d7dfe84` | CSS `--radius-3xl` |
| `Radius/radius-2xl` | 24 | `208578c90aa8704738ef2e1a6e0568d96d70e316` | not 16. Do not put this on a 16px card |
| `Radius/radius-full` | 128 | `273e6a2b3f64497005f5440f94eb8870e3325ca7` | circles and pills (`Mark` at 44px) |

`Gap/*` is scoped `GAP` in the library. TeMPo still binds it to **padding**. Follow AppCard. Do not invent a local spacing token.

The prototype’s CSS radius names are one step away from these. Bind the row whose **px** matches the node. Binding `Radius/radius-2xl` because the class says `rounded-[var(--radius-2xl)]` turns a 16px corner into 24.

`Gap/spacing-20` exists. Bind 20px padding and gap to it. Never an empty frame named `Gap 20`.

Leave `0` padding / `0` gap / `1` px dividers literal. Do not invent a token. Any other padding or gap on a TeMPo node is a step from the table. An off-scale number (7, 10, 14) means the wrong piece was built: use the DLS component that owns that spacing, or restructure (icon 20 in a 36 box is padding 8), or snap to the nearest step and report the prototype class. The ship audit fails an off-scale value.

## After convert

```js
const space = {
  2: await figma.variables.importVariableByKeyAsync('00aae10c74e2bab06250d2d2aea5e91fce2aa3ee'),
  4: await figma.variables.importVariableByKeyAsync('c0e34847412efe00e69874d237bfb45fc7aaf523'),
  6: await figma.variables.importVariableByKeyAsync('ffcc299c051dfe0dde8995d7c5c9a103fd8152dc'),
  8: await figma.variables.importVariableByKeyAsync('67d64746c621211ac6b7c2b6152977fc57b6d1b7'),
  12: await figma.variables.importVariableByKeyAsync('8ff83c75af107ea3ff3f24fc38bd215154f15472'),
  16: await figma.variables.importVariableByKeyAsync('41c25be08d782273e75ed6c50f34489d5105de0c'),
  20: await figma.variables.importVariableByKeyAsync('c0c65614357e4e3c0aa02db45da67cfa8a0c9a71'),
  24: await figma.variables.importVariableByKeyAsync('8d0196f4cf49cdcfd70f8ee109e9036dfde54dc4'),
  32: await figma.variables.importVariableByKeyAsync('43c6ef8259e8802a4b18a1b756094e467ba2340b'),
  40: await figma.variables.importVariableByKeyAsync('6c10db2510cb06424e956c422b8b900567319204'),
  48: await figma.variables.importVariableByKeyAsync('ee49e5f91881f832b40aca05cc48324b07ffecfe'),
};
// Keyed by the pixel on the node, not by the CSS variable name.
const radius = {
  4: await figma.variables.importVariableByKeyAsync('e575554bc1f149598d4496b44c66d117ead78a01'),
  8: await figma.variables.importVariableByKeyAsync('4d1dc38823f2f27fd8b09a4d4582117d20681e5d'),
  12: await figma.variables.importVariableByKeyAsync('cbfe6dcfa204581e85e7a9e13cad1e4736438b98'),
  16: await figma.variables.importVariableByKeyAsync('37822351f338482d01797cea08aa909166e3b78d'),
  20: await figma.variables.importVariableByKeyAsync('9e0612739bf5bff5716de7a2d03fbbe04d7dfe84'),
  24: await figma.variables.importVariableByKeyAsync('208578c90aa8704738ef2e1a6e0568d96d70e316'),
};

function bindSpace(node, prop, px) {
  const v = space[px];
  if (!v) return; // off-scale: the ship audit fails it. Rebuild, do not leave it
  node.setBoundVariable(prop, v);
}
```
