// Mr Wong Malatang, concept site interactions.
(() => {
  "use strict";

  const PHONE = "+447747480822";
  const SVG_NS = "http://www.w3.org/2000/svg";

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("mobile-menu");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
  };
  toggle.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); toggle.focus(); } });

  /* ---------- Bowl builder ---------- */
  // Sample ingredients for the concept. Each one knows how to draw itself in the bowl.
  const INGREDIENTS = [
    { id: "lotus", name: "Lotus root", color: "#f3e3c8", draw: lotus },
    { id: "broccoli", name: "Broccoli", color: "#4f9e36", draw: broccoli },
    { id: "bokchoy", name: "Bok choy", color: "#7cc35a", draw: leaf },
    { id: "enoki", name: "Enoki", color: "#f4eedc", draw: enoki },
    { id: "woodear", name: "Wood ear", color: "#2a1a14", draw: woodEar },
    { id: "potato", name: "Potato slices", color: "#f0d38a", draw: potato },
    { id: "tofuskin", name: "Tofu skin", color: "#e8c272", draw: tofu },
    { id: "fishball", name: "Fish balls", color: "#fbf4e6", draw: ball },
    { id: "meatball", name: "Beef balls", color: "#8a5a3c", draw: ball },
    { id: "prawn", name: "Prawns", color: "#f07a4a", draw: prawn },
    { id: "glass", name: "Glass noodles", color: "#e9e4d6", draw: noodles },
    { id: "ramen", name: "Instant noodles", color: "#f2cf6b", draw: noodles },
  ];
  const HEAT = ["No spice", "Mild", "Medium", "Hot", "Mr Wong hot"];

  // Fixed spots on the broth surface so the bowl always looks composed.
  const SPOTS = [
    [128, 116], [262, 110], [196, 134], [160, 100], [232, 128], [300, 124],
    [100, 128], [212, 102], [170, 138], [270, 136], [140, 128], [246, 96],
  ];

  const form = document.getElementById("bowl-form");
  const ingWrap = document.getElementById("ingredients");
  const items = document.querySelector(".bowl-items");
  const flakes = document.querySelector(".chili-flakes");
  const heat = document.getElementById("heat");
  const heatValue = document.getElementById("heat-value");
  const send = document.getElementById("send-bowl");
  const stops = document.querySelectorAll("#g-broth stop");
  const out = (k) => document.querySelector(`[data-out="${k}"]`);

  ingWrap.innerHTML = INGREDIENTS.map((i) => `
    <label><input type="checkbox" name="ing" value="${i.id}">
      <span><i class="chip-dot" style="background:${i.color}"></i>${i.name}</span></label>`).join("");

  const DEFAULTS = ["lotus", "broccoli", "fishball", "glass"];
  const applyDefaults = () => {
    form.querySelectorAll('input[name="ing"]').forEach((c) => { c.checked = DEFAULTS.includes(c.value); });
    form.querySelector('input[name="broth"][value="Mala Soup"]').checked = true;
    heat.value = 2;
  };

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  }

  function render() {
    const broth = form.querySelector('input[name="broth"]:checked');
    const picked = [...form.querySelectorAll('input[name="ing"]:checked')].map((c) => INGREDIENTS.find((i) => i.id === c.value));
    const level = Number(heat.value);

    stops[0].setAttribute("stop-color", broth.dataset.h);
    stops[1].setAttribute("stop-color", broth.dataset.c);

    // Redraw only what changed so new items "drop" into the bowl.
    const present = new Set([...items.children].map((g) => g.dataset.id));
    const wanted = new Set(picked.map((p) => p.id));
    [...items.children].forEach((g) => { if (!wanted.has(g.dataset.id)) g.remove(); });
    picked.forEach((p, idx) => {
      if (present.has(p.id)) return;
      const [x, y] = SPOTS[INGREDIENTS.indexOf(p) % SPOTS.length];
      const g = el("g", { "data-id": p.id }, items);
      const inner = el("g", { transform: `translate(${x} ${y})` }, g);
      p.draw(inner, p.color);
      g.style.animationDelay = `${idx * 0.02}s`;
    });

    // Chilli flakes scale with heat.
    flakes.innerHTML = "";
    for (let n = 0; n < level * 7; n++) {
      const a = (n * 137.5) * Math.PI / 180;
      const r = 20 + (n * 11) % 110;
      el("circle", { cx: 200 + Math.cos(a) * r, cy: 124 + Math.sin(a) * r * 0.22, r: 2.2, fill: n % 3 ? "#6b0f08" : "#ffcf3a" }, flakes);
    }

    heatValue.textContent = HEAT[level];
    heat.setAttribute("aria-valuetext", HEAT[level]);
    out("broth").textContent = broth.value;
    out("heat").textContent = HEAT[level];
    out("count").textContent = `${picked.length} picked`;
    out("list").textContent = picked.length ? picked.map((p) => p.name).join(", ") : "Pick a few ingredients to start.";

    const msg = `Hi Mr Wong! I'd like a bowl:\n- Base: ${broth.value}\n- Heat: ${HEAT[level]}\n- With: ${picked.map((p) => p.name).join(", ") || "your recommendation"}`;
    // "?&body=" works on both iOS and Android SMS apps.
    send.href = `sms:${PHONE}?&body=${encodeURIComponent(msg)}`;
  }

  form.addEventListener("input", render);
  document.getElementById("reset-bowl").addEventListener("click", () => { items.innerHTML = ""; applyDefaults(); render(); });

  // "Build with this" links on the broth cards preselect the broth.
  document.querySelectorAll("[data-pick]").forEach((a) => a.addEventListener("click", () => {
    const input = form.querySelector(`input[name="broth"][value="${a.dataset.pick}"]`);
    if (input) { input.checked = true; render(); }
  }));

  applyDefaults();
  render();

  /* ---------- Ingredient drawings (simple, flat, on-brand) ---------- */
  function lotus(g, c) {
    el("circle", { r: 18, fill: c, stroke: "#d4b98e", "stroke-width": 2 }, g);
    [[-7, -5], [6, -7], [8, 5], [-5, 8], [0, 0]].forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 3.6, fill: "#c9381f" }, g));
  }
  function broccoli(g) {
    el("rect", { x: -3, y: 6, width: 7, height: 14, rx: 3, fill: "#8bbf5a" }, g);
    el("circle", { r: 12, fill: "#3f8a2d" }, g);
    el("circle", { cx: 11, cy: 3, r: 10, fill: "#4f9e36" }, g);
    el("circle", { cx: -9, cy: 5, r: 9, fill: "#35772a" }, g);
  }
  function leaf(g, c) {
    el("path", { d: "M-20 4c10-16 34-14 40 0-14 8-26 8-40 0Z", fill: c }, g);
    el("path", { d: "M-16 4h32", stroke: "#e8f5d8", "stroke-width": 3, "stroke-linecap": "round" }, g);
  }
  function enoki(g, c) {
    for (let i = -3; i <= 3; i++) {
      el("path", { d: `M${i * 4} 12 L${i * 5} -8`, stroke: c, "stroke-width": 2.4, "stroke-linecap": "round" }, g);
      el("circle", { cx: i * 5, cy: -9, r: 2.6, fill: "#e5d9b8" }, g);
    }
  }
  function woodEar(g, c) {
    el("path", { d: "M-16 0c0-12 30-14 32 0 2 10-12 6-16 10-6-4-16 2-16-10Z", fill: c }, g);
  }
  function potato(g, c) {
    el("ellipse", { rx: 16, ry: 11, fill: c, stroke: "#d9b45e", "stroke-width": 2 }, g);
    el("ellipse", { cx: 6, cy: 4, rx: 14, ry: 10, fill: c, stroke: "#d9b45e", "stroke-width": 2 }, g);
  }
  function tofu(g, c) {
    el("rect", { x: -12, y: -10, width: 24, height: 20, rx: 3, fill: c, transform: "rotate(-14)" }, g);
    el("path", { d: "M-8 -4h14M-8 2h12", stroke: "#c99a45", "stroke-width": 1.5, transform: "rotate(-14)" }, g);
  }
  function ball(g, c) {
    el("circle", { cx: -8, r: 10, fill: c, stroke: "rgba(0,0,0,.15)", "stroke-width": 2 }, g);
    el("circle", { cx: 9, cy: -4, r: 9, fill: c, stroke: "rgba(0,0,0,.15)", "stroke-width": 2 }, g);
    el("circle", { cx: -10, cy: -3, r: 2.5, fill: "#fff", opacity: .6 }, g);
  }
  function prawn(g, c) {
    el("path", { d: "M-12 4c8-14 28-8 22 8-4 8-16 6-15 0 0-4 7-3 7 0", fill: "none", stroke: c, "stroke-width": 8, "stroke-linecap": "round" }, g);
  }
  function noodles(g, c) {
    for (let i = 0; i < 4; i++) {
      el("path", { d: `M-22 ${-6 + i * 4} q8 -6 14 0 t14 0 t14 0`, fill: "none", stroke: c, "stroke-width": 2.6, "stroke-linecap": "round" }, g);
    }
  }

  /* ---------- Reveal on scroll ---------- */
  const targets = document.querySelectorAll(".section-head, .broth-card, .how__steps li, .promise__grid li, .rating__inner, .visit__info, .visit__map");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    targets.forEach((t) => t.classList.add("reveal"));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    targets.forEach((t) => io.observe(t));
  }
})();
