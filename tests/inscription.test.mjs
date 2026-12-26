import { test } from 'node:test'; import assert from 'node:assert/strict';
import { preparer, page, BASE } from './aide.mjs';
preparer();
for (const app of ['desktop', 'mobile']) {
  // Le serveur est simulé : aucun test n'écrit dans la vraie liste
  const ouvrir = async (code = 200) => { const p = await page(app); p.envois = [];
    await p.route('**/simpleanalyticscdn.com/**', r => r.abort());
    await p.route('https://147-93-53-37.sslip.io/**', r => { if (r.request().method() === 'POST') p.envois.push(r.request().postDataJSON()); return r.fulfill({ status: r.request().method() === 'POST' ? code : 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' }, body: '{"ok":true}' }); });
    await p.goto(BASE + '/?v=reel-1#inscription'); await p.waitForLoadState('load'); return p; };
  const remplir = async p => {
    await p.fill('#manque', 'un associé'); await p.click('#suite');
    await p.fill('#sais', 'vendre'); await p.keyboard.press('Enter');
    await p.fill('#prenom', 'Test'); await p.fill('#ville', 'Nîmes'); await p.click('#suite');
    await p.fill('#mail', 'test@example.com'); };
  test(`${app} inscription-complete`, async () => { const p = await ouvrir(); await remplir(p);
    await p.click('#suite'); assert.match(await p.innerText('#erreur'), /première case/); assert.equal(p.envois.length, 0);
    await p.check('#accord'); await p.click('#suite'); await p.waitForSelector('#merci:visible');
    assert.deepEqual(p.envois, [{ prenom: 'Test', contact: 'test@example.com', projet: 'Il me manque : un associé', marche: 'Sait faire : vendre · Ville : Nîmes · Vidéo : non · Vient de : reel-1', accord: true, site_web: '' }]);
    assert.match(await p.innerText('#merci'), /C'est noté, Test/); });
  test(`${app} erreurs-et-retour`, async () => { const p = await ouvrir(500);
    await p.click('#suite'); assert.match(await p.innerText('#erreur'), /même en deux mots/);
    await remplir(p); await p.fill('#mail', 'faux'); await p.click('#suite'); assert.match(await p.innerText('#erreur'), /Vérifie ton mail/);
    await p.fill('#mail', 'test@example.com'); await p.check('#accord'); await p.click('#suite');
    await p.waitForFunction(() => /pas parti/.test(document.getElementById('erreur').textContent)); assert.ok(await p.isVisible('#formulaire'));
    await p.click('#retour'); assert.equal(await p.inputValue('#ville'), 'Nîmes'); });
  test(`${app} vieil-iphone`, async () => { const p = await ouvrir(); await p.evaluate(() => { delete AbortSignal.timeout; });
    await remplir(p); await p.check('#accord'); await p.click('#suite'); await p.waitForSelector('#merci:visible', { timeout: 5000 }); assert.equal(p.envois.length, 1); });
  test(`${app} pas-de-debordement`, async () => { const p = await ouvrir();
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const b = await p.locator('#principal').boundingBox(); assert.ok(b.y + b.height <= p.viewportSize().height, 'bouton sous la ligne de flottaison'); });
}
