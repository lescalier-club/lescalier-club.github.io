// Inscription en 4 questions. Envoi vers le serveur du club, qui enregistre, prévient Adam et range dans Notion.
const API = 'https://147-93-53-37.sslip.io/inscription';
const $ = id => document.getElementById(id);
const form = $('formulaire'), etapes = [...form.querySelectorAll('[data-etape]')], marches = [...form.querySelectorAll('.escalier li')];
let n = 0, envoi = false;

function montrer(i, focus = true) {
  n = i;
  etapes.forEach((e, k) => { e.hidden = k !== i; });
  marches.forEach((m, k) => m.classList.toggle('faite', k <= i));
  $('retour').hidden = i === 0;
  $('suite').textContent = i === etapes.length - 1 ? "M'inscrire" : 'Continuer';
  $('reste').textContent = `Question ${i + 1} sur 4`;
  $('erreur').textContent = '';
  if (focus) etapes[i].querySelector('input').focus({ preventScroll: true });
}

function valide() {
  for (const c of etapes[n].querySelectorAll('[required]')) {
    if (c.type !== 'checkbox') c.value = c.value.trim();
    if (!c.checkValidity()) { $('erreur').textContent = c.dataset.vide; c.focus(); return false; }
  }
  return true;
}

async function envoyer() {
  const f = form.elements, vient = (new URLSearchParams(location.search).get('v') || '').replace(/[^\w-]/g, '').slice(0, 30);
  const marche = [`Sait faire : ${f.sais.value}`, `Ville : ${f.ville.value}`, `Vidéo : ${$('video').checked ? 'oui' : 'non'}`, vient && `Vient de : ${vient}`].filter(Boolean).join(' · ');
  const arret = new AbortController(), minuteur = setTimeout(() => arret.abort(), 20000); // pas AbortSignal.timeout : inconnu avant iOS 16
  envoi = true; $('suite').disabled = true; $('suite').textContent = 'Envoi…';
  try {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: arret.signal,
      body: JSON.stringify({ prenom: f.prenom.value, contact: f.mail.value, projet: `Il me manque : ${f.manque.value}`, marche, accord: $('accord').checked, site_web: f.site_web.value }) });
    if (!r.ok) throw new Error(r.status);
    $('merci-prenom').textContent = `, ${f.prenom.value.replace(/^./u, l => l.toLocaleUpperCase('fr'))}`;
    $('merci-texte').textContent = `Tu seras prévenu avant tout le monde à l'ouverture des billets. En attendant, je cherche ce qu'il te manque : ${f.manque.value}. La liste arrive le dimanche.`;
    if (window.preparerStory) window.preparerStory(f.prenom.value);
    form.hidden = $('intro').hidden = true; $('merci').hidden = false; $('collant').hidden = true;
    $('titre-form').textContent = 'Rendez-vous le 3 juillet'; $('merci').focus({ preventScroll: true }); $('inscription').scrollIntoView();
  } catch (e) {
    $('erreur').textContent = e.message === '429' ? 'Attends 30 secondes, puis réessaie.' : "Ce n'est pas parti. Réessaie, ou écris-moi à lescalierclub1@gmail.com.";
    $('suite').textContent = "M'inscrire";
  } finally { clearTimeout(minuteur); envoi = false; $('suite').disabled = false; }
}

form.addEventListener('submit', e => {
  e.preventDefault();
  if (envoi || !valide()) return;
  n < etapes.length - 1 ? montrer(n + 1) : envoyer();
});
$('retour').addEventListener('click', () => montrer(n - 1));
form.querySelector('.idees').addEventListener('click', e => { if (e.target.matches('button')) { $('manque').value = e.target.textContent; montrer(1); } });

$('partager').addEventListener('click', async () => {
  const d = { text: 'Le 3 juillet, 150 jeunes qui montent leur business se retrouvent à Montpellier. On y va ?', url: 'https://lescalierclub.fr/?v=pote' };
  if (navigator.share) { try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(`${d.text} ${d.url}`); $('copie').textContent = 'Message copié, tu peux le coller où tu veux.'; }
  catch { $('copie').textContent = d.url; }
});

document.querySelectorAll('[data-vers]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); $('inscription').scrollIntoView(); if (form.hidden) return; etapes[n].querySelector('input').focus({ preventScroll: true });
}));
// Le bouton collé en bas du téléphone n'apparaît que quand ni le formulaire ni le grand bouton ne sont visibles
const vus = new Set();
const oeil = new IntersectionObserver(l => { l.forEach(x => x.isIntersecting ? vus.add(x.target) : vus.delete(x.target)); $('collant').hidden = vus.size > 0 || form.hidden; });
[$('haut'), $('inscription')].forEach(x => oeil.observe(x));
montrer(0, false);

// La barre du haut s'efface devant le formulaire
new IntersectionObserver(([e]) => document.querySelector('.barre').classList.toggle('cachee', e.isIntersecting), { rootMargin: '0px 0px -60% 0px' }).observe($('inscription'));
