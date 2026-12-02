/* =====================================================================
   Soma Tiles case study: the page breathes.
   1. Hero glow inhales, exhales and sometimes holds (with a readout).
   2. Knowing vs sensing word fields.
   3. Funnel connector lines, measured from the layout.
   4. Live breath trace: oscillation, flatline, count, trigger.
   5. Labels for stacked tables on phones.
   Reduced motion: everything drawn once, still.
   ===================================================================== */
{
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));

  /* ---------- 1. Breathing hero ---------- */
  const breath = $("#breath"), rd = $(".readout"), rtext = $("#rtext");
  const CYCLE = [ // phase, seconds, from, to
    ["in", 4, .72, .96], ["out", 5, .96, .72],
    ["in", 4, .72, .96], ["out", 5, .96, .72],
    ["in", 2.4, .72, .86], ["held", 6.5, .86, .86], ["out", 4, .86, .72]
  ];
  const total = CYCLE.reduce((a, c) => a + c[1], 0);
  if (breath) {
    if (reduce) { breath.style.setProperty("--s", .86); }
    else {
      const t0 = performance.now();
      let last = "";
      const tick = now => {
        let t = ((now - t0) / 1000) % total, i = 0;
        while (t > CYCLE[i][1]) { t -= CYCLE[i][1]; i++; }
        const [ph, d, a, b] = CYCLE[i];
        const s = a + (b - a) * ease(t / d);
        breath.style.setProperty("--s", ph === "held" ? s + Math.sin(now / 90) * 0.0015 : s);
        const label = ph === "held" ? `breath · held 00:0${Math.floor(t)}` : `breath · ${ph}`;
        if (label !== last) { rtext.textContent = label; rd.classList.toggle("held", ph === "held"); last = label; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /* ---------- 2. Knowing vs sensing ---------- */
  const KNOW = [["HRV", "45"], ["Step count", "3,200"], ["Stress score", "elevated"], ["Sleep cycles"], ["BMI"], ["Body fat %"],
    ["Cortisol"], ["Blood pressure"], ["Calories"], ["Metabolic rate"], ["Circadian data"], ["Organ taxonomy"], ["Muscle names"], ["Neurochemistry"]];
  const SENSE = ["something I can’t name yet", "weight behind the shoulders", "breath going shallow", "heavy", "numb",
    "hunger that isn’t hunger", "tightness before speaking", "the warmth behind the sternum", "nothing", "separated",
    "the gap between body and world", "within", "the leaves moving, and feeling"];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const know = $("#know"), sense = $("#sense");
  const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(7);
  const jit = KNOW.map(() => [rnd(), rnd()]), jit2 = SENSE.map(() => [rnd(), rnd()]);
  const layout = () => {
    if (know) {
      const cols = know.clientWidth > 440 ? 2 : 1, rows = Math.ceil(KNOW.length / cols);
      know.innerHTML = KNOW.map(([w, v], i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const x = c * 52 + jit[i][0] * 6, y = (r / rows) * 92 + jit[i][1] * 3;
        return `<span class="kw" style="left:${x}%;top:${y}%">${esc(w)}${v ? `<i>${esc(v)}</i>` : ""}</span>`;
      }).join("");
    }
    if (sense) {
      const wide = sense.clientWidth > 440, rows = SENSE.length;
      sense.innerHTML = SENSE.map((w, i) => {
        const x = (wide ? [4, 30, 12, 46, 22] : [0, 14, 4, 22, 8])[i % 5] + jit2[i][0] * (wide ? 8 : 4), y = (i / rows) * 94;
        return `<span class="sw" style="left:${x}%;top:${y}%">${esc(w)}</span>`;
      }).join("");
    }
  };
  layout();
  if (sense && !reduce) {
    setInterval(() => {
      for (const el of $$(".sw", sense)) {
        if (Math.random() < .35) { const b = Math.random() < .5; el.style.filter = b ? "blur(2.6px)" : "none"; el.style.opacity = b ? .5 : 1; }
      }
    }, 2400);
  }

  /* ---------- 3. Funnel lines ---------- */
  const funnel = $("#funnel");
  const drawFunnel = () => {
    if (!funnel) return;
    const svg = $(".funnel-lines", funnel);
    if (getComputedStyle(svg).display === "none") return;
    const F = funnel.getBoundingClientRect();
    const box = el => { const r = el.getBoundingClientRect(); return { l: r.left - F.left, r: r.right - F.left, y: r.top - F.top + r.height / 2 }; };
    const node = box($("[data-f=b]", funnel));
    const curve = (x1, y1, x2, y2) => { const mx = (x1 + x2) / 2; return `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`; };
    let d1 = "", d2 = "";
    for (const el of $$("[data-f=a]", funnel)) { const b = box(el); d1 += curve(b.r + 6, b.y, node.l - 6, node.y); }
    for (const el of $$("[data-f=c]", funnel)) { const b = box(el); d2 += curve(node.r + 6, node.y, b.l - 6, b.y); }
    svg.setAttribute("viewBox", `0 0 ${F.width} ${F.height}`);
    svg.innerHTML = `<path d="${d1}" fill="none" stroke="#5e5297" stroke-opacity=".45" stroke-width="1"/>
      <path d="${d2}" fill="none" stroke="#ff5a36" stroke-width="1.3"/>
      <circle cx="${node.l - 6}" cy="${node.y}" r="3.5" fill="#5e5297"/><circle cx="${node.r + 6}" cy="${node.y}" r="3.5" fill="#ff5a36"/>`;
  };
  const fro = new ResizeObserver(() => { drawFunnel(); layout(); });
  if (funnel) fro.observe(funnel);
  document.fonts && document.fonts.ready.then(drawFunnel);

  /* ---------- 4. Breath trace ---------- */
  const cv = $("#sig");
  const steps = $$(".ddr li");
  if (cv) {
    const ctx = cv.getContext("2d");
    const THRESH = 5; // seconds, illustrative
    // timeline: breaths, a long hold (triggers), a short hold (resets)
    const PLAN = [["b", 4.2], ["b", 4], ["b", 4.4], ["h", 9], ["b", 4], ["b", 4.2], ["h", 3], ["b", 4.3], ["b", 4], ["h", 8], ["b", 4.2]];
    const segs = []; let acc = 0;
    for (const [k, d] of PLAN) { segs.push({ k, s: acc, e: acc + d }); acc += d; }
    const LOOP = acc;
    const segAt = t => { t = ((t % LOOP) + LOOP) % LOOP; return segs.find(g => t >= g.s && t < g.e) || segs[0]; };
    const val = t => {
      const tt = ((t % LOOP) + LOOP) % LOOP, g = segAt(tt), p = (tt - g.s) / (g.e - g.s);
      const noise = Math.sin(t * 7.3) * .02 + Math.sin(t * 13.1) * .012;
      if (g.k === "h") return .06 + noise * .8;
      return Math.sin(p * Math.PI * 2 - Math.PI / 2) * .5 + .5 + noise; // 0..1, one breath per segment
    };
    let W = 0, H = 0, dpr = 1;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
    const sro = new ResizeObserver(() => { size(); if (reduce) draw(LOOP * .38 + 7.2); });
    sro.observe(cv); size();

    const tag = (x, y, text, col, fill = "#111312") => {
      ctx.font = "11.5px 'Plex Mono', ui-monospace, monospace";
      const w = ctx.measureText(text).width + 12, h = 20;
      x = Math.max(6, Math.min(W - w - 6, x)); y = Math.max(6, Math.min(H - h - 6, y));
      ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
      ctx.fillStyle = col; ctx.fillText(text, x + 6, y + 14);
    };

    const draw = now => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const SPAN = W < 520 ? 13 : 22, padT = 44, padB = 40, top = padT, bot = H - padB;
      const X = t => W * (1 - (now - t) / SPAN), Y = v => bot - v * (bot - top);
      // baseline
      ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(0, Y(.06)); ctx.lineTo(W, Y(.06)); ctx.stroke(); ctx.setLineDash([]);
      // trace
      const t0 = now - SPAN;
      ctx.lineWidth = 1.6; ctx.lineJoin = "round";
      let prevHot = null; ctx.beginPath();
      for (let px = 0; px <= W; px += 2) {
        const t = t0 + (px / W) * SPAN, g = segAt(t), tt = ((t % LOOP) + LOOP) % LOOP;
        const hot = g.k === "h" && (tt - g.s) >= THRESH;
        if (hot !== prevHot) { if (prevHot !== null) { ctx.stroke(); ctx.beginPath(); ctx.moveTo(px - 2, Y(val(t - SPAN / W * 2))); } ctx.strokeStyle = hot ? "#ff5a36" : "#e9eee8"; prevHot = hot; }
        px === 0 ? ctx.moveTo(px, Y(val(t))) : ctx.lineTo(px, Y(val(t)));
      }
      ctx.stroke();
      // annotations for holds visible in window
      const cycleBase = Math.floor(t0 / LOOP) * LOOP;
      let state = 0;
      for (let base = cycleBase; base < now + LOOP; base += LOOP) {
        for (const g of segs) {
          const s = base + g.s, e = base + g.e;
          if (g.k !== "h" || e < t0 || s > now) continue;
          const xs = X(s);
          ctx.strokeStyle = "rgba(163,233,192,.6)"; ctx.beginPath(); ctx.moveTo(xs, top - 8); ctx.lineTo(xs, bot + 6); ctx.stroke();
          tag(xs + 6, top - 34, "flatline", "#a3e9c0");
          const dur = g.e - g.s;
          if (dur >= THRESH) {
            const xt = X(s + THRESH);
            if (s + THRESH <= now) {
              ctx.strokeStyle = "#ff5a36"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(xt, top - 8); ctx.lineTo(xt, bot + 6); ctx.stroke(); ctx.setLineDash([]);
              tag(xt + 6, Y(.06) - 54, "trigger → hub → breeze", "#ff5a36");
            }
          } else if (e <= now) { tag(X(e) + 4, Y(.06) - 30, "breath · reset", "#b9a8ff"); }
          if (now >= s && now < e) {
            const c = now - s;
            tag(W - 120, Y(.06) - 30, `count 0:0${Math.floor(c)}`, c >= THRESH ? "#ff5a36" : "#a3e9c0");
            state = c >= THRESH ? 2 : 1;
          } else if (now >= e && now < e + 2.5 && dur >= THRESH) state = 2;
        }
      }
      // verification tags near the start of each loop's first breath
      const vb = Math.floor(now / LOOP) * LOOP;
      if (vb >= t0) { tag(X(vb) + 6, bot - 4, "oscillation ✓", "#a3e9c0"); tag(X(vb) + 6, bot + 18, "movement ✓", "#a3e9c0"); }
      ctx.font = "11px 'Plex Mono', ui-monospace, monospace"; ctx.fillStyle = "rgba(255,255,255,.45)";
      ctx.fillText(`illustrative timing · threshold ${THRESH} s`, 8, H - 10);
      ctx.textAlign = "right"; ctx.fillText("now", W - 8, H - 10); ctx.textAlign = "left";
      steps.forEach((li, i) => li.classList.toggle("on", i === state));
    };

    if (reduce) draw(LOOP * .38 + 7.2);
    else {
      let visible = true;
      new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);
      const start = performance.now();
      const loop = n => { if (visible) draw((n - start) / 1000 + 22); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }

  /* ---------- 5. Stacked table labels ---------- */
  for (const c of $$(".stack td")) {
    let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan;
    c.dataset.l = c.closest("table").rows[0].cells[i]?.textContent || "";
  }
}
