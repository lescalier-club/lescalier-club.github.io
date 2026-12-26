const barre = document.querySelector('.barre');
const bouton = document.querySelector('.menu-bouton');
const panneau = document.querySelector('#menu-mobile');
if (barre && bouton && panneau) {
  const fermer = () => { panneau.hidden = true; bouton.setAttribute('aria-expanded', 'false'); };
  bouton.addEventListener('click', () => {
    const ouvert = bouton.getAttribute('aria-expanded') === 'true';
    bouton.setAttribute('aria-expanded', String(!ouvert)); panneau.hidden = ouvert;
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
  document.addEventListener('click', e => { if (!barre.contains(e.target)) fermer(); });
  panneau.addEventListener('click', e => { if (e.target.closest('a')) fermer(); });
  const inscription = document.querySelector('#inscription');
  if (inscription) new IntersectionObserver(([e]) => { barre.classList.toggle('cachee', e.isIntersecting); if (e.isIntersecting) fermer(); }, { rootMargin: '0px 0px -60% 0px' }).observe(inscription);
}
const compteur = document.querySelector('.compteur[data-date]');
if (compteur) { const now = new Date(), target = new Date(compteur.dataset.date + 'T00:00:00'); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); compteur.textContent = `J-${Math.max(0, Math.ceil((target - today) / 86400000))}`; compteur.hidden = false; }
