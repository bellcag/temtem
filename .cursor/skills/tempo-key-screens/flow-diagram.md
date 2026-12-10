# Flow diagram

Every flow on a key-screens section has one flow diagram in the left column. The reference is **Open Ask TeMPo AI flow** `5087:112397` (Ask TeMPo AI · v46 key screens). Copy its method, not Flow 2's: “Ask a question flow” `5100:117283` has 128px action boxes and stamps 30px up, which is the older drift.

## Method

- **Clone, do not draw.** Clone every piece from `5087:112397`: the section, the ellipse, the entry box, the diamond, a white box, a blue box, a plain connector, the three labelled connectors, and the Key screen stamp. `createShapeWithText` and `createConnector` are FigJam-only, and a clone keeps the reference stroke, text colour, and font.
- **Spine.** An ellipse 224×128 at (108, 60). The entry box 300×128 at (70, 300). A diamond 320×220 at (60, 540). Straight connectors join them, `BOTTOM` → `TOP`.
- **At most three labelled branches per diamond.** Branch *i* uses Flow 1's connector *i* as its template: “Home input”, “Side menu”, “Collapsed menu (Desktop)”. Each connector runs `BOTTOM` → `LEFT` and is elbowed.
- **Labels.** The plugin API cannot set where a label sits on its connector (`connectorTextPosition` is not supported). A clone keeps the label at the same fraction of its path. This is why the cap is three branches: a fourth branch's vertical leg is long enough that its label lands on the shared trunk, and the labels stack.
- **More branches.** Chain a second diamond below the first. Put it 80px under the last row, link it from the first diamond with a plain straight connector, and give it up to three more branches. Do not hang branch 4 and up on one diamond. Do not fix stacked labels with separate text nodes.
- **Rows.** Rows sit at diamond y + 320 + 240 × *i*. Every box is 300×152 at the same y. The first box is at x 520. Branch 3 moves right when its label is long: `max(520, 340 + 15 × label length)` (Flow 1 sits at 702). Each next box is 420px to the right, with a straight connector from `RIGHT` to `LEFT`.
- **Colour.**
  - White (#fff, text #1e1e1e) is something the user does: select, tap, hover, type.
  - Blue (#3dadff, white text) is what the product shows.
  - A row reads action, then result. It ends on blue.
- **Key screen stamp.** Put one on every box that has a frame on the row, at (box.x + 264, box.y − 18). A box with no frame has no stamp.
- **Unlabelled row.** A row that starts from a state rather than from a choice is a loose row under the last diamond, like Flow 2's edit row. One example is the officer debug log from any reply.
- **Section.** The width is the right edge of the furthest box + 320. The height is the bottom of the last box + 120. Place it at x 100, level with its flow's screens, with no overlap with the diagram above or below it.

## Check before you show it

Screenshot the section. Every label sits on its own row's horizontal leg, left of the first box. Two labels on the vertical trunk mean a diamond has more than three branches. Rebuild with a second diamond.

## Builder

`spec` holds a start, an entry, a list of decisions (each with up to three `[label, steps]` branches), and optional loose rows. A step is `['W' | 'B', text, keyScreen?]`.

```js
const ref = await figma.getNodeByIdAsync('5087:112397');
const K = ref.children;
const T = {
  ell: K.find(n => n.name === 'Signed in'),
  entry: K.find(n => n.name === 'Home dashboard'),
  dia: K.find(n => n.shapeType === 'DIAMOND'),
  white: K.find(n => n.name === 'Press Send or Enter'),
  blue: K.find(n => n.name === 'Answer appears with sources'),
  con: K.find(n => n.type === 'CONNECTOR' && !n.text.characters),
  lab: ['Home input', 'Side menu', 'Collapsed menu (Desktop)']
    .map(l => K.find(n => n.type === 'CONNECTOR' && n.text.characters === l)),
  stamp: K.find(n => n.type === 'STAMP'),
};
// await figma.loadFontAsync({ family: 'Inter', style: 'Medium' }) first.
function build(parent, name, x, y, spec) {
  const s = ref.clone(); parent.appendChild(s); s.name = name;
  for (const c of [...s.children]) c.remove();
  s.x = x; s.y = y;
  const add = (tpl, txt, bx, by) => { const n = tpl.clone(); s.appendChild(n); n.x = bx; n.y = by; n.text.characters = txt; n.name = txt; return n; };
  const link = (a, b, am, bm, tpl, label) => {
    const c = (tpl || T.con).clone(); s.appendChild(c);
    c.connectorStart = { endpointNodeId: a.id, magnet: am };
    c.connectorEnd = { endpointNodeId: b.id, magnet: bm };
    if (label) { c.text.characters = label; c.name = label; }
  };
  const stamp = n => { const st = T.stamp.clone(); s.appendChild(st); st.x = n.x + 264; st.y = n.y - 18; };
  let maxR = 0;
  const row = (steps, by, x0) => {
    let first = null, prev = null;
    steps.forEach(([k, txt, key], i) => {
      const n = add(k === 'B' ? T.blue : T.white, txt, x0 + i * 420, by);
      if (key) stamp(n);
      if (prev) link(prev, n, 'RIGHT', 'LEFT');
      prev = n; first = first || n; maxR = Math.max(maxR, n.x + n.width);
    });
    return first;
  };
  const a = add(T.ell, spec.start, 108, 60);
  const e = add(T.entry, spec.entry[0], 70, 300);
  if (spec.entry[1]) stamp(e);
  link(a, e, 'BOTTOM', 'TOP');
  let prevNode = e, dy = 540;
  for (const d of spec.decisions) {               // d.branches.length <= 3
    const dn = add(T.dia, d.text, 60, dy);
    link(prevNode, dn, 'BOTTOM', 'TOP');
    d.branches.forEach(([label, steps], i) => {
      const x0 = i === 2 ? Math.max(520, 340 + label.length * 15) : 520;
      link(dn, row(steps, dy + 320 + i * 240, x0), 'BOTTOM', 'LEFT', T.lab[i], label);
    });
    prevNode = dn; dy += 320 + d.branches.length * 240 + 80;
  }
  let by = dy - 80;
  for (const steps of spec.loose || []) { row(steps, by, 520); by += 240; }
  const bottom = Math.max(...s.children.filter(c => c.type === 'SHAPE_WITH_TEXT').map(c => c.y + c.height));
  s.resizeWithoutConstraints(maxR + 320, bottom + 120);
  return s;
}
```

Built this way: Get an answer flow `5181:125180` (two diamonds and a loose officer row) and Manage chats flow `5181:125475` (two diamonds).
