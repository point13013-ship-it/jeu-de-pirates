const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Barre du haut : fond plein dès qu'on descend ----------
const nav = document.getElementById('nav');
const parallax = document.getElementById('parallax');
let attente = false;
function auDefilement() {
  nav.classList.toggle('solide', scrollY > 40);
  if (!calme && scrollY < innerHeight * 1.2) parallax.style.transform = `translateY(${scrollY * 0.35}px)`;
  attente = false;
}
addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(auDefilement); } }, { passive: true });
auDefilement();

// ---------- Logo : flotte une fois arrivé ----------
const logo = document.querySelector('.hero .logo');
logo.addEventListener('animationend', (e) => { if (e.animationName === 'monte') logo.classList.add('vu-entree'); });

// ---------- Apparition au défilement, en cascade dans chaque groupe ----------
document.querySelectorAll('.reveal').forEach((el) => {
  const freres = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
  el.style.setProperty('--rd', `${freres.indexOf(el) * 0.12}s`);
});
const obs = new IntersectionObserver((liste) => {
  liste.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('vu');
    e.target.querySelectorAll('[data-compte]').forEach(compter);
    obs.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach((el) => obs.observe(el));

// ---------- Compteurs ----------
function compter(el) {
  const fin = +el.dataset.compte;
  if (calme) { el.textContent = fin; return; }
  const duree = 1400, t0 = performance.now();
  (function pas(t) {
    const k = Math.min(1, (t - t0) / duree);
    el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(pas);
  })(t0);
}
document.querySelectorAll('[data-compte]').forEach((el) => { if (!calme) el.textContent = '0'; });

// ---------- Cartes qui s'inclinent sous la souris ----------
if (!calme && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.carte-3d').forEach((c) => {
    c.addEventListener('mousemove', (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.classList.add('incline');
      c.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
    });
    c.addEventListener('mouseleave', () => { c.classList.remove('incline'); c.style.transform = ''; });
  });
}

// ---------- Visionneuse d'images ----------
const box = document.getElementById('lightbox');
const vImg = box.querySelector('img');
const vLeg = box.querySelector('figcaption');
const vignettes = [...document.querySelectorAll('.vignette')];
let courant = 0;
function montrer(i) {
  courant = (i + vignettes.length) % vignettes.length;
  const v = vignettes[courant];
  vImg.src = v.dataset.src; vImg.alt = v.dataset.leg; vLeg.textContent = v.dataset.leg;
}
function ouvrir(i) { montrer(i); box.hidden = false; requestAnimationFrame(() => box.classList.add('ouverte')); }
function fermer() { box.classList.remove('ouverte'); setTimeout(() => { box.hidden = true; }, 300); }
vignettes.forEach((v, i) => v.addEventListener('click', () => ouvrir(i)));
box.querySelector('.prec').addEventListener('click', (e) => { e.stopPropagation(); montrer(courant - 1); });
box.querySelector('.suiv').addEventListener('click', (e) => { e.stopPropagation(); montrer(courant + 1); });
box.addEventListener('click', (e) => { if (e.target === box || e.target.classList.contains('fermer')) fermer(); });
addEventListener('keydown', (e) => {
  if (box.hidden) return;
  if (e.key === 'Escape') fermer();
  if (e.key === 'ArrowLeft') montrer(courant - 1);
  if (e.key === 'ArrowRight') montrer(courant + 1);
});

// ---------- Embruns : particules dorées qui dérivent sur le hero ----------
const cv = document.getElementById('embruns');
if (!calme && cv) {
  const ctx = cv.getContext('2d');
  let w, h, parts = [];
  const dpr = Math.min(devicePixelRatio || 1, 2);
  function taille() {
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, w / 20));
    parts = Array.from({ length: n }, () => nouvelle(true));
  }
  function nouvelle(partout) {
    return {
      x: Math.random() * w, y: partout ? Math.random() * h : h + 10,
      r: 0.6 + Math.random() * 1.8, v: 0.15 + Math.random() * 0.45,
      d: Math.random() * Math.PI * 2, a: 0.25 + Math.random() * 0.55,
    };
  }
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
  function boucle() {
    if (visible) {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.v; p.d += 0.01; p.x += Math.sin(p.d) * 0.3;
        if (p.y < -10) Object.assign(p, nouvelle(false));
        const scint = p.a * (0.6 + 0.4 * Math.sin(p.d * 3));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,214,130,${scint})`;
        ctx.shadowColor = 'rgba(255,190,80,.8)'; ctx.shadowBlur = 6;
        ctx.fill();
      }
    }
    requestAnimationFrame(boucle);
  }
  taille(); addEventListener('resize', taille); boucle();
}
