# Ship audit

This is the last tool call of a key-screen job, not a follow-up. Pass **every page frame and every `_Atoms` / `_Components` set you touched**. The reply quotes each `leftoverCount`. Ship only when each row has `leftoverCount === 0`. A screenshot that looks right does not replace this count: unbound padding and an unstyled Lato size look the same as linked ones.

Walk **into component sources**. Do not stop at an INSTANCE on the page — also audit `instance.mainComponent` (and its set). That is how unbound LoginCard padding slipped through.

Allowed raw page chrome: the 1440/402 page FRAME, Archive section headers, and one unpainted layout frame (`Main`) that is a direct child of the page frame and holds only INSTANCEs. Any other FRAME on a screen fails, whatever its name: a painted one (fill, stroke, shadow), or one nested under `Main`. “Its children are all instances” no longer passes a frame deeper than that.

`0` padding / `0` gap / `1` px strokes may stay literal. Any other padding, gap, or radius must have `boundVariables`. Padding or gap that is not in `LAYOUT_PX` fails on any node outside a remote library component. Do not leave it literal. Rebuild with the DLS piece or restructure.

```js
const FRAME_IDS = ['PAGE_OR_COMPONENT_SET_ID'];

const LAYOUT_PX = new Set([2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96]);
// Every value in LAYOUT_PX has a Foundational Gap/spacing-* token. Bind it. Never a Gap frame.
const SPACE_PROPS = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing'];
const RADIUS_PROPS = ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'];

function leftover(root) {
  const raw = [];
  const seen = new Set();
  const walk = (n, path) => {
    if (!n || seen.has(n.id)) return;
    seen.add(n.id);
    const here = path.concat(n.name);

    if (n.type === 'INSTANCE' && n.mainComponent) {
      walk(n.mainComponent, here.concat('(source)'));
      return;
    }

    if (n.type === 'TEXT' && n.characters && n.characters.indexOf('·') !== -1) {
      raw.push({ id: n.id, path: here.join(' / '), why: 'info row is one string with a dot in it. Split on ·. The dot is its own text node. A count after a bold title is regular grey' });
    }

    if (n.type === 'TEXT' && !n.textStyleId) {
      raw.push({ id: n.id, path: here.join(' / '), why: 'text has no textStyleId' });
    }
    if (n.type === 'TEXT' && /^changi$/i.test((n.characters || '').trim())) {
      raw.push({ id: n.id, path: here.join(' / '), why: 'wordmark is TEXT “Changi” — instance _Components/Navigation' });
    }

    if (n.type === 'FRAME' && (/^gap\b/i.test(n.name) || (n.children && n.children.length === 0 && n.layoutMode === 'NONE'))) {
      raw.push({ id: n.id, path: here.join(' / '), why: 'spacer frame — set itemSpacing on the parent auto-layout. Do not use an empty Gap frame' });
    }

    if ((n.type === 'FRAME' || n.type === 'COMPONENT' || n.type === 'COMPONENT_SET') && n.id !== root.id) {
      const kids = 'children' in n ? n.children : [];
      const onlyInstances = kids.length > 0 && kids.every(c => c.type === 'INSTANCE');
      const product = /card|divider|banner|header|footer|field|row|chip|nav|bar|logo|menu|wordmark|sheet|modal|or /i.test(n.name);
      const block = /phase|stage|header|step|divider/i.test(n.name);
      let insideComponent = false;
      for (let p = n.parent; p; p = p.parent) {
        if (p.type === 'COMPONENT' || p.type === 'COMPONENT_SET') { insideComponent = true; break; }
      }
      if (n.type === 'FRAME' && !insideComponent && (block || (product && !onlyInstances))) {
        raw.push({ id: n.id, path: here.join(' / '), why: 'named block is a FRAME on the screen — promote to _Components and instance it. Children already being instances does not keep the parent a frame' });
      }
      if (n.type === 'FRAME' && !insideComponent && root.type === 'FRAME') {
        const painted = (n.fills || []).some((f) => f.visible !== false) || (n.strokes || []).some((s) => s.visible !== false) || (n.effects || []).some((e) => e.visible !== false);
        const layoutMain = n.parent === root && !painted && onlyInstances;
        if (!layoutMain) {
          raw.push({ id: n.id, path: here.join(' / '), why: painted ? 'painted FRAME on the screen is a panel — make it a _Components set and instance it' : 'FRAME on the screen that is not the one unpainted Main under the page frame — make it a _Components set and instance it. The name does not matter' });
        }
      }
      if (n.type === 'FRAME' && insideComponent && n.name && n.name.trim().length > 8) {
        const copy = [];
        const collect = (node, depth) => {
          if (!node || depth > 3) return;
          if (node.type === 'TEXT' && node.characters) copy.push(node.characters.trim());
          if ('children' in node && node.type !== 'INSTANCE') node.children.forEach((c) => collect(c, depth + 1));
        };
        collect(n, 0);
        const name = n.name.trim();
        if (copy.some((t) => t === name || t.indexOf(name) === 0 || name.indexOf(t) === 0)) {
          raw.push({ id: n.id, path: here.join(' / '), why: 'frame is named after its copy — the repeating row is an _Atoms set with a text property per string. The parent instances it. A second block that only changes the words is a variant, not another frame' });
        }
      }
    }

    if ((n.type === 'FRAME' || n.type === 'COMPONENT') && n.layoutMode && n.layoutMode !== 'NONE' && n.children && n.children.length) {
      let remote = false;
      for (let p = n; p; p = p.parent) {
        if (p.remote) { remote = true; break; }
      }
      const crossFixed = n.layoutMode === 'HORIZONTAL' ? n.counterAxisSizingMode === 'FIXED' : n.primaryAxisSizingMode === 'FIXED';
      const device = n.width >= 1000 && n.height >= 700;
      if (!remote && crossFixed && n.layoutSizingVertical !== 'FILL' && !device) {
        const bottom = Math.max.apply(null, n.children.map(c => c.y + c.height));
        const slack = n.height - bottom - (n.paddingBottom || 0);
        if (slack > 1) {
          raw.push({ id: n.id, path: here.join(' / '), why: `height ${Math.round(n.height)} is locked ${Math.round(slack)}px past its contents. Hug the cross axis. Do not resize() that edge` });
        }
      }
    }

    if ('fills' in n && Array.isArray(n.fills) && n.type !== 'INSTANCE') {
      n.fills.forEach((f, i) => {
        if (f.type === 'SOLID' && !f.boundVariables?.color) {
          raw.push({ id: n.id, path: here.join(' / '), why: `unbound solid fill[${i}]` });
        }
      });
    }

    if (n.type !== 'INSTANCE' && 'paddingTop' in n) {
      const bv = n.boundVariables || {};
      let remote = false;
      for (let p = n; p; p = p.parent) {
        if (p.remote) { remote = true; break; }
      }
      for (const prop of SPACE_PROPS) {
        const px = n[prop];
        if (!remote && n.layoutMode && n.layoutMode !== 'NONE' && px > 1 && !LAYOUT_PX.has(px)) {
          raw.push({ id: n.id, path: here.join(' / '), why: `${prop}=${px} is off the spacing scale. Use the DLS component that owns it, change the icon size, or snap to a step` });
        }
        if (px && LAYOUT_PX.has(px) && !bv[prop]) {
          raw.push({ id: n.id, path: here.join(' / '), why: `${prop}=${px} is not bound to Layout Gap/spacing-${px}` });
        }
      }
      if (n.cornerRadius && LAYOUT_PX.has(n.cornerRadius) && !RADIUS_PROPS.some(p => bv[p])) {
        raw.push({ id: n.id, path: here.join(' / '), why: `cornerRadius=${n.cornerRadius} is not bound to Layout Radius` });
      }
    }

    if ('children' in n && n.type !== 'INSTANCE') n.children.forEach(c => walk(c, here));
  };
  walk(root, []);
  return raw;
}

const report = [];
for (const id of FRAME_IDS) {
  const node = await figma.getNodeByIdAsync(id);
  const raw = leftover(node);
  report.push({ id, name: node && node.name, leftoverCount: raw.length, leftovers: raw });
}
return report;
```

Fail if any `leftoverCount > 0`, or if a composed block on a key screen is not an INSTANCE of `_Components/…` or `_Atoms/…`.
