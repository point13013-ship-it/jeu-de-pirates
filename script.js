// Barre du haut : fond plein dès qu'on descend
const nav = document.getElementById('nav');
const maj = () => nav.classList.toggle('solide', window.scrollY > 40);
addEventListener('scroll', maj, { passive: true });
maj();

// Apparition douce des éléments au défilement
const obs = new IntersectionObserver((liste) => {
  liste.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu'); obs.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => obs.observe(el));

// Visionneuse d'images
const box = document.getElementById('lightbox');
const img = box.querySelector('img');
const leg = box.querySelector('p');
const fermer = () => { box.hidden = true; };
document.querySelectorAll('.vignette').forEach((b) => b.addEventListener('click', () => {
  img.src = b.dataset.src;
  img.alt = b.dataset.leg;
  leg.textContent = b.dataset.leg;
  box.hidden = false;
}));
box.addEventListener('click', fermer);
addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
