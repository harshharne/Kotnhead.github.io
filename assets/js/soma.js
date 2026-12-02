/* =====================================================================
   Soma Tiles case study: the page breathes, and the framing is drawn.
   Hero breath · knowing/sensing fields · framing ribbon · tree, burst
   and thread connectors · tunnel reels · dot grids · stamps · live
   breath trace · stacked table labels. Reduced motion: drawn still.
   ===================================================================== */
{
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- Hero breath ---------- */
  const breath = $("#breath"), rd = $(".readout"), rtext = $("#rtext");
  const CYCLE = [["in", 4, .72, .96], ["out", 5, .96, .72], ["in", 4, .72, .96], ["out", 5, .96, .72], ["in", 2.4, .72, .86], ["held", 6.5, .86, .86], ["out", 4, .86, .72]];
  const total = CYCLE.reduce((a, c) => a + c[1], 0);
  if (breath) {
    if (reduce) breath.style.setProperty("--s", .86);
    else {
      const t0 = performance.now(); let last = "";
      const tick = now => {
        let t = ((now - t0) / 1000) % total, i = 0;
        while (t > CYCLE[i][1]) { t -= CYCLE[i][1]; i++; }
        const [ph, d, a, b] = CYCLE[i];
        const s = a + (b - a) * ease(t / d);
        breath.style.setProperty("--s", ph === "held" ? s + Math.sin(now / 90) * .0015 : s);
        const label = ph === "held" ? `breath · held 00:0${Math.floor(t)}` : `breath · ${ph}`;
        if (label !== last) { rtext.textContent = label; rd.classList.toggle("held", ph === "held"); last = label; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /* ---------- Knowing vs sensing ---------- */
  const KNOW = [["HRV", "45"], ["Step count", "3,200"], ["Stress score", "elevated"], ["Sleep cycles"], ["BMI"], ["Body fat %"], ["Cortisol"], ["Blood pressure"], ["Calories"], ["Metabolic rate"], ["Circadian data"], ["Organ taxonomy"], ["Muscle names"], ["Neurochemistry"]];
  const SENSE = ["something I can’t name yet", "weight behind the shoulders", "breath going shallow", "heavy", "numb", "hunger that isn’t hunger", "tightness before speaking", "the warmth behind the sternum", "nothing", "separated", "the gap between body and world", "within", "the leaves moving, and feeling"];
  const know = $("#know"), sense = $("#sense"), r1 = seeded(7);
  const jit = KNOW.map(() => [r1(), r1()]), jit2 = SENSE.map(() => [r1(), r1()]);
  const layoutKS = () => {
    if (know) {
      const cols = know.clientWidth > 440 ? 2 : 1, rows = Math.ceil(KNOW.length / cols);
      know.innerHTML = KNOW.map(([w, v], i) => {
        const c = i % cols, r = Math.floor(i / cols);
        return `<span class="kw" style="left:${c * 52 + jit[i][0] * 6}%;top:${(r / rows) * 92 + jit[i][1] * 3}%">${esc(w)}${v ? `<i>${esc(v)}</i>` : ""}</span>`;
      }).join("");
    }
    if (sense) {
      const wide = sense.clientWidth > 440;
      sense.innerHTML = SENSE.map((w, i) => {
        const x = (wide ? [4, 30, 12, 46, 22] : [0, 14, 4, 22, 8])[i % 5] + jit2[i][0] * (wide ? 8 : 4);
        return `<span class="sw" style="left:${x}%;top:${(i / SENSE.length) * 94}%">${esc(w)}</span>`;
      }).join("");
    }
  };
  layoutKS();
  if (sense && !reduce) setInterval(() => {
    for (const el of $$(".sw", sense)) if (Math.random() < .35) { const b = Math.random() < .5; el.style.filter = b ? "blur(2.6px)" : "none"; el.style.opacity = b ? .5 : 1; }
  }, 2400);

  /* ---------- Geometry helpers for connectors ---------- */
  const rel = (el, F) => { const r = el.getBoundingClientRect(); return { l: r.left - F.left, r: r.right - F.left, t: r.top - F.top, b: r.bottom - F.top, cx: r.left - F.left + r.width / 2, cy: r.top - F.top + r.height / 2 }; };
  const curve = (x1, y1, x2, y2) => { const mx = (x1 + x2) / 2; return `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`; };
  const shown = svg => svg && getComputedStyle(svg).display !== "none";

  /* Framing ribbon: scope narrowing across seven steps */
  const ribbon = $("#ribbon");
  const drawRibbon = () => {
    if (!ribbon) return;
    const W = ribbon.clientWidth, H = ribbon.clientHeight, mid = H / 2, top = [], bot = [];
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * W, k = 1 - ease(i / 60) * .94, w = (H / 2 - 4) * k;
      top.push(`${x.toFixed(1)} ${(mid - w).toFixed(1)}`); bot.unshift(`${x.toFixed(1)} ${(mid + w).toFixed(1)}`);
    }
    const nSteps = $$(".ribbon-steps li").length || 7;
    const ticks = Array.from({ length: nSteps }, (_, i) => i * (W + 8) / nSteps + 3).map(x => `<line x1="${x}" x2="${x}" y1="0" y2="${H}" stroke="rgba(22,22,21,.12)"/><circle cx="${x}" cy="${mid}" r="3" fill="#161615"/>`).join("");
    const tk = W >= 700 ? ticks : "";
    ribbon.setAttribute("viewBox", `0 0 ${W} ${H}`);
    ribbon.innerHTML = `<defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#b9dcf1"/><stop offset=".55" stop-color="#e6b8c0"/><stop offset="1" stop-color="#ff5a36"/></linearGradient></defs>
      <path d="M${top.join("L")}L${bot.join("L")}Z" fill="url(#rg)" opacity=".9"/>${tk}
      <text x="12" y="${mid - 9}" font-family="Plex Mono, monospace" font-size="11" fill="#10202b">scope</text>`;
  };

  /* F1 tree */
  const tree = $("#tree");
  const drawTree = () => {
    const svg = tree && $(".links", tree); if (!shown(svg)) return;
    const F = tree.getBoundingClientRect(), root = rel($(".t-root", tree), F);
    const d = $$(".t-dom > b", tree).map(b => { const e = rel(b, F); return curve(root.r, root.cy, e.l - 8, e.cy); }).join("");
    svg.setAttribute("viewBox", `0 0 ${F.width} ${F.height}`);
    svg.innerHTML = `<path d="${d}" fill="none" stroke="#5e5297" stroke-opacity=".5" stroke-width="1"/>`;
  };

  /* Bursts and mind maps */
  const bursts = $$(".burst");
  const drawBurst = () => {
    for (const burst of bursts) {
      const svg = $(".links", burst); if (!shown(svg)) continue;
      const F = burst.getBoundingClientRect(), c = rel($(".b-core", burst), F);
      const d = $$(".b-node", burst).map(n => { const e = rel(n, F); return `M${c.cx} ${c.cy}L${e.cx} ${e.cy}`; }).join("");
      svg.setAttribute("viewBox", `0 0 ${F.width} ${F.height}`);
      svg.innerHTML = `<path d="${d}" fill="none" stroke="#ff5a36" stroke-opacity=".55" stroke-width="1" stroke-dasharray="3 5"/>`;
    }
  };

  /* F4 threads */
  const threads = $("#threads");
  const drawThreads = () => {
    const svg = threads && $(".links", threads); if (!shown(svg)) return;
    const F = threads.getBoundingClientRect(), node = rel($(".th-node", threads), F);
    const rows = $$(".th-row", threads), n = rows.length;
    svg.setAttribute("viewBox", `0 0 ${F.width} ${F.height}`);
    svg.innerHTML = rows.map((row, i) => {
      const lab = rel($("b", row), F), pts = $$("span", row).map(s => rel(s, F));
      const ty = node.t + 24 + (node.b - node.t - 48) * (n > 1 ? i / (n - 1) : .5);
      let d = `M${lab.r + 4} ${lab.cy}`;
      for (const p of pts) d += `L${p.cx} ${p.cy}`;
      const last = pts[pts.length - 1];
      const mx = (last.cx + node.l) / 2;
      d += `C${mx} ${last.cy} ${mx} ${ty} ${node.l - 2} ${ty}`;
      return `<path d="${d}" fill="none" stroke="${i % 2 ? "#5e5297" : "#ff5a36"}" stroke-opacity=".7" stroke-width="1.3"/>`;
    }).join("");
    for (const p of $$("path", svg)) p.style.setProperty("--len", Math.ceil(p.getTotalLength()));
  };

  /* F6 reels: roll each column so its choice sits in the lens */
  const reels = $("#reels");
  const placeReels = settled => {
    if (!reels || innerWidth <= 600) return;
    const mid = reels.clientHeight / 2;
    for (const ul of $$(".reel ul", reels)) {
      const li = settled ? $(".pick", ul) : ul.children[0];
      ul.style.setProperty("--ty", `${mid - li.offsetTop - li.offsetHeight / 2}px`);
    }
  };

  const drawAll = () => { drawRibbon(); drawTree(); drawBurst(); drawThreads(); placeReels(reels && reels.classList.contains("in")); };
  const ro = new ResizeObserver(() => { drawAll(); layoutKS(); });
  for (const el of [ribbon, tree, threads, reels, ...bursts]) if (el) ro.observe(el);
  document.fonts && document.fonts.ready.then(drawAll);

  /* Reveal once in view */
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      e.target.classList.add("in"); io.unobserve(e.target);
      if (e.target === reels) placeReels(true);
    }
  }, { threshold: .35 });
  for (const el of $$(".reveal, #threads, #reels")) { if (reduce) { el.classList.add("in"); if (el === reels) placeReels(true); } else io.observe(el); }

  /* Dot grids */
  const dots = (id, n, on, seed) => {
    const el = $(id); if (!el) return;
    const r = seeded(seed), idx = Array.from({ length: n }, (_, i) => i).sort(() => r() - .5).slice(0, on), set = new Set(idx);
    el.innerHTML = Array.from({ length: n }, (_, i) => `<i${set.has(i) ? ' class="on"' : ""}></i>`).join("");
  };
  dots("#stone", 200, 160, 11); dots("#d-breath", 90, 2, 5); dots("#d-upper", 90, 50, 3);

  /* ---------- Breath trace ---------- */
  const cv = $("#sig"), steps = $$(".ddr li");
  if (cv) {
    const ctx = cv.getContext("2d"), THRESH = 5;
    const PLAN = [["b", 4.2], ["b", 4], ["b", 4.4], ["h", 9], ["b", 4], ["b", 4.2], ["h", 3], ["b", 4.3], ["b", 4], ["h", 8], ["b", 4.2]];
    const segs = []; let acc = 0;
    for (const [k, d] of PLAN) { segs.push({ k, s: acc, e: acc + d }); acc += d; }
    const LOOP = acc;
    const segAt = t => { t = ((t % LOOP) + LOOP) % LOOP; return segs.find(g => t >= g.s && t < g.e) || segs[0]; };
    const val = t => {
      const tt = ((t % LOOP) + LOOP) % LOOP, g = segAt(tt), p = (tt - g.s) / (g.e - g.s);
      const noise = Math.sin(t * 7.3) * .02 + Math.sin(t * 13.1) * .012;
      return g.k === "h" ? .06 + noise * .8 : Math.sin(p * Math.PI * 2 - Math.PI / 2) * .5 + .5 + noise;
    };
    let W = 0, H = 0, dpr = 1;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
    const tag = (x, y, text, col) => {
      ctx.font = "11.5px 'Plex Mono', ui-monospace, monospace";
      const w = ctx.measureText(text).width + 12, h = 20;
      x = Math.max(6, Math.min(W - w - 6, x)); y = Math.max(6, Math.min(H - h - 6, y));
      ctx.fillStyle = "#111312"; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
      ctx.fillStyle = col; ctx.fillText(text, x + 6, y + 14);
    };
    const draw = now => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const SPAN = W < 520 ? 13 : 22, top = 44, bot = H - 40;
      const X = t => W * (1 - (now - t) / SPAN), Y = v => bot - v * (bot - top);
      ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(0, Y(.06)); ctx.lineTo(W, Y(.06)); ctx.stroke(); ctx.setLineDash([]);
      const t0 = now - SPAN; ctx.lineWidth = 1.6; ctx.lineJoin = "round";
      let prevHot = null; ctx.beginPath();
      for (let px = 0; px <= W; px += 2) {
        const t = t0 + (px / W) * SPAN, g = segAt(t), tt = ((t % LOOP) + LOOP) % LOOP;
        const hot = g.k === "h" && (tt - g.s) >= THRESH;
        if (hot !== prevHot) { if (prevHot !== null) { ctx.stroke(); ctx.beginPath(); ctx.moveTo(px - 2, Y(val(t - SPAN / W * 2))); } ctx.strokeStyle = hot ? "#ff5a36" : "#e9eee8"; prevHot = hot; }
        px === 0 ? ctx.moveTo(px, Y(val(t))) : ctx.lineTo(px, Y(val(t)));
      }
      ctx.stroke();
      let state = 0;
      for (let base = Math.floor(t0 / LOOP) * LOOP; base < now + LOOP; base += LOOP) {
        for (const g of segs) {
          const s = base + g.s, e = base + g.e;
          if (g.k !== "h" || e < t0 || s > now) continue;
          const xs = X(s);
          ctx.strokeStyle = "rgba(163,233,192,.6)"; ctx.beginPath(); ctx.moveTo(xs, top - 8); ctx.lineTo(xs, bot + 6); ctx.stroke();
          tag(xs + 6, top - 34, "flatline", "#a3e9c0");
          const dur = g.e - g.s;
          if (dur >= THRESH) {
            if (s + THRESH <= now) {
              const xt = X(s + THRESH);
              ctx.strokeStyle = "#ff5a36"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(xt, top - 8); ctx.lineTo(xt, bot + 6); ctx.stroke(); ctx.setLineDash([]);
              tag(xt + 6, Y(.06) - 54, "trigger → hub → breeze", "#ff5a36");
            }
          } else if (e <= now) tag(X(e) + 4, Y(.06) - 30, "breath · reset", "#b9a8ff");
          if (now >= s && now < e) { const c = now - s; tag(W - 120, Y(.06) - 30, `count 0:0${Math.floor(c)}`, c >= THRESH ? "#ff5a36" : "#a3e9c0"); state = c >= THRESH ? 2 : 1; }
          else if (now >= e && now < e + 2.5 && dur >= THRESH) state = 2;
        }
      }
      const vb = Math.floor(now / LOOP) * LOOP;
      if (vb >= t0) { tag(X(vb) + 6, bot - 4, "oscillation ✓", "#a3e9c0"); tag(X(vb) + 6, bot + 18, "movement ✓", "#a3e9c0"); }
      ctx.font = "11px 'Plex Mono', ui-monospace, monospace"; ctx.fillStyle = "rgba(255,255,255,.45)";
      ctx.fillText(`illustrative timing · threshold ${THRESH} s`, 8, H - 10);
      ctx.textAlign = "right"; ctx.fillText("now", W - 8, H - 10); ctx.textAlign = "left";
      steps.forEach((li, i) => li.classList.toggle("on", i === state));
    };
    const still = LOOP * .38 + 7.2;
    const sro = new ResizeObserver(() => { size(); if (reduce) draw(still); });
    sro.observe(cv); size();
    if (reduce) draw(still);
    else {
      let visible = true;
      new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);
      const start = performance.now();
      const loop = n => { if (visible) draw((n - start) / 1000 + 22); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }

  /* Centre wide diagrams that scroll on phones */
  const ch = $(".channel"); if (ch && ch.scrollWidth > ch.clientWidth) ch.scrollLeft = (ch.scrollWidth - ch.clientWidth) / 2;

  /* ---------- Stacked table labels ---------- */
  for (const c of $$(".stack td")) {
    let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan;
    c.dataset.l = c.closest("table").rows[0].cells[i]?.textContent || "";
  }
}
