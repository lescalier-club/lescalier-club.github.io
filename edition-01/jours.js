// Compte à rebours en jours, à l'heure du visiteur
const auj = new Date(); auj.setHours(0, 0, 0, 0);
const reste = Math.round((new Date(2027, 6, 3) - auj) / 864e5);
if (reste > 0) document.getElementById('jours').textContent = `Samedi 3 juillet 2027 · Montpellier · J-${reste}`;
