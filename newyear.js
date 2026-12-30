// New Year look: countdown in the hero, garland under the menu, baubles and slow snow over the first screen.
// Runs only while index.html has put the class "newyear" on <html> (1 December to 14 January).
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('newyear')) return;
  const hero = document.getElementById('hero');
  const header = document.getElementById('navbar');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* Countdown in place of the "Riga, Latvia" line (the city stays in the text below) */
  const ruDays = n => (n % 10 === 1 && n % 100 !== 11 ? 'день' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'дня' : 'дней');
  const words = {
    ru: [n => `До Нового года ${n} ${ruDays(n)}`, 'Сегодня встречаем Новый год!', 'С Новым годом!'],
    lv: [n => `Līdz Jaunajam gadam ${n} ${n % 10 === 1 && n % 100 !== 11 ? 'diena' : 'dienas'}`, 'Šovakar sagaidām Jauno gadu!', 'Laimīgu Jauno gadu!'],
    en: [n => `${n} ${n === 1 ? 'day' : 'days'} until New Year`, 'New Year’s Eve is tonight!', 'Happy New Year!']
  };
  const badge = document.getElementById('heroBadge');
  const label = badge.querySelector('span');
  label.removeAttribute('data-i18n');
  badge.querySelector('svg').innerHTML = '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5M3.9 10.6l3.6-.9-1.1-3.6M20.1 13.4l-3.6.9 1.1 3.6M3.9 13.4l3.6.9-1.1 3.6M20.1 10.6l-3.6-.9 1.1-3.6"/>';
  const greet = () => {
    const [left, eve, after] = words[root.lang] || words.en;
    const now = new Date();
    const days = 32 - now.getDate();
    label.textContent = now.getMonth() !== 11 ? after : days === 1 ? eve : left(days);
  };
  greet();
  new MutationObserver(greet).observe(root, { attributeFilter: ['lang'] });

  /* Garland: dim bulbs once, three bright layers on top that only fade */
  const box = document.createElement('div');
  box.className = 'ny-garland';
  box.setAttribute('aria-hidden', 'true');
  header.append(box);
  const colors = ['gold', 'ivory', 'berry', 'gold', 'mauve'];
  const drawGarland = () => {
    const w = root.clientWidth, span = w < 700 ? 46 : 64;
    let wire = 'M0 2';
    const lit = ['', '', ''];
    for (let i = 0; i * span < w; i++) {
      const x = i * span, cx = x + span / 2;
      wire += ` Q${cx} 14 ${x + span} 2`;
      lit[i % 3] += `<rect x="${cx - 2}" y="7" width="4" height="3.4" rx=".8" class="ny-cap"/><path d="M${cx} 10c-3.3 0-4.6 3-4.6 5.2 0 2.7 2.1 4.6 4.6 4.6s4.6-1.9 4.6-4.6c0-2.2-1.3-5.2-4.6-5.2Z" class="ny-${colors[i % 5]}"/>`;
    }
    const layer = (cls, inner, delay = 0) => `<svg class="${cls}" style="animation-delay:${delay}s" width="${w}" height="26" viewBox="0 0 ${w} 26">${inner}</svg>`;
    box.innerHTML = layer('', `<path d="${wire}" class="ny-wire"/>`) + layer('ny-dim', lit.join('')) + lit.map((g, i) => layer('ny-lit', g, i * -.9)).join('');
  };
  drawGarland();
  let resizeTimer, lastWidth = root.clientWidth;
  addEventListener('resize', () => {
    if (root.clientWidth === lastWidth) return;
    lastWidth = root.clientWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawGarland, 150);
  });

  /* Baubles */
  const bauble = (x, len, size, main, band, delay) => `<span class="ny-bauble" style="--x:${x}px;--len:${len}px;--size:${size}px;animation-delay:-${delay}s"><i class="ny-thread"></i><svg viewBox="0 0 40 46"><rect x="15" width="10" height="7" rx="1.5" fill="#CDBDA4"/><circle cx="20" cy="26" r="19" fill="${main}"/><path d="M3.5 22c5 3 28 3 33 0M4.6 31c5 3 26 3 30.8 0" fill="none" stroke="${band}" stroke-width="1.4" opacity=".85"/><ellipse cx="13" cy="18" rx="4" ry="6" transform="rotate(30 13 18)" fill="#fff" opacity=".45"/></svg></span>`;
  const baubles = document.createElement('div');
  baubles.className = 'ny-baubles';
  baubles.setAttribute('aria-hidden', 'true');
  baubles.innerHTML = bauble(0, 150, 44, '#D8BC86', '#FAEED2', 0) + bauble(58, 196, 34, '#A6788C', '#F2DFC4', 1.6) + bauble(106, 134, 28, '#C77A84', '#F7DCC6', .8);
  hero.append(baubles);

  /* Snow: about 25 frames a second, stops off screen, in a hidden tab and with reduced motion */
  const canvas = document.createElement('canvas');
  canvas.className = 'ny-snow';
  canvas.setAttribute('aria-hidden', 'true');
  hero.append(canvas);
  const ctx = canvas.getContext('2d');
  const rand = (a, b) => a + Math.random() * (b - a);
  let w = 0, h = 0, flakes = [], timer = 0, visible = true, last = 0;
  const make = y => {
    const r = rand(1, 3);
    return { x: rand(0, w), y: y ?? rand(0, h), r, speed: rand(9, 16) * r, sway: rand(6, 18), phase: rand(0, 6.28), alpha: rand(.45, .9) };
  };
  const paint = () => {
    ctx.clearRect(0, 0, w, h);
    const phone = w <= 600;
    for (const f of flakes) {
      // Fainter where the text is, so flakes do not look like dots between letters
      const behindText = phone ? f.y > h * .35 : f.x < w * .56;
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${f.alpha * (behindText ? .4 : 1)})`;
      ctx.arc(f.x, f.y, f.r, 0, 6.283);
      ctx.fill();
    }
  };
  const size = () => {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const oldW = w, oldH = h;
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (oldW) flakes.forEach(f => { f.x *= w / oldW; f.y *= h / oldH; });
    const count = Math.min(100, Math.round(w * h / 9000));
    while (flakes.length < count) flakes.push(make());
    flakes.length = count;
    paint();
  };
  const step = () => {
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000);
    last = now;
    for (const f of flakes) {
      f.phase += dt * .8;
      f.y += f.speed * dt;
      f.x += Math.sin(f.phase) * f.sway * dt;
      if (f.y - f.r > h) Object.assign(f, make(-6));
    }
    paint();
  };
  const sync = () => {
    clearInterval(timer);
    timer = 0;
    if (visible && !document.hidden && !calm.matches) { last = performance.now(); timer = setInterval(() => requestAnimationFrame(step), 40); }
  };
  new ResizeObserver(size).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  calm.addEventListener('change', sync);

  /* Fireworks: a few seconds when the page opens, then the canvas is removed. None with reduced motion. */
  const fireworks = () => {
    if (calm.matches || scrollY > innerHeight * .5) return;
    const sky = document.createElement('canvas');
    sky.className = 'ny-fireworks';
    sky.setAttribute('aria-hidden', 'true');
    hero.append(sky);
    const g = sky.getContext('2d');
    const W = hero.clientWidth, H = Math.min(hero.clientHeight, innerHeight), phone = W <= 600;
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    sky.style.height = H + 'px';
    sky.width = W * dpr; sky.height = H * dpr;
    g.scale(dpr, dpr);
    g.lineCap = 'round';
    g.globalCompositeOperation = 'lighter';
    const palette = ['255,214,130', '255,240,214', '240,130,150', '222,170,200'];
    // when it starts (s), where it opens (share of width and height), size
    const shots = phone
      ? [[0, .28, .24, .8], [.7, .74, .3, 1], [1.5, .45, .2, .9], [2.3, .2, .27, .8], [2.7, .8, .22, 1]]
      : [[0, .66, .32, 1], [.6, .4, .24, .85], [1.2, .86, .26, 1.1], [1.9, .55, .4, .9], [2.5, .2, .28, .85], [2.9, .74, .22, 1.2], [3.2, .92, .42, .9]];
    const count = phone ? 60 : 110, rise = .75, unit = phone ? 105 : Math.min(230, W * .15);
    const rockets = shots.map(([at, x, y, k], n) => ({
      // Dimmer behind the studio name, so it stays readable
      dim: !phone && x < .5 ? .38 : 1,
      at, x: x * W, y: y * H, from: x * W + rand(-40, 40),
      sparks: Array.from({ length: count }, (_, i) => {
        const angle = i / count * 6.283 + rand(-.06, .06), inner = i % 3 === 0;
        return { angle, reach: unit * k * (inner ? rand(.35, .6) : rand(.85, 1.05)), life: rand(1.3, 1.9), color: palette[(n + (inner ? 1 : 0)) % 4] };
      })
    }));
    const end = Math.max(...shots.map(s => s[0])) + rise + 2;
    let time = 0, before = performance.now();
    const place = (r, s, t) => {
      const out = 1 - Math.exp(-3.2 * Math.max(0, t));
      return [r.x + Math.cos(s.angle) * s.reach * out, r.y + Math.sin(s.angle) * s.reach * out + 34 * t * t];
    };
    const frame = now => {
      time += Math.min(.05, (now - before) / 1000);
      before = now;
      g.clearRect(0, 0, W, H);
      for (const r of rockets) {
        const t = time - r.at;
        if (t < 0) continue;
        if (t < rise) {
          const at = p => { const e = 1 - (1 - p) ** 2; return [r.from + (r.x - r.from) * e, H + (r.y - H) * e]; };
          const p = t / rise, [x, y] = at(p), [x0, y0] = at(Math.max(0, p - .09));
          g.strokeStyle = `rgba(255,226,170,${.8 * (1 - p * .5)})`;
          g.lineWidth = 2;
          g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
          continue;
        }
        const b = t - rise;
        if (b < .35) {
          const glow = g.createRadialGradient(r.x, r.y, 0, r.x, r.y, unit * .7);
          glow.addColorStop(0, `rgba(255,236,200,${.5 * r.dim * (1 - b / .35)})`);
          glow.addColorStop(1, 'rgba(255,236,200,0)');
          g.fillStyle = glow;
          g.fillRect(r.x - unit, r.y - unit, unit * 2, unit * 2);
        }
        for (const s of r.sparks) {
          const left = 1 - b / s.life;
          if (left <= 0) continue;
          const [x, y] = place(r, s, b), [x0, y0] = place(r, s, b - .18);
          g.strokeStyle = `rgba(${s.color},${r.dim * Math.min(1, left * 1.4)})`;
          g.lineWidth = 1 + left * 1.3;
          g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
        }
      }
      if (time < end) requestAnimationFrame(frame); else sky.remove();
    };
    requestAnimationFrame(frame);
  };
  if (document.readyState === 'complete') setTimeout(fireworks, 400);
  else addEventListener('load', () => setTimeout(fireworks, 400));
})();
