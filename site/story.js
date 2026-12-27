// L'image à partager après l'inscription : le billet avec le prénom. Tout se fait dans l'appareil, rien n'est envoyé.
(() => {
  const TITRE = '"Bricolage Grotesque","Helvetica Neue",Arial,sans-serif', TEXTE = 'Geist,"Helvetica Neue",Arial,sans-serif';
  const bloc = document.getElementById('story'), image = document.getElementById('story-image'), bouton = document.getElementById('story-partager'), note = document.getElementById('story-note');
  let fichier = null;
  const charger = src => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });

  window.preparerStory = async prenom => {
    try {
      const nom = prenom.trim().replace(/\s+/g, ' ').replace(/^./u, l => l.toLocaleUpperCase('fr'));
      const polices = document.fonts ? Promise.all([document.fonts.load(`650 100px ${TITRE}`, nom), document.fonts.load(`500 40px ${TEXTE}`)]).catch(() => {}) : null;
      const [fond] = await Promise.all([charger('/site/story.jpg?v=1'), Promise.race([polices, new Promise(r => setTimeout(r, 3000))])]);
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
      const x = c.getContext('2d'); x.drawImage(fond, 0, 0, 1080, 1920); x.fillStyle = '#0D1626'; x.textBaseline = 'alphabetic';
      let t = 104, mot = nom; const large = m => { x.font = `650 ${t}px ${TITRE}`; if ('letterSpacing' in x) x.letterSpacing = `${-t * .045}px`; return x.measureText(m).width; };
      while (t > 54 && large(mot) > 566) t -= 2;
      while (mot.length > 2 && large(mot) > 566) mot = mot.replace(/…$/, '').slice(0, -1).trimEnd() + '…';
      x.fillText(mot, 255, 1486);
      if ('letterSpacing' in x) x.letterSpacing = '0px';
      x.font = `600 42px ${TITRE}`; x.fillText('Je suis sur la liste.', 257, 1556);
      x.font = `500 32px ${TEXTE}`; x.fillStyle = '#36435A'; x.fillText('lescalierclub.fr', 257, 1622);
      image.src = c.toDataURL('image/jpeg', .92); image.alt = `Le billet de L'Escalier au prénom de ${nom}, avec « Je suis sur la liste ».`;
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
      try { fichier = new File([b], 'lescalier-3-juillet.jpg', { type: 'image/jpeg' }); } catch { fichier = null; }
      bloc.hidden = false;
    } catch { bloc.hidden = true; } // sans l'image, l'inscription reste faite et la page reste entière
  };

  bouton.addEventListener('click', async () => {
    if (fichier && navigator.canShare && navigator.canShare({ files: [fichier] })) {
      try { await navigator.share({ files: [fichier] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    if (matchMedia('(pointer: coarse)').matches) { note.textContent = "Garde le doigt appuyé sur l'image pour l'enregistrer, puis mets-la en story."; return; }
    const a = document.createElement('a'); a.href = image.src; a.download = 'lescalier-3-juillet.jpg'; document.body.append(a); a.click(); a.remove();
    note.textContent = 'Image enregistrée dans tes téléchargements.';
  });
})();
