{
const C = window.CONTENT, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lerp = (a, b, t) => a + (b - a) * t;
const PLAY = '<svg width="18" height="18" viewBox="0 0 16 16"><path d="M5 3v10l8-5z" fill="#fff"/></svg>';
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---------- hero ---------- */
$('#name').innerHTML = [...C.profile.firstName].map((c, i) => `<span style="--i:${i}">${esc(c)}</span>`).join('');
$('#sur').textContent = C.profile.lastName;
if (!C.profile.avatar) $('#avatar').classList.add('bare');
$('#avatar').innerHTML = C.profile.avatar
  ? `<img src="${esc(C.profile.avatar)}" alt="${esc(C.profile.fullName)}">`
  : '<div class="cm" id="cm" aria-label="CS"></div><span class="tcode" id="tcode">00:00:00:00</span>';
if (!C.profile.avatar) clipMono();

/* CS monogram: the letters are traced into rows of timeline clips. Each loop:
   the clips are on the timeline (with small trims and slips), then a playhead
   sweeps across and "renders" them: behind the playhead the clips collapse and the
   crisp, solid CS logo appears. It holds with a light sheen, then breaks back into clips. */
function clipMono() {
  const box = $('#cm'), R = 14, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const FONT = F => `800 ${F}px Unbounded, "Arial Black", sans-serif`;
  const build = () => {
    const cv = document.createElement('canvas'), x = cv.getContext('2d'), F = 260;
    x.font = FONT(F);
    const m = x.measureText('CS'), asc = m.actualBoundingBoxAscent, des = m.actualBoundingBoxDescent;
    const l = m.actualBoundingBoxLeft, W = Math.ceil(m.actualBoundingBoxRight + l), H = Math.ceil(asc + des);
    cv.width = W; cv.height = H; x.font = FONT(F); x.fillText('CS', l, asc);
    const d = x.getImageData(0, 0, W, H).data, clips = [];
    for (let r = 0; r < R; r++) {
      const y = Math.min(H - 1, Math.round((r + .5) / R * H)); let runs = [], st = -1;
      for (let i = 0; i <= W; i++) { const on = i < W && d[(y * W + i) * 4 + 3] > 120; if (on && st < 0) st = i; if (!on && st >= 0) { if (runs.length && st - runs[runs.length - 1][1] < 5) runs[runs.length - 1][1] = i; else runs.push([st, i]); st = -1 } }
      runs.forEach(([a, b]) => {
        const n = (b - a) > W * .4 ? 2 : 1, pts = [a];
        if (n === 2) pts.push(a + (b - a) * (.38 + rnd() * .24));
        pts.push(b); for (let k = 0; k < n; k++) clips.push({ r, a: pts[k] / W, b: pts[k + 1] / W });
      });
    }
    /* the rendered logo: crisp text with the site gradient, drawn at 2x for sharpness */
    const g = document.createElement('canvas'); g.className = 'cmr'; g.width = W * 2; g.height = H * 2;
    const gx = g.getContext('2d'); gx.scale(2, 2); gx.font = FONT(F);
    const gr = gx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, '#E2D4FF'); gr.addColorStop(1, '#a78bfa');
    gx.fillStyle = gr; gx.shadowColor = 'rgba(183,148,255,.55)'; gx.shadowBlur = 18; gx.fillText('CS', l, asc);
    box.style.aspectRatio = `${W} / ${H}`; box.style.setProperty('--rows', R);
    const pal = ['#6d28d9', '#7c3aed', '#8b5cf6', '#a78bfa'];
    box.innerHTML = clips.map(c => {
      const col = rnd() < .1 ? '#c026d3' : pal[Math.floor(rnd() * pal.length)], kf = rnd() < .07;
      return `<span class="cl" style="left:calc(${(c.a * 100).toFixed(2)}% + .75px);width:calc(${((c.b - c.a) * 100).toFixed(2)}% - 1.5px);top:${(c.r / R * 100 + 100 / R * .09).toFixed(2)}%;height:${(100 / R * .82).toFixed(2)}%;--c:${col};--dl:${(c.a * .55).toFixed(2)}s">${kf ? '<i class="kf"></i>' : ''}</span>`
    }).join('') + '<span class="shw"><span class="sheen"></span></span><span class="ph" id="ph"></span>';
    box.prepend(g);
    const mk = `url(${g.toDataURL()})`, shw = box.querySelector('.shw');
    shw.style.webkitMaskImage = mk; shw.style.maskImage = mk;
    const ph = $('#ph'), tcode = $('#tcode'), sheen = box.querySelector('.sheen');
    const meta = [...box.querySelectorAll('.cl')].map((el, i) => ({ el, a: clips[i].a, b: clips[i].b }));
    if (rm) { box.classList.add('done'); g.style.clipPath = 'none'; meta.forEach(m => m.el.classList.add('gone')); return }
    meta.forEach(m => m.el.animate([{ transform: `translateX(${(rnd() < .5 ? -1 : 1) * (50 + rnd() * 80)}px) scaleX(.3)`, opacity: 0, filter: 'blur(5px)' }, { transform: 'none', opacity: 1, filter: 'none' }],
      { duration: 950, delay: 450 + m.a * 850 + rnd() * 150, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    /* loop: sweep 2400 → hold 2800 → break apart → clips 2600 */
    const SW = 2400, HOLD = 2800, BACK = 2600, P = SW + HOLD + BACK, T0 = performance.now() + 2300;
    const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    const p2 = n => String(n).padStart(2, '0');
    let vis = true, phase = '', cyc = -1;
    new IntersectionObserver(e => vis = e[0].isIntersecting).observe(box);
    g.style.clipPath = 'inset(0 100% 0 0)';
    (function tick(n) {
      requestAnimationFrame(tick); if (!vis) return;
      const t = n - T0; if (t < 0) return;
      const f = Math.floor(t / 41.7); tcode.textContent = `00:${p2(Math.floor(f / 1440) % 60)}:${p2(Math.floor(f / 24) % 60)}:${p2(f % 24)}`;
      const k = Math.floor(t / P), c = t % P;
      if (c < SW) {
        if (phase !== 'sw' || k !== cyc) { phase = 'sw'; cyc = k; box.classList.remove('back'); box.classList.add('sweep'); g.style.opacity = 1 }
        const u = ease(c / SW); ph.style.left = (u * 100) + '%'; ph.style.opacity = 1;
        g.style.clipPath = `inset(-20% ${(100 - u * 100).toFixed(2)}% -20% -5%)`;
        meta.forEach(m => { const gone = u >= m.a, hot = u >= m.a - .06 && u < m.a; if (gone !== m.g) { m.g = gone; m.el.classList.toggle('gone', gone) } if (hot !== m.h) { m.h = hot; m.el.classList.toggle('hot', hot) } });
      } else if (c < SW + HOLD) {
        if (phase !== 'hold') { phase = 'hold'; ph.style.opacity = 0; g.style.clipPath = 'none'; box.classList.add('done');
          sheen.animate([{ transform: 'translateX(-120%) skewX(-20deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'translateX(260%) skewX(-20deg)', opacity: 0 }], { duration: 1400, delay: 300, easing: 'cubic-bezier(.4,0,.2,1)' });
          g.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035)', offset: .4 }, { transform: 'scale(1)' }], { duration: 900, easing: 'cubic-bezier(.3,1.6,.5,1)' }) }
      } else if (phase !== 'back') {
        phase = 'back'; box.classList.remove('sweep', 'done'); box.classList.add('back'); g.style.opacity = 0;
        meta.forEach(m => { m.g = false; m.h = false; m.el.classList.remove('gone', 'hot');
          m.el.animate([{ transform: `translateX(${(rnd() - .5) * 30}px) scaleX(.7)` }, { transform: 'none' }], { duration: 900, delay: m.a * 550, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }) });
      }
    })(performance.now());
    /* trims and slips while it's sitting as clips */
    setInterval(() => {
      if (!vis || phase !== 'back') return; const m = meta[Math.floor(rnd() * meta.length)], q = rnd();
      m.el.animate(q < .5 ? [{ transform: 'none' }, { transform: 'scaleX(.78)', offset: .45 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: `translateX(${q < .75 ? 5 : -5}px)`, offset: .45 }, { transform: 'none' }], { duration: 850, easing: 'cubic-bezier(.65,0,.35,1)' });
    }, 650);
  };
  (document.fonts ? Promise.race([document.fonts.load('800 40px Unbounded').catch(() => {}), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(build);
}

/* ---------- about ---------- */
$('#stmt').innerHTML = C.about.statement.split(' ').map((w, i) => `<span class="rv" style="--d:${(i * .08).toFixed(2)}">${esc(w)}</span>`).join(' ');
$('#paras').innerHTML = C.about.paragraphs.map((p, i) => `<p class="para rv" style="--d:${(.45 + i * .15).toFixed(2)}">${esc(p)}</p>`).join('');
const b1 = C.brands.map(b => `<span class="bn">${esc(b)}</span><span class="bn" aria-hidden="true">·</span>`).join('');
$('#brands').innerHTML = b1 + b1;

/* ---------- tools ---------- */
const AB = { 'Premiere Pro': 'Pr', 'After Effects': 'Ae', 'DaVinci Resolve': 'Dv', 'Photoshop': 'Ps', 'Blender': 'Bl', 'ChatGPT': 'Gp', 'Claude': 'Cl', 'Higgsfield': 'Hf' };
/* official logos: local marks first, then the selfh.st / LobeHub icon CDNs; the letter badge shows if none load */
const SH = 'https://cdn.jsdelivr.net/gh/selfhst/icons/svg/', LH = 'https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@latest/icons/';
const DI = 'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/';
const ICO = {
  'Premiere Pro': ['icons/adobe-premiere-pro.svg'], 'After Effects': ['icons/adobe-after-effects.svg'], 'Photoshop': ['icons/adobe-photoshop.svg'],
  'DaVinci Resolve': [SH + 'davinci-resolve.svg', 'icons/davinci-resolve.svg'], 'Blender': [SH + 'blender.svg', 'icons/blender.svg'],
  'ChatGPT': ['icons/chatgpt.svg'], 'Claude': [SH + 'claude.svg', 'icons/claude.svg'], 'Higgsfield': ['icons/higgsfield.svg']
};
const MONO = {};
window.icoNext = img => { const l = JSON.parse(img.dataset.alt || '[]'); if (l.length) { img.dataset.alt = JSON.stringify(l.slice(1)); img.src = l[0] } else img.parentElement.classList.add('nf') };
const ico = n => { const l = ICO[n] || []; return l.length ? `<img src="${l[0]}" data-alt='${JSON.stringify(l.slice(1))}' alt="" loading="lazy" onload="this.parentElement.classList.add('ok')" onerror="icoNext(this)">` : '' };
const t1 = C.tools.map(([n, u]) => `<div class="tp lg"><i class="${ICO[n] ? '' : 'nf'}${MONO[n] ? ' mono' : ''}">${ico(n)}<em>${esc(AB[n] || n.slice(0, 2))}</em></i><b>${esc(n)}</b><span>${esc(u)}</span></div>`).join('');
$('#tools').innerHTML = t1 + t1;

/* ---------- work ---------- */
const P = C.projects, F = [...new Set(P.map(p => p.filter))];
const flt = $('#flt'), fbub = $('#fbub'), grid = $('#grid'), story = $('#story');
flt.insertAdjacentHTML('beforeend', F.map(f => `<button data-f="${esc(f)}">${esc(f)}</button>`).join(''));
let curF = null, swT = 0, lastCard = -1;
function setStory(h) { story.classList.add('x'); clearTimeout(swT); swT = setTimeout(() => { story.innerHTML = h; story.classList.remove('x') }, 220) }
function cover(p) { return p.cover ? `covers/${p.cover}.jpg` : `https://i.ytimg.com/vi/${p.videos[0].yt}/hqdefault.jpg` }
function cardHTML(p, i) {
  const n = p.videos.length, real = p.videos.some(v => v.data);
  const badge = p.mode === 'lead' ? 'Lead' : p.mode === 'render' ? '3D' : real && C.showTimeline ? 'Real cuts' : '';
  return `<button class="card lg pre" data-i="${i}" aria-label="Open ${esc(p.title)}"><div class="th"><i class="phx">${esc(p.title)}</i><span class="bgi" style="background-image:url('${esc(cover(p))}')"></span><span class="tag">${esc(p.tag)}</span>${badge ? `<span class="rb">${badge}</span>` : ''}${n > 1 ? `<span class="cnt">${n} videos</span>` : ''}<span class="pb lg">${PLAY}</span></div><div class="meta"><b>${esc(p.title)}</b><span>${esc(p.role)}</span></div></button>`;
}
function renderGrid(f) {
  grid.innerHTML = P.map((p, i) => p.filter === f ? cardHTML(p, i) : '').join('');
  [...grid.children].forEach((c, k) => setTimeout(() => c.classList.remove('pre'), 60 + k * 110));
}
function pick(b, instant) {
  const f = b.dataset.f;
  flt.querySelectorAll('button').forEach(x => x.style.color = x === b ? '#fff' : '');
  const L = b.offsetLeft, W = b.offsetWidth, cl = parseFloat(fbub.style.left) || L, cw = parseFloat(fbub.style.width) || W;
  fbub.style.top = b.offsetTop + 'px'; fbub.style.height = b.offsetHeight + 'px';
  if (instant || !curF) { fbub.style.left = L + 'px'; fbub.style.width = W + 'px' }
  else { const l = Math.min(cl, L), r = Math.max(cl + cw, L + W); fbub.style.left = l + 'px'; fbub.style.width = (r - l) + 'px'; setTimeout(() => { fbub.style.left = L + 'px'; fbub.style.width = W + 'px' }, 300) }
  if (f === curF && !instant) return;
  curF = f;
  const old = [...grid.children];
  old.forEach((c, k) => setTimeout(() => c.classList.add('out'), k * 40));
  setTimeout(() => renderGrid(f), old.length ? 320 : 0);
  setStory('<b>Hover over a project</b>Its story appears here.');
}
flt.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b) });
grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c && window.openProject) window.openProject(+c.dataset.i, c) });
grid.addEventListener('pointermove', e => {
  const c = e.target.closest('.card'); if (!c || c.classList.contains('pre')) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if (fine) { c.style.transform = `rotateY(${(x - .5) * 8}deg) rotateX(${(.5 - y) * 8}deg) translateY(-4px)`; c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%') }
  const n = +c.dataset.i; if (n !== lastCard) { lastCard = n; const p = P[n]; setStory(`<b>${esc(p.title)}</b>${esc(p.story || p.role + (C.showTimeline ? '. Click to watch it with its timeline.' : '. Click to watch.'))}`) }
});
grid.addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) c.style.transform = '' });
grid.addEventListener('pointerleave', () => lastCard = -1);
requestAnimationFrame(() => pick(flt.querySelector('button'), true));
addEventListener('resize', () => { const b = [...flt.querySelectorAll('button')].find(x => x.dataset.f === curF); if (b) { fbub.style.left = b.offsetLeft + 'px'; fbub.style.width = b.offsetWidth + 'px' } });

/* ---------- experience ---------- */
const vt = $('#vt'), vfill = $('#vfill'), spot = $('#spot');
vt.insertAdjacentHTML('beforeend', C.experience.map((r, i) => {
  const card = `<button class="ecard lg"><b>${esc(r.company)}${r.now ? '<span class="now">Now</span>' : ''}</b><span class="ro">${esc(r.role)}</span>${r.levelUp ? '<br><span class="lvl">Level up</span>' : ''}<div class="bd"><div><ul>${r.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div></div></button>`;
  const yr = `<div class="yr" style="text-align:${i % 2 ? 'left' : 'right'}">${esc(r.dates)}</div>`;
  return `<div class="it rv" style="--d:${(.3 + i * .2).toFixed(2)}">${i % 2 ? card : yr}<span class="orb" tabindex="0" aria-label="${esc(r.company)}, ${esc(r.role)}"></span>${i % 2 ? yr : card}</div>`;
}).join(''));
const its = $$('#vt .it'); let act = -1;
function setAct(i) {
  act = i; its.forEach((el, k) => el.classList.toggle('act', k === i));
  if (i < 0) { vfill.style.height = '0'; FH = 0; spot.classList.remove('on'); return }
  spot.classList.add('on');
}
let FH = 0, ST = null;
const vtrk = $('.vtrk');
const orbC = i => { const o = its[i].querySelector('.orb'); return o.offsetTop + o.offsetHeight / 2 };
function followLine(dt) {
  const c0 = orbC(0), cN = orbC(its.length - 1);
  vtrk.style.top = c0 + 'px'; vtrk.style.height = Math.max(0, cN - c0) + 'px'; vfill.style.top = c0 + 'px';
  if (act < 0) { FH = 0; vfill.style.height = '0'; return }
  const el = its[act];
  const target = orbC(act) - c0, st = vt.offsetTop + el.offsetTop - 70;
  FH = reduceM ? target : FH + (target - FH) * Math.min(1, .1 * dt);
  ST = ST === null || reduceM ? st : ST + (st - ST) * Math.min(1, .08 * dt);
  vfill.style.height = Math.max(0, FH) + 'px'; spot.style.top = ST + 'px';
}
const reduceM = matchMedia('(prefers-reduced-motion: reduce)').matches;
its.forEach((el, i) => {
  const go = () => { if (act !== i) setAct(i) };
  el.querySelector('.orb').addEventListener('mouseenter', go); el.querySelector('.ecard').addEventListener('mouseenter', go);
  el.addEventListener('click', e => { if (e.target.closest('.orb,.ecard')) go() });
  el.querySelector('.orb').addEventListener('focus', go);
});
addEventListener('resize', () => { if (act >= 0) { const a = act; act = -1; setAct(a) } });

/* ---------- contact ---------- */
const K = C.contact;
$('#cfn').textContent = C.profile.firstName; $('#cln').textContent = C.profile.lastName;
$('#ctitle').textContent = C.profile.title.split(' & ')[0] + ' · ' + C.profile.city;
$('#ml').innerHTML = `
 <li class="stg"><button data-copy="1">Email <em>${esc(K.email)}</em></button></li>
 <li class="stg"><a href="https://wa.me/${esc(K.whatsapp)}" target="_blank" rel="noopener">WhatsApp <em>${esc(K.phoneDisplay)}</em></a></li>
 <li class="stg"><a href="${esc(K.youtube)}" target="_blank" rel="noopener">YouTube <em>${esc(K.youtubeHandle)}</em></a></li>
 <li class="stg"><a href="${esc(K.cv)}" target="_blank" rel="noopener">CV <em>Download PDF</em></a></li>`;
$('#foot').textContent = `© ${new Date().getFullYear()} ${C.profile.fullName} · Edited with care in ${C.profile.city}`;
const bc = $('#bc'), toast = $('#toast');
function flash(msg) { toast.textContent = msg; toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 1900) }
bc.addEventListener('click', async e => {
  const cp = e.target.closest('[data-copy]');
  if (cp) { e.stopPropagation(); try { await navigator.clipboard.writeText(K.email); flash('Email copied ✓') } catch (_) { location.href = 'mailto:' + K.email } return }
  if (e.target.closest('a')) return;
  ripple(e); flip(e.clientX < bc.getBoundingClientRect().left + bc.offsetWidth / 2 ? -1 : 1);
});
bc.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === bc) { e.preventDefault(); flip(1) } });

/* flip: the card lifts toward you, turns in the direction you tapped, overshoots a touch and settles;
   a light sweep crosses the glass, the floor shadow shrinks while it is in the air, and the new side's text staggers in */
let rot = 0, busy = false;
const bsh = $('#bsh'), FR = $('#bc .fr'), BK = $('#bc .bk');
const faceItems = f => [...f.querySelectorAll('.stg')];
function flip(dir) {
  if (busy) return; busy = true;
  const a = rot, b = rot + 180 * dir, back = Math.round(b / 180) % 2 !== 0;
  rot = b; bc.classList.toggle('fl', back);
  const show = back ? BK : FR, hide = back ? FR : BK;
  setTimeout(() => faceItems(hide).forEach(x => x.classList.remove('in')), reduceF ? 0 : 480);
  faceItems(show).forEach((x, i) => { x.style.setProperty('--sd', (.6 + i * .08) + 's'); x.classList.remove('in') });
  if (reduceF) { bc.style.transform = `rotateY(${b}deg)`; faceItems(show).forEach(x => x.classList.add('in')); busy = false; return }
  const D = 1350;
  /* wind-up away from the turn, lift and spin with a slight roll, overshoot, settle */
  const an = bc.animate([
    { transform: `translateZ(0) rotateY(${a}deg) rotateX(0deg) rotateZ(0deg) scale(1)`, easing: 'cubic-bezier(.3,0,.6,1)' },
    { transform: `translateZ(-18px) rotateY(${a - 12 * dir}deg) rotateX(-3deg) rotateZ(${-1 * dir}deg) scale(.97)`, offset: .14, easing: 'cubic-bezier(.5,0,.3,1)' },
    { transform: `translateZ(140px) rotateY(${a + 100 * dir}deg) rotateX(9deg) rotateZ(${2.5 * dir}deg) scale(1.06)`, offset: .5, easing: 'cubic-bezier(.15,.7,.3,1)' },
    { transform: `translateZ(12px) rotateY(${b + 8 * dir}deg) rotateX(-2deg) rotateZ(0deg) scale(1.01)`, offset: .8, easing: 'cubic-bezier(.4,0,.3,1)' },
    { transform: `translateZ(0) rotateY(${b - 2 * dir}deg) rotateX(.5deg) scale(1)`, offset: .92 },
    { transform: `translateZ(0) rotateY(${b}deg) rotateX(0deg) rotateZ(0deg) scale(1)` }
  ], { duration: D, fill: 'forwards' });
  bsh.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.05)', opacity: 1, offset: .14 }, { transform: 'scale(.55,.45)', opacity: .3, offset: .5 }, { transform: 'scale(1.06)', opacity: 1, offset: .82 }, { transform: 'scale(1)', opacity: 1 }], { duration: D, easing: 'ease-in-out' });
  $('#halo').animate([{ opacity: 0, transform: 'translate(-50%,-50%) translateZ(-60px) scale(.8)' }, { opacity: 1, offset: .5, transform: 'translate(-50%,-50%) translateZ(-60px) scale(1.15)' }, { opacity: 0, transform: 'translate(-50%,-50%) translateZ(-60px) scale(1)' }], { duration: D, easing: 'ease-in-out' });
  [FR, BK].forEach(f => f.querySelector('.gl').animate([{ transform: 'skewX(-18deg) translateX(0)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'skewX(-18deg) translateX(420%)', opacity: 0 }], { duration: 1000, delay: 250, easing: 'cubic-bezier(.3,0,.2,1)' }));
  requestAnimationFrame(() => faceItems(show).forEach(x => x.classList.add('in')));
  an.finished.then(() => { bc.style.transform = `rotateY(${b}deg)`; an.cancel(); busy = false });
}
function ripple(e) {
  if (reduceF) return; const f = (Math.round(rot / 180) % 2 !== 0) ? BK : FR, r = f.getBoundingClientRect(), d = document.createElement('span');
  d.className = 'rip'; const back = f === BK; d.style.left = ((back ? r.right - e.clientX : e.clientX - r.left)) + 'px'; d.style.top = (e.clientY - r.top) + 'px'; f.appendChild(d);
  d.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(9)', opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => d.remove());
}
const reduceF = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* invite a tap: a small peek of the card's edge the first time it scrolls into view */
new IntersectionObserver((en, ob) => { if (en[0].isIntersecting && !reduceF) { ob.disconnect(); setTimeout(() => { if (!busy && rot === 0) bc.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(-16deg)', offset: .4 }, { transform: 'rotateY(5deg)', offset: .75 }, { transform: 'rotateY(0)' }], { duration: 1300, easing: 'cubic-bezier(.4,0,.2,1)' }) }, 1100) } }, { threshold: .6 }).observe(bc);

/* ---------- nav ---------- */
const nav = $('#nav'), nbub = $('#nbub'), secs = ['about', 'work', 'experience', 'contact'];
nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) document.getElementById(b.dataset.go).scrollIntoView({ behavior: 'smooth' }) });
function bubTo(id) {
  const b = nav.querySelector(`[data-go="${id}"]`);
  if (!b) { nbub.style.opacity = 0; return }
  nbub.style.opacity = 1; nbub.style.left = b.offsetLeft + 'px'; nbub.style.width = b.offsetWidth + 'px';
}
function spy() {
  nav.classList.toggle('small', scrollY > 60);
  let cur = null; const mid = innerHeight * .4;
  secs.forEach(id => { const r = document.getElementById(id).getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = id });
  bubTo(cur);
}
addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy);

/* ---------- reveals ---------- */
const io = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  const t = en.target; t.classList.add('in'); io.unobserve(t);
  if (t.classList.contains('yrs')) countYears();
  if (t === vt) setTimeout(() => { if (act < 0) setAct(0) }, 1300);
}), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
$$('.rv').forEach(el => io.observe(el)); io.observe(vt);
function countYears() {
  const y = $('#yrn'), pl = $('#yrp'), N = C.about.years, t0 = performance.now() + 250, D = 1400;
  (function step(n) { const k = Math.max(0, Math.min(1, (n - t0) / D)), e = 1 - Math.pow(2, -10 * k); y.textContent = Math.round(e * N); if (k < 1) requestAnimationFrame(step); else pl.classList.add('on') })(performance.now());
}
addEventListener('load', () => document.body.classList.add('loaded'));
setTimeout(() => document.body.classList.add('loaded'), 300);

/* ---------- fluid loop: parallax glow, cursor light, marquees, card tilt ---------- */
const bg = $('#bgfx'), cg = $('#cglow'), tilt = $('#tilt'), scn = $('#scn');
const M = { tx: 0, ty: 0, x: 0, y: 0, gx: innerWidth / 2, gy: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2 };
const TL = { x: 0, y: 0, tx: 0, ty: 0 };
if (fine) {
  addEventListener('pointermove', e => { M.tx = e.clientX / innerWidth - .5; M.ty = e.clientY / innerHeight - .5; M.gx = e.clientX; M.gy = e.clientY; document.body.classList.add('hov') });
  document.addEventListener('pointerleave', () => document.body.classList.remove('hov'));
  scn.addEventListener('pointermove', e => { const r = scn.getBoundingClientRect(); TL.tx = (e.clientX - r.left) / r.width - .5; TL.ty = (e.clientY - r.top) / r.height - .5 });
  scn.addEventListener('pointerleave', () => { TL.tx = 0; TL.ty = 0 });
}
const MQ = $$('.mtr').map(el => { const o = { el, x: 0, v: .45, tv: .45 }; el.parentElement.addEventListener('pointerenter', () => o.tv = 0); el.parentElement.addEventListener('pointerleave', () => o.tv = .45); return o });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = performance.now();
function loop(n) {
  const dt = Math.min(3, (n - last) / 16.67); last = n;
  if (!reduce) {
    M.x = lerp(M.x, M.tx, .05 * dt); M.y = lerp(M.y, M.ty, .05 * dt);
    bg.style.transform = `translate3d(${M.x * -40}px,${M.y * -30 - scrollY * .04}px,0)`;
    M.cx = lerp(M.cx, M.gx, .12 * dt); M.cy = lerp(M.cy, M.gy, .12 * dt);
    cg.style.transform = `translate3d(${M.cx}px,${M.cy}px,0)`;
    MQ.forEach(o => { o.v = lerp(o.v, o.tv, .05 * dt); o.x -= o.v * dt; const h = o.el.scrollWidth / 2; if (h && -o.x >= h) o.x += h; o.el.style.transform = `translate3d(${o.x}px,0,0)` });
    TL.x = lerp(TL.x, TL.tx, .08 * dt); TL.y = lerp(TL.y, TL.ty, .08 * dt);
    tilt.style.transform = `rotateY(${TL.x * 22}deg) rotateX(${-TL.y * 18}deg)`;
    $$('#bc .fc').forEach(f => { f.style.setProperty('--mx', (TL.x + .5) * 100 + '%'); f.style.setProperty('--my', (TL.y + .5) * 100 + '%') });
  }
  followLine(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
spy();
}

{
const FPS=25;
const PROJECTS=window.CONTENT.projects;
const DATA={};
const coverOf=P=>P.cover?`url(covers/${P.cover}.jpg)`:`url(https://i.ytimg.com/vi/${P.videos[0].yt}/hqdefault.jpg)`;
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const tc=s=>{s=Math.max(0,s);const x=Math.floor(s);return[Math.floor(x/3600),Math.floor(x/60)%60,x%60].map(v=>String(v).padStart(2,'0')).join(':')};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const C={vid:'#5b21b6',vid2:'#4c1d95',nest:'#7e22ce',gfx:'#a21caf',tex:'#86198f',adj:'#3b0764',vo:'#6d28d9',mus:'#7c3aed',sfx:'#9333ea',amb:'#581c87'};
const PLAY='<svg width="16" height="16" viewBox="0 0 16 16"><path d="M5 3v10l8-5z" fill="#fff"/></svg>',PAUSE='<svg width="16" height="16" viewBox="0 0 16 16"><path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" fill="#fff"/></svg>';
const PPHTML='<svg class="ip" width="16" height="16" viewBox="0 0 16 16"><path d="M5 3v10l8-5z" fill="#fff"/></svg><svg class="ia" width="16" height="16" viewBox="0 0 16 16"><path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" fill="#fff"/></svg>';

function realRows(p,R){const n=R.shots.length,f=t=>{const x=Math.floor(t);return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')+'.'+String(Math.round((t-x)*24)).padStart(2,'0')};
 return[{id:'V3',name:'Split screen',items:(R.split||[]).map(x=>({...x,fx:['Seen in the final video'],c:C.tex}))},
 {id:'V2',name:'Graphics',items:(R.gfx||[]).map(x=>({...x,fx:['Seen in the final video'],c:C.gfx}))},
 {id:'V1',name:'Video',items:R.shots.map((x,i)=>({s:x.s,e:x.e,name:x.name?(i+1)+'. '+x.name:'Shot '+(i+1),img:x.img,fx:['Shot '+(i+1)+' of '+n,(i===0?'Starts at ':x.k==='dissolve'?'Dissolve at ':'Cut at ')+f(x.s),'Detected from the final video'],c:i%2?C.vid:C.vid2})),sep:1},
 {id:'A1',name:'Soundtrack',h:54,items:[{s:0,e:R.dur,name:'Final mix · real waveform',fx:['Real audio from the final video'],c:C.mus,real:1}],a:1},
 {id:'A2',name:'Sound hits',h:28,items:R.hits.map(h=>({s:h,e:Math.min(R.dur,h+.3),name:'Sound hit',fx:['Strong peak detected in the audio'],c:C.sfx})),a:1}].filter(r=>r.items.length)}
function realWave(R,s,e){const pk=R.peaks.slice(Math.floor(s*20),Math.ceil(e*20)),n=pk.length;let d='';pk.forEach((v,i)=>{const h=Math.max(.4,v*9.5);d+=`M${i} ${10-h}v${2*h}`});return`<svg viewBox="0 0 ${n} 20" preserveAspectRatio="none"><path d="${d}" stroke="#F4ECFF" stroke-width=".75"/></svg>`}
function gen(p){if(p.mode!=='edit'||!window.CONTENT.showTimeline)return[];if(S.real)return realRows(p,S.real);
 const r=rng(p.seed),R=(a,b)=>a+r()*(b-a),Pk=a=>a[Math.floor(r()*a.length)];
 const titles=p.sound?['Lower third: Safety first','Title: Zone A','Callout: Wear PPE','Chapter title']:['Price callout','Title card','Lower third: Offer','Sticker pop'];
 const v1=[],v2=[],v3=[],v4=[],a1=[],a2=[],a3=[],a4=[];let t=0;
 while(t<p.dur-.4){const len=Math.min(R(1.1,p.sound?4.6:2.8),p.dur-t),fx=['Motion'];
  if(r()<.6)fx.push('Lumetri Color');if(r()<.3)fx.push('Warp Stabilizer');if(r()<.25)fx.push('Speed ramp');
  const src=1+Math.floor(r()*24);
  v1.push({s:t,e:t+len,name:'C'+String(src).padStart(4,'0')+'.MP4',src,fx,c:r()<.8?C.vid:C.vid2,tr:t>0&&r()<.2?Pk(['Cross dissolve','Dip to black','Film dissolve']):''});
  if(t>0&&r()<.6)a3.push({s:Math.max(0,t-R(.2,.5)),e:Math.min(p.dur,t+R(.3,.9)),name:Pk(['Whoosh','Swipe','Impact hit','Pop','Riser','Click']),fx:['Volume','EQ'],c:C.sfx,w:1});
  t+=len}
 const nN=Math.max(2,Math.floor(v1.length*.12));for(let k=0;k<nN;k++){const i=1+Math.floor(r()*(v1.length-2));v1[i].c=C.nest;v1[i].name='Nested sequence '+(k+1);v1[i].fx=['Motion','Lumetri Color']}
 for(let k=R(1.5,3);k<p.dur-5;k+=R(5,9))v2.push({s:k,e:k+R(1.8,3),name:Pk(titles),fx:['Motion','Opacity','Drop shadow'],c:C.gfx,title:1});
 v2.push({s:p.dur-3,e:p.dur,name:'Logo end card',fx:['Motion','Opacity'],c:C.gfx,title:1});
 v3.push({s:p.dur*.18,e:p.dur*.62,name:'Grain texture',fx:['Film grain','Opacity'],c:C.tex});
 v4.push({s:0,e:p.dur,name:'Adjustment layer: grade',fx:['Lumetri Color','Vignette'],c:C.adj,adj:1});
 for(let k=R(.5,1.5);k<p.dur-2;){const len=R(2,5);a1.push({s:k,e:Math.min(p.dur-.5,k+len),name:'VO take '+Math.floor(R(1,9)),fx:['Volume','DeNoise','Compressor'],c:C.vo,w:1});k+=len+R(.5,2)}
 a2.push({s:0,e:p.dur,name:'Music bed',fx:['Volume','Ducking','Fade in/out'],c:C.mus,w:1,band:1});
 const rows=[{id:'V4',name:'Grade',items:v4},{id:'V3',name:'Texture',items:v3},{id:'V2',name:'Titles',items:v2},{id:'V1',name:'Video',items:v1,sep:1},
  {id:'A1',name:'Voice',items:a1,a:1},{id:'A2',name:'Music',items:a2,a:1},{id:'A3',name:'SFX',items:a3,a:1}];
 if(p.sound){for(let k=0;k<p.dur;){const len=Math.min(R(6,14),p.dur-k);a4.push({s:k,e:k+len,name:Pk(['Ambience','Room tone','Machine hum']),fx:['Volume','Reverb'],c:C.amb,w:1});k+=len}
  for(let i=0;i<10;i++){const s=R(1,p.dur-2);a3.push({s,e:s+R(.4,1.2),name:Pk(['Clank','Steam hiss','Alarm beep','Clink']),fx:['Volume','EQ'],c:C.sfx,w:1})}
  a3.sort((x,y)=>x.s-y.s);rows.push({id:'A4',name:'Ambience',items:a4,a:1})}
 return rows}
function scene(seed){const r=rng(seed*7+3),h=250+Math.floor(r()*80),x=20+r()*60,y=45+r()*18;
 return`radial-gradient(ellipse 8% 12% at ${x}% ${y-15}%,#d2a98c 0 96%,transparent 100%),radial-gradient(ellipse 15% 30% at ${x}% ${y+17}%,hsl(${(h+40)%360} 35% 42%) 0 96%,transparent 100%),radial-gradient(ellipse 10% 22% at ${(x+35)%90}% 70%,hsl(${h} 20% 20%) 0 96%,transparent 100%),linear-gradient(hsl(${h} 30% ${30+r()*22}%) 0 58%,hsl(${h} 25% ${10+r()*12}%) 58%)`}
function wave(seed,n){const r=rng(seed);let d='';for(let i=0;i<n;i++){const h=1+r()*8.5*(.45+.55*Math.abs(Math.sin(i/9)));d+=`M${i} ${10-h}v${2*h}`}return`<svg viewBox="0 0 ${n} 20" preserveAspectRatio="none"><path d="${d}" stroke="#F1E8FFaa" stroke-width=".7"/></svg>`}


const S={p:null,rows:[],t:0,playing:false,pps:40,sel:null,hw:120,last:performance.now()};
let yt=null,ytReady=false,simKey='',swT=0;

let srcCard=null;
function flyFrom(card,to,back){const th=card.querySelector('.th'),a=th.getBoundingClientRect(),b=to.getBoundingClientRect(),f=document.createElement('div');f.className='fly';
 const bi=th.querySelector('.bgi');f.style.background=(bi&&bi.style.backgroundImage?bi.style.backgroundImage+' center/cover,':'')+'linear-gradient(135deg,#3b0764,#120a22)';
 const A=back?b:a,B=back?a:b;Object.assign(f.style,{left:A.left+'px',top:A.top+'px',width:A.width+'px',height:A.height+'px',transition:'none'});document.body.appendChild(f);f.offsetWidth;f.style.transition='';
 Object.assign(f.style,{left:B.left+'px',top:B.top+'px',width:B.width+'px',height:B.height+'px',borderRadius:back?'18px':'14px'});return f}
function openP(i,card){srcCard=card||null;S.proj=PROJECTS[i];const P=S.proj;
 $('#tg').textContent=P.tag;$('#ttl').textContent=P.title;$('#role').textContent=P.role;
 $('#vsw').innerHTML=P.videos.length>1?P.videos.map((v,k)=>`<button data-v="${k}">${P.label||'Part'} ${k+1}</button>`).join(''):'';
 $('#ov').classList.add('on');document.body.style.overflow='hidden';$('#ov').scrollTop=0;
 $('#pwrap').classList.remove('show');
 loadVideo(0,true)}
async function loadVideo(k,first){const P=S.proj,v=P.videos[k];S.vi=k;setPlay(false);
 document.querySelectorAll('#vsw button').forEach(b=>b.classList.toggle('on',+b.dataset.v===k));
 S.real=null;if(v.data){try{if(!DATA[v.data]){const r=await fetch(`data/${v.data}.json`);if(r.ok)DATA[v.data]=await r.json()}S.real=DATA[v.data]||null}catch(e){S.real=null}}
 if(S.proj!==P||S.vi!==k)return;
 const p={title:P.title,tag:P.tag,role:P.role,mode:P.mode,yt:v.yt,dur:S.real?S.real.dur:(v.dur||60),seed:7+k*13+P.title.length};
 S.p=p;S.t=0;S.playing=false;simKey='';lastCut=-1;S.rows=gen(p);S.sel=null;S.hw=innerWidth<700?96:138;
 const tl=P.mode==='edit'&&!!window.CONTENT.showTimeline;$('.tlp').style.display=tl?'':'none';$('.hdk').style.display=tl?'':'none';$('#zm').style.visibility=tl?'':'hidden';
 $('.tlp').classList.remove('in');
 requestAnimationFrame(()=>{if(tl){fit();render()}else{$('#inner').innerHTML='';$('#dur').textContent=S.real?tc(p.dur):'--:--:--'}info(null);buildCuts();
  if(first){const scr=$('#scr');if(srcCard){const f=flyFrom(srcCard,scr,false);setTimeout(()=>{$('#pwrap').classList.add('show');f.style.opacity='0';setTimeout(()=>f.remove(),400)},720)}else $('#pwrap').classList.add('show')}
  setTimeout(()=>$('.tlp').classList.add('in'),first?550:80)});
 setupMonitor();setPlay(false);if(first)$('#close').focus()}
function closeP(){setPlay(false);if(srcCard&&$('#ov').classList.contains('on')){const f=flyFrom(srcCard,$('#scr'),true);setTimeout(()=>{f.style.opacity='0';setTimeout(()=>f.remove(),400)},700)}killYT();$('#ov').classList.remove('on');document.body.style.overflow='';setTimeout(()=>{if(!$('#ov').classList.contains('on'))S.p=null},600)}
function fit(){const w=$('#tlb').clientWidth||900;S.pps=clamp((w-S.hw-16)/S.p.dur,6,180);$('#zoom').value=Math.round(S.pps)}

function render(){const p=S.p,pps=S.pps,W=Math.ceil(p.dur*pps),hw=S.hw;
 const step=[1,2,5,10,15,30].find(s=>s*pps>=70)||60;
 let lab='';for(let s=step;s<p.dur;s+=step)lab+=`<span class="lab" style="left:${s*pps}px">${tc(s).slice(3)}</span>`;
 let h=`<div class="row" style="--hw:${hw}px"><div class="th2"></div><div class="ln rul" id="rul" style="width:${W}px">${lab}<span class="tks" style="--g:${Math.max(4,pps/2)}px"></span></div></div>`;
 S.rows.forEach((rw,ri)=>{const hh=rw.h||(rw.a?(rw.id==='A2'?46:40):30);
  const clips=rw.items.map((it,ii)=>{const w=Math.max(3,(it.e-it.s)*pps),on=S.sel&&S.sel[0]===ri&&S.sel[1]===ii?' on':'';
   return(it.tr?`<span class="trn" style="left:${it.s*pps-8}px"></span>`:'')+`<button class="clip${on}" data-r="${ri}" data-i="${ii}" style="left:${it.s*pps}px;width:${w}px;--c:${it.c};transition-delay:${(.2+ri*.06+it.s/p.dur*.5).toFixed(2)}s" title="${esc(it.name)}">${w>50?esc(it.name):''}${w>70&&it.fx.length>1?'<span class="f">fx</span>':''}${it.real?realWave(S.real,it.s,it.e):it.w?wave(ri*99+ii,Math.max(8,Math.round((it.e-it.s)*12))):''}${it.band?'<span class="vol"></span>':''}</button>`}).join('');
  h+=`<div class="row rw" style="--hw:${hw}px;height:${hh}px;transition-delay:${ri*.06}s"><div class="th2"><span class="chip">${rw.id}</span><span>${esc(rw.name)}</span></div><div class="ln" style="width:${W}px">${clips}</div></div>`;
  if(rw.sep)h+='<div class="sep"></div>'});
 $('#inner').style.width=(hw+W+16)+'px';$('#inner').innerHTML=h+'<div class="ph" id="ph"></div>';
 $('#dur').textContent=tc(p.dur);paint(true)}

function info(it){const el=$('#info');setTimeout(()=>{$('.info').style.display=el.innerHTML.trim()?'':'none'},260);el.classList.add('sw');clearTimeout(swT);swT=setTimeout(()=>{
 if(!it||!S.rows.length){const m=S.p.mode;el.innerHTML=(m==='lead'?'<h3>Post-production lead</h3><div class="w">I led the team behind this film: planning the edit, running reviews and working with the client. The edit was cut by my team under my lead.</div>':m==='render'?'<h3>3D render · Blender</h3><div class="w">A 3D concept built in Blender from open-source assets, with my own sound design.</div>':!window.CONTENT.showTimeline?(S.proj.story?'<h3>The story</h3><div class="w">'+esc(S.proj.story)+'</div>':''):S.real?'<h3>Real cut timeline · '+S.real.shots.length+' shots</h3><div class="w">Every cut and the soundtrack waveform here come from the final video itself. Tap any clip.</div>':'<h3>Illustrative timeline</h3><div class="w">This timeline is a sample. The real cuts will appear once the video file is added.</div>')+(m==='edit'&&window.CONTENT.showTimeline?'<div class="fxs"><span class="fx"><b>Tip</b> <span>Space to play · drag the ruler to scrub</span></span></div>':'')}
 else{const rw=S.rows[it[0]],c=rw.items[it[1]];el.innerHTML=`<h3>${esc(c.name)}</h3><div class="w">${esc(rw.id)} · ${esc(rw.name)} · ${tc(c.s)} to ${tc(c.e)}</div><div class="fxs">${c.fx.map(f=>`<span class="fx"><b>fx</b> <span>${esc(f)}</span></span>`).join('')}</div>`}
 el.classList.remove('sw')},200)}

function killYT(){if(yt){try{yt.destroy()}catch(e){}}yt=null;ytReady=false}
function setupMonitor(){killYT();$('#scr').innerHTML='<div id="ytbox"></div><div class="sim" id="sim"></div><button class="bigp lg" id="bigp" aria-label="Play">'+PLAY.replace('width="16" height="16"','')+'</button>';
 $('#bigp').onclick=e=>{e.stopPropagation();ripple();setPlay(true)};$('#scr').onclick=e=>{if(e.target.closest('#bigp'))return;if(S.playing){ripple();setPlay(false)}};
 const img=`https://i.ytimg.com/vi/${S.p.yt}/hqdefault.jpg`;$('#amb').style.background=`url(${img}) center/cover, linear-gradient(135deg,#6d28d9,#c026d3)`;
 const make=()=>{if(!S.p||!window.YT||!YT.Player)return;const p=S.p;
  yt=new YT.Player('ytbox',{videoId:p.yt,playerVars:{controls:0,rel:0,playsinline:1,modestbranding:1},events:{onStateChange:e=>{if(S.p!==p)return;if(e.data===1)syncDur();if(e.data===0&&S.playing){S.t=S.p.dur;setPlay(false);paint(true)}},onReady:()=>{if(S.p!==p)return;ytReady=true;$('#sim').style.display='none';syncDur();
   const d=yt.getDuration();if(d>1&&!S.real&&p.mode==='edit'&&Math.abs(d/p.dur-1)>.02){const f=d/p.dur;S.rows.forEach(rw=>rw.items.forEach(it=>{it.s*=f;it.e*=f}));p.dur=d;fit();render()}}}})};
 if(window.YT&&YT.Player)make();else{window.onYouTubeIframeAPIReady=make;if(!document.getElementById('ytapi')){const s=document.createElement('script');s.id='ytapi';s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)}}}
const HINT='<span class="hint">Preview · the real video plays here on the live site</span>';
function paintSim(){const sim=$('#sim');if(!sim||ytReady)return;if(!S.rows.length){const k3='still'+S.p.yt;if(simKey!==k3){simKey=k3;const P=S.proj;sim.style.filter='none';sim.style.background=coverOf(P)+' center/cover, linear-gradient(135deg,#3b0764,#120a22)';$('#amb').style.background=sim.style.background;sim.innerHTML=HINT}return}const t=S.t,at=id=>{const r=S.rows.find(r=>r.id===id);return r?r.items.find(c=>t>=c.s&&t<c.e):null};
 const v1=at('V1')||{name:'',src:0,s:0};if(v1.img){const k2='img'+v1.s;if(k2!==simKey){simKey=k2;sim.style.filter='none';sim.style.background=`url(${v1.img}) center/cover`;$('#amb').style.background=sim.style.background;if(S.playing){sim.classList.remove('punch');void sim.offsetWidth;sim.classList.add('punch')}sim.innerHTML='<span class="hint">Preview frames from your video · the full video plays on the live site</span>'}return}
 const v2=at('V2'),v3=at('V3'),v4=at('V4'),key=[v1.s,v2&&v2.name,!!v3,!!v4].join('|');if(key===simKey)return;simKey=key;
 sim.style.background=scene((v1.src||(v1.s*10|0))+S.p.seed);$('#amb').style.background=sim.style.background;if(S.playing){sim.classList.remove('punch');void sim.offsetWidth;sim.classList.add('punch')}sim.style.filter=v4?'saturate(1.2) contrast(1.06)':'none';
 sim.innerHTML=(v3?'<div class="grain"></div>':'')+(v2?(v2.name==='Logo end card'?`<div class="ttl">${esc(S.p.title)}</div>`:`<div class="l3">${esc(v2.name)}</div>`):'')+HINT}

let liveKey='';
function paint(force){if(!S.p)return;const x=S.t*S.pps,ph=$('#ph');if(ph)ph.style.left=(S.hw+x)+'px';$('#tc').textContent=tc(S.t);paintSim();
 const pc=S.t/S.p.dur*100;$('#pfl').style.width=pc+'%';$('#pkn').style.left=pc+'%';
 const v1r=S.rows.find(r=>r.id==='V1'),v1=v1r?v1r.items:[],ci=v1.findIndex(c=>S.t>=c.s&&S.t<c.e);
 if(ci!==lastCut){if(S.playing&&lastCut>=0){const el=document.querySelector(`.clip[data-r="${S.rows.findIndex(r=>r.id==='V1')}"][data-i="${ci}"]`);if(el){el.classList.remove('cut');void el.offsetWidth;el.classList.add('cut')}if(ph){ph.classList.remove('tick');void ph.offsetWidth;ph.classList.add('tick')}}lastCut=ci}
 const k=Math.floor(S.t*FPS);if(force||k!==liveKey){liveKey=k;document.querySelectorAll('.clip').forEach(c=>{const it=S.rows[+c.dataset.r].items[+c.dataset.i];c.classList.toggle('live',S.t>=it.s&&S.t<it.e)})}
 if(S.playing){const tl=$('#tlb'),px=x+S.hw;if(px>tl.scrollLeft+tl.clientWidth-60||px<tl.scrollLeft+S.hw)tl.scrollTo({left:px-tl.clientWidth*.35,behavior:'smooth'})}}
function loop(n){const dt=Math.min(.1,(n-S.last)/1000);S.last=n;
 if(S.p&&ytReady)syncDur();if(S.p&&S.playing){if(ytReady){const v=yt.getCurrentTime();if(typeof v==='number')S.t=v}else S.t+=dt;if(S.t>=S.p.dur&&(!ytReady||ytEnded())){S.t=S.p.dur;setPlay(false)}paint()}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
/* the video's true length comes from YouTube itself, so the timecode always matches the video */
function syncDur(){if(window.CONTENT.showTimeline&&S.real)return;let d=0;try{d=yt.getDuration()}catch(e){}if(d>1&&Math.abs(d-S.p.dur)>.25){S.p.dur=d;$('#dur').textContent=tc(d);paint(true)}}
function ytEnded(){try{return yt.getPlayerState()===0}catch(e){return true}}
function setPlay(v){if(!S.p)return;if(v&&S.t>=S.p.dur-.05)seek(0);S.playing=v;if(ytReady){try{v?yt.playVideo():yt.pauseVideo()}catch(e){}}
 if(!$('#bPlay').firstChild||!$('#bPlay').querySelector('.ip'))$('#bPlay').innerHTML=PPHTML;$('#bPlay').classList.toggle('on',v);$('#bPlay').setAttribute('aria-label',v?'Pause':'Play');$('#scr').classList.toggle('playing',v);$('.tlp').classList.toggle('playing',v)}
function ripple(){const r=document.createElement('span');r.className='rip';$('#scr').appendChild(r);setTimeout(()=>r.remove(),850)}
function buildCuts(){const r=S.rows.find(r=>r.id==='V1'),v1=r?r.items:[];$('#cuts').innerHTML=v1.slice(1).map(c=>`<span class="ct" style="left:${c.s/S.p.dur*100}%"></span>`).join('')}
let lastCut=-1;
function seek(t){if(!S.p)return;S.t=clamp(t,0,S.p.dur);if(ytReady){try{yt.seekTo(S.t,true)}catch(e){}}paint(true)}
const tAt=e=>(e.clientX-$('#inner').getBoundingClientRect().left-S.hw)/S.pps;

$('#inner').addEventListener('click',e=>{const c=e.target.closest('.clip');if(c){S.sel=[+c.dataset.r,+c.dataset.i];document.querySelectorAll('.clip.on').forEach(x=>x.classList.remove('on'));c.classList.add('on');info(S.sel);return}
 if(e.target.closest('.ln')&&!e.target.closest('#rul'))seek(tAt(e))});
let drag=false;
$('#inner').addEventListener('pointerdown',e=>{if(e.target.closest('#rul')){drag=true;seek(tAt(e))}});
window.addEventListener('pointermove',e=>{if(drag)seek(tAt(e))});window.addEventListener('pointerup',()=>drag=false);
$('#vsw').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&+b.dataset.v!==S.vi)loadVideo(+b.dataset.v,false)});
$('#bPlay').onclick=()=>{ripple();setPlay(!S.playing)};
const prog=$('#prog'),pAt=e=>{const b=prog.querySelector('.tr').getBoundingClientRect();return clamp((e.clientX-b.left)/b.width,0,1)};let pdrag=false;
prog.addEventListener('pointerdown',e=>{pdrag=true;prog.classList.add('drag');prog.setPointerCapture(e.pointerId);seek(pAt(e)*S.p.dur)});
prog.addEventListener('pointermove',e=>{const k=pAt(e),tip=$('#ptip');tip.style.left=k*100+'%';tip.textContent=tc(k*S.p.dur).slice(3);if(pdrag)seek(k*S.p.dur)});
prog.addEventListener('pointerup',()=>{pdrag=false;prog.classList.remove('drag')});
$('#bBack').onclick=()=>seek(S.t-1/FPS);$('#bFwd').onclick=()=>seek(S.t+1/FPS);
$('#close').onclick=closeP;
$('#fit').onclick=()=>{fit();render()};
$('#zoom').oninput=e=>{S.pps=+e.target.value;render();const tl=$('#tlb');tl.scrollLeft=S.t*S.pps-tl.clientWidth/2+S.hw};
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeP()});
document.addEventListener('keydown',e=>{if(!S.p||!$('#ov').classList.contains('on'))return;
 if(e.key==='Escape')closeP();
 else if(e.key===' '&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='INPUT'){e.preventDefault();setPlay(!S.playing)}
 else if(e.key==='ArrowRight'){e.preventDefault();seek(S.t+(e.shiftKey?1:1/FPS))}
 else if(e.key==='ArrowLeft'){e.preventDefault();seek(S.t-(e.shiftKey?1:1/FPS))}});
window.addEventListener('resize',()=>{if(!S.p)return;const hw=innerWidth<700?96:138;if(hw!==S.hw){S.hw=hw;render()}else paint(true)});

window.openProject=openP;
}