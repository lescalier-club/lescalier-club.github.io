// L'ouverture : trois marches qui s'ouvrent l'une après l'autre pendant qu'on descend.
const section = document.querySelector('.ouverture'), plateau = section?.querySelector('.plateau');
const marches = section ? [...section.querySelectorAll('.marche')] : [];
const calme = matchMedia('(prefers-reduced-motion: reduce)'), tel = matchMedia('(max-width: 900px), (max-height: 520px)'); // téléphone : pas d'animation, tout défile normalement
// [gauche, largeur, hauteur] en % du plateau : au repos, puis en attente pendant qu'une autre marche est ouverte
const POSES = {
  ordi: { repos: [[0, 33.1, 36], [33.45, 33.1, 54], [66.9, 33.1, 76]], attente: [[0, 33.1, 36], [73, 13.2, 25], [86.8, 13.2, 38]] },
};
const entre = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const mele = (a, b, t) => a + (b - a) * t;
const DEBUTS = [.08, 1.25, 2.42], DUREE = .75;
let prevu = false;
function dessiner() {
  prevu = false;
  if (calme.matches || tel.matches) { plateau.removeAttribute('style'); marches.forEach(m => m.removeAttribute('style')); return; }
  const r = section.getBoundingClientRect(); if (r.bottom < 0) return;
  const t = Math.max(0, -r.top) / plateau.offsetHeight, P = POSES.ordi, depart = entre(t, DEBUTS[0], DEBUTS[0] + DUREE);
  plateau.style.setProperty('--depart', depart);
  marches.forEach((m, i) => {
    const e = entre(t, DEBUTS[i], DEBUTS[i] + DUREE), [g, l, h] = P.repos[i].map((v, k) => mele(mele(v, P.attente[i][k], depart), k ? 100 : 0, e));
    m.style.left = g + '%'; m.style.width = l + '%'; m.style.height = h + '%';
    const suivante = i < 2 ? entre(t, DEBUTS[i + 1], DEBUTS[i + 1] + .22) : 0;
    m.style.setProperty('--nom', 1 - entre(e, 0, .35)); m.style.setProperty('--ouvert', e); m.style.setProperty('--attente', depart); m.style.setProperty('--lecon', entre(e, .72, 1) * (1 - suivante));
  });
}
const demander = () => { if (!prevu) { prevu = true; requestAnimationFrame(dessiner); } };
if (section) {
  addEventListener('scroll', demander, { passive: true }); addEventListener('resize', demander); [calme, tel].forEach(q => q.addEventListener?.('change', demander));
  marches.forEach((m, i) => m.addEventListener('click', () => !tel.matches && scrollTo({ top: section.offsetTop + (DEBUTS[i] + DUREE + .12) * plateau.offsetHeight, behavior: calme.matches ? 'auto' : 'smooth' })));
  dessiner();
}
// Le billet : ses marches montent quand il arrive à l'écran, et il suit la souris sur ordinateur.
const ticket = document.querySelector('.ticket');
if (ticket && !calme.matches && !tel.matches) {
  const voir = () => { if (ticket.getBoundingClientRect().top > innerHeight * .62) return; removeEventListener('scroll', voir); clearInterval(garde); ticket.classList.add('monte'); ticket.classList.remove('attend'); };
  const garde = setInterval(voir, 500); // au cas où le navigateur ne signale pas le défilement
  ticket.classList.add('attend'); addEventListener('scroll', voir, { passive: true }); voir();
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const tk = ticket.firstElementChild, pose = (x, y) => { tk.style.setProperty('--rx', `${x}deg`); tk.style.setProperty('--ry', `${y}deg`); };
    ticket.addEventListener('pointermove', e => { if (tel.matches) return; const r = ticket.getBoundingClientRect(); pose(((e.clientX - r.left) / r.width - .5) * 5, (.5 - (e.clientY - r.top) / r.height) * 4); });
    ticket.addEventListener('pointerleave', () => pose(0, 0));
  }
}
