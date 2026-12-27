const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('nav');

if (toggle && nav) {
    toggle.addEventListener('click', () => nav.classList.toggle('open'));
}


// ================================
// LIGHT / DARK THEME
// ================================

function toggleTheme() {
    const html = document.documentElement;
    const icon = document.getElementById("theme-icon");

    if (html.getAttribute("data-theme") === "dark") {
        html.setAttribute("data-theme", "light");
        icon.className = "fas fa-moon";
    } else {
        html.setAttribute("data-theme", "dark");
        icon.className = "fas fa-sun";
    }

    localStorage.setItem(
        "theme",
        html.getAttribute("data-theme")
    );
}


// Restore saved theme
const savedTheme = localStorage.getItem("theme") || "light";

document.documentElement.setAttribute(
    "data-theme",
    savedTheme
);

const themeIcon = document.getElementById("theme-icon");

if (themeIcon) {
    themeIcon.className =
        savedTheme === "dark"
            ? "fas fa-sun"
            : "fas fa-moon";
}

(() => {
  const hero = document.querySelector('.hero:not(#contact-network)');
  const cover = hero?.querySelector('.hero-cover');
  document.querySelectorAll('.paper .stats[data-network] > div').forEach(card => animate(card, true));
  if (!cover) return;
  animate(hero);
  const grid = document.querySelector('.research-grid');
  if (grid) animate(grid);

  function animate(banner, compact = false) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1';
    Object.assign(banner.style, {position: 'relative', isolation: 'isolate', background: '#04090e'});
    banner.prepend(canvas);
    if (banner === hero) {
      canvas.insertAdjacentHTML('afterend', `<svg aria-hidden="true" width="0" height="0" style="position:absolute">
    <defs>
      <filter id="contact-lettering" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 4 2 0 -1.7"/>
      </filter>
    </defs>
  </svg>`);
      cover.style.filter = 'url(#contact-lettering)';
      cover.style.pointerEvents = 'none';
      cover.alt = 'Sabbir Hossen — Natural Language Processing & Computer Vision Researcher';
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let width, height, radius, nodes, pointer, frame, last = 0, visible = true;

    function resize() {
      width = banner.clientWidth;
      height = banner.clientHeight;
      const scale = Math.min(devicePixelRatio || 1, 2);
      canvas.width = width * scale;
      canvas.height = height * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      radius = compact ? Math.min(88, Math.max(54, width / 3)) : Math.min(145, Math.max(65, width / 9));
      const count = compact ? Math.max(12, Math.min(28, Math.round(width * height / 1000))) : Math.min(140, Math.max(20, Math.round(width * height / (radius * radius) * 4.4)));
      nodes = Array.from({length: count}, () => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: Math.random() * 22 - 11, vy: Math.random() * 22 - 11,
        size: 0.85 + Math.random() * 1.4, light: Math.random() < 0.36
      }));
      pointer = null;
      draw(0);
    }

    function link(a, b, alpha, active) {
      ctx.strokeStyle = active ? 'rgba(54,224,255,' + alpha + ')' : 'rgba(104,196,222,' + alpha + ')';
      ctx.lineWidth = active ? 1.1 : 0.8;
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.stroke();
    }

    function draw(dt) {
      ctx.clearRect(0, 0, width, height);
      if (pointer) {
        const {px, py} = pointer;
        const glow = ctx.createRadialGradient(px, py, 0, px, py, radius * 1.35);
        glow.addColorStop(0, 'rgba(0,198,234,0.14)');
        glow.addColorStop(1, 'rgba(0,198,234,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }
      for (const n of nodes) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        n.x = Math.max(0, Math.min(width, n.x));
        n.y = Math.max(0, Math.min(height, n.y));
        const dx = pointer ? pointer.px - n.x : 0;
        const dy = pointer ? pointer.py - n.y : 0;
        n.heat = pointer ? Math.max(0, 1 - Math.hypot(dx, dy) / (radius * 1.45)) : 0;
        const ease = 1 - Math.exp(-dt * 11);
        n.px = (n.px ?? n.x) + (n.x + dx * n.heat * 0.65 - (n.px ?? n.x)) * ease;
        n.py = (n.py ?? n.y) + (n.y + dy * n.heat * 0.65 - (n.py ?? n.y)) * ease;
      }
      nodes.forEach((a, i) => {
        for (let j = 0; j < i; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.px - b.px, a.py - b.py);
          if (d < radius) link(a, b, (1 - d / radius) * (0.38 + a.heat * 0.3), false);
        }
        if (a.heat) link(a, pointer, a.heat * 0.95, true);
      });
      for (const n of nodes) {
        ctx.fillStyle = n.light ? '#daf7ff' : '#48daef';
        ctx.globalAlpha = 0.64 + n.heat * 0.36;
        ctx.shadowColor = '#00dfff';
        ctx.shadowBlur = n.heat * 12;
        ctx.beginPath();
        ctx.arc(n.px, n.py, n.size + n.heat * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }

    function tick(now) {
      if (now - last >= 30) {
        draw(Math.min(0.06, (now - last) / 1000));
        last = now;
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      pointer = null;
      if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
      else draw(0);
    }
    banner.addEventListener('pointermove', e => {
      if (reduced.matches) return;
      const box = banner.getBoundingClientRect();
      pointer = {px: e.clientX - box.left, py: e.clientY - box.top};
    });
    for (const name of ['pointerleave', 'pointercancel', 'pointerup']) {
      banner.addEventListener(name, () => { pointer = null; });
    }
    resize();
    new ResizeObserver(resize).observe(banner);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(banner);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
  }
})();
