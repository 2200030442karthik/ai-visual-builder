/* 10.36 (owner: "minimum 100 unique infographics in our standard for every run, useful, not dummy"): the SL Design
   template slides as designs of the gallery.

   The templates (one designed slide per .pptx, 2 to 10 points; installed on every PC by the exe) are read by this PC's
   service (slsd_layouts.py, never published): a preview of each design with its text slots empty, and the slots - point
   i's title (T_Text_i) and description (Text_i), with their boxes, sizes and alignment. Here:
     - the content is matched to the templates of its number of points (its groups for grouped content),
     - each slot gets the content's words at the template's size, shrunk to fit (never below SLSD_MIN pt), and a
       template where the words do not fit, that needs descriptions the content lacks, or that numbers steps the
       content does not order, is not offered,
     - the preview is the template's design with the words in its slots, and
     - Insert asks the service for the template's slide with the words written in (its filler text emptied, the slide's
       title set) and puts it in the deck as a new slide after the selected one: the design exactly as SL Design made it.
   Each template is its own design (never a colour copy of another), offered as part of the built-in design pack. */
const SLSD_MIN = 12;                 // the smallest text size a slot may shrink to (pt)
const SLSD_SCALES = [1, 0.92, 0.84, 0.76, 0.68, 0.6];
const SLSD_TPL = { lay: {}, pending: {}, off: false };

async function slsdLayouts(n) {
  if (SLSD_TPL.off || !(n >= 2 && n <= 10)) return [];
  if (SLSD_TPL.lay[n]) return SLSD_TPL.lay[n];
  if (!SLSD_TPL.pending[n]) {
    SLSD_TPL.pending[n] = api('/api/slsd/layouts?n=' + n, null, 90000).then(r => {
      const L = r && r.ok && Array.isArray(r.list) ? r.list.filter(x => x && x.id && Array.isArray(x.slots) && x.svg) : [];
      if (r && r.ok === false && /not installed/i.test(r.error || '')) SLSD_TPL.off = true;
      if (r && (r.ok || L.length)) SLSD_TPL.lay[n] = L;
      orchNote(`SL Design templates for ${n} points: ${L.length}`);
      return L;
    }).catch(e => { orchNote('SL Design templates: ' + errText(e)); return []; }).finally(() => { delete SLSD_TPL.pending[n]; });
  }
  return SLSD_TPL.pending[n];
}

/* The size (pt) at which text fits a slot (its box less its insets), from the template's size down to SLSD_MIN; 0: never. */
function slsdFit(text, slot, bold) {
  const t = String(text || '').trim();
  if (!t) return slot.size;
  const ins = slot.ins || [7.2, 3.6, 7.2, 3.6], w = slot.box[2] - ins[0] - ins[2], h = slot.box[3] - ins[1] - ins[3];
  const room = h * (slot.fit === 'grow' ? 1.2 : 1) + 2;          // a box that grows with its text may grow a little
  const wf = bold ? 0.6 : 0.56;
  for (const k of SLSD_SCALES) {
    const s = Math.max(SLSD_MIN, Math.round(slot.size * k * 2) / 2);
    const longest = Math.max(...t.split(/\s+/).map(x => x.length)) * s * wf;
    // linesAt (rebuild.js) wraps at 0.55 em per character inside w less 14.4 pt of insets: the slot's width is given back
    if (longest <= w && linesAt(t, w + 14.4, s * wf / 0.55) * s * 1.18 <= room) return s;
    if (s <= SLSD_MIN) break;
  }
  return 0;
}

/* The content in a template: { slots: [{title, text, size, title_size, bold_first}], prims } or { why }. */
function slsdFill(L, P, R) {
  const G = planGroups(P), grouped = G.length >= 2 && typeof planAllGrouped === 'function' && planAllGrouped(P);
  const seq = typeof planSeq === 'function' && planSeq(P);
  let units;
  if (grouped) {
    if (L.n !== G.length) return { why: 'another number of groups' };
    if (!L.titles) return { why: 'no place for the group names' };
    units = G.map(x => ({ title: x.g.name, text: x.items.map(i => i.label + (i.detail ? ': ' + i.detail : '')).join('\n') }));
  } else {
    if (L.n !== P.items.length) return { why: 'another number of points' };
    const its = seq && typeof planOrder === 'function' ? planOrder(P) : P.items, det = its.filter(i => i.detail).length;
    if (L.titles) {
      // a title and a description for every point: a template with descriptions needs them all (no empty boxes)
      if (det < its.length) return { why: 'descriptions missing for some points' };
      units = its.map(i => ({ title: i.label, text: i.detail }));
    } else units = its.map(i => ({ text: i.label + (i.detail ? '\n' + i.detail : ''), bold_first: !!i.detail }));
  }
  if (L.numbered && !seq) return { why: 'numbers steps the content does not order' };
  const slots = [], prims = [{ t: 'image', href: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(L.svg), x: L.box[0], y: L.box[1], w: L.box[2], h: L.box[3], tpl: true }];
  let small = 1;
  for (let i = 0; i < L.n; i++) {
    const u = units[i], S = L.slots[i], out = {};
    if (S.title) {
      const s = slsdFit(u.title, S.title, true);
      if (!s) return { why: `"${u.title}" does not fit` };
      out.title = u.title; out.title_size = s; small = Math.min(small, s / S.title.size);
      prims.push(slsdText(S.title, u.title, s, true));
    }
    const s = slsdFit(u.text, S.text, !!u.bold_first || S.text.bold);
    if (!s) return { why: `"${String(u.text).slice(0, 40)}" does not fit` };
    Object.assign(out, { text: u.text, size: s, bold_first: !!u.bold_first }); small = Math.min(small, s / S.text.size);
    prims.push(slsdText(S.text, u.text, s, S.text.bold, u.bold_first));
    slots.push(out);
  }
  return { slots, prims, small };
}
const slsdText = (S, text, size, bold, boldFirst) => {
  const ins = S.ins || [7.2, 3.6, 7.2, 3.6];
  return { t: 'text', x: S.box[0] + ins[0], y: S.box[1] + ins[1], w: Math.max(4, S.box[2] - ins[0] - ins[2]), h: Math.max(4, S.box[3] - ins[1] - ins[3]),
    text: String(text), size, color: S.color || INK, bold: !!bold || !!boldFirst, align: S.align || 'left', valign: S.anchor || 'top', tpl: true };
};

/* The gallery's designs from the templates: every template of the content's number of points (or groups) that the
   content fits, each its own design. Previews only: nothing is asked of PowerPoint until Insert. */
async function orchTemplates(ctx) {
  const m = await orchPlanInit(ctx);
  if (!m) return [];
  const P = m.plan, G = planGroups(P), n = G.length >= 2 && planAllGrouped(P) ? G.length : P.items.length;
  const list = await slsdLayouts(n), out = [], why = {}, fam = new Map();
  for (const L of list) {
    const f = slsdFill(L, P, ctx.R);
    if (!f.slots) { const k = String(f.why).replace(/".*"/, '"…"'); why[k] = (why[k] || 0) + 1; continue; }
    const k = L.family || L.id;
    if (!fam.has(k)) fam.set(k, []);
    fam.get(k).push([L, f]);
  }
  // one template of each family of look-alikes (the same design in other colours) per Generate - another one next time
  const seed = String(ORCH.runSeed || ORCH.seed || '');
  for (const [k, members] of fam) {
    const h = String(hashText(seed + '|' + k)); let x = 0; for (const ch of h) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
    const [L, f] = members[x % members.length];
    out.push({ id: 'T:' + L.id, engine: 'builtin', own: true, tpl: L.id, lib: 'tpl:' + L.id, title: 'SL Design: ' + (L.name || 'template') + ' · ' + L.id.replace('_point/', '-'), family: 'tpl_' + L.id,
      category: 'SL Design template ' + L.id, prims: f.prims, edit: 'full', complete: true, slides: 1, rich: true, relevant: true,
      base: 96 + Math.round(6 * f.small) + (L.pictures ? 0 : 2), why: 'An SL Design template slide with your words in it; it goes in as a new slide after this one',
      insert: () => slsdInsert(L, f, P) });
  }
  if (list.length) orchNote(`SL Design templates: ${out.length} offered (one per family) of ${list.length}`, why);
  return out;
}
registerEngine({ id: 'templates', kind: 'native', order: 12,
  available: () => !SLSD_TPL.off,
  run: async ctx => orchTemplates(ctx),
  more: async () => [] });

/* Insert: the template's slide with the words written in (the service), as a new slide after the selected one. */
async function slsdInsert(L, f, P) {
  if (!state.inOffice) return false;
  if (typeof ensureGate === 'function' && !(await ensureGate())) return false;
  const res = await api('/api/slsd/fill', { id: L.id, slots: f.slots, title: P.title || '' }, 60000);
  if (!res || !res.ok || !res.b64) throw new Error((res && res.error) || 'the template could not be prepared');
  let ok = false;
  await PowerPoint.run(async context => {
    const sel = context.presentation.getSelectedSlides(), all = context.presentation.slides;
    sel.load('items/id'); all.load('items/id');
    await context.sync();
    if (!sel.items.length) throw new Error('Click a slide in the slide list on the left first.');
    const before = new Set(all.items.map(s => s.id));
    context.presentation.insertSlidesFromBase64(res.b64, { formatting: 'UseDestinationTheme', targetSlideId: sel.items[0].id });
    await context.sync();
    all.load('items/id');
    await context.sync();
    const added = all.items.filter(s => !before.has(s.id)).map(s => s.id);
    if (!added.length) return;
    context.presentation.setSelectedSlides([added[0]]);
    await context.sync();
    state.lastInsert = { slideId: added[0], ids: [], newSlide: true, extraSlides: [] };
    ok = true;
  });
  return ok;
}
