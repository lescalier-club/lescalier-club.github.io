// Tout le site : pages, liens, menu, largeurs, anciennes adresses. Rien ne sort vers l'extérieur.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { preparer, page, BASE } from './aide.mjs';
preparer();
const PAGES = ['/', '/fondateur/', '/mentions-legales/'];
const ouvrir = async app => { const p = await page(app); p.setDefaultTimeout(5000);
  await p.route('https://**/*', r => r.fulfill({ status: 200, contentType: r.request().url().includes('analytics') ? 'application/javascript' : 'text/css', body: '' })); return p; };
for (const app of ['desktop', 'mobile']) {
  test(`${app} pages`, async () => { const p = await ouvrir(app), vus = new Set();
    for (const u of PAGES) {
      assert.equal((await p.goto(BASE + u)).status(), 200, u);
      const d = await p.evaluate(() => ({ h1: document.querySelectorAll('h1').length, ici: document.querySelector('.barre nav [aria-current]')?.getAttribute('href') ?? null,
        menu: [...document.querySelectorAll('.barre nav:not(.menu-mobile) a')].map(a => a.getAttribute('href')), texte: document.documentElement.outerHTML, liens: [...document.querySelectorAll('a[href^="/"],link[href^="/"],img[src^="/"],source')].map(e => e.getAttribute('href') || e.getAttribute('src') || e.getAttribute('srcset')) }));
      assert.equal(d.h1, 1, u); assert.equal(d.menu.length, 5, u); for (const m of d.menu.filter(m => m.includes('#'))) assert.match(d.menu.length && d.texte, new RegExp(u === '/' ? `id="${m.split('#')[1]}"` : 'href'), m); assert.equal(d.ici, u === '/fondateur/' ? u : null, u); assert.doesNotMatch(d.texte, /discord/i, u);
      for (const l of d.liens) { const c = new URL(l, BASE).pathname; if (vus.has(c)) continue; vus.add(c); assert.equal((await p.request.get(BASE + c)).status(), 200, `${u} → ${l}`); }
      assert.deepEqual(p.erreurs, [], u); } });
}
for (const l of [320, 390, 768, 1024, 1440]) test(`largeur ${l}`, async () => { const p = await ouvrir('desktop'); await p.setViewportSize({ width: l, height: 850 });
  for (const u of PAGES) { await p.goto(BASE + u); const larg = await p.evaluate(() => document.documentElement.scrollWidth); assert.ok(larg <= l, `${u} : ${larg}`); } });
test('menu du téléphone', async () => { const p = await ouvrir('mobile'); await p.goto(BASE + '/'); const b = p.locator('.menu-bouton'), m = p.locator('#menu-mobile');
  await b.click(); assert.ok(await m.isVisible()); await p.keyboard.press('Escape'); assert.ok(!await m.isVisible());
  await b.click(); await p.mouse.click(200, 700); assert.ok(!await m.isVisible());
  await b.click(); await m.locator('a[href="/fondateur/"]').click(); await p.waitForURL('**/fondateur/'); });
test('anciennes adresses', async () => { const p = await ouvrir('desktop');
  for (const [de, vers] of [['/inscription/?v=reel-1', '/?v=reel-1#inscription'], ['/rejoindre/', '/#inscription'], ['/rendez-vous/', '/'], ['/le-club/', '/'], ['/edition-01/', '/'], ['/journal/', '/'], ['/questions/', '/#questions'], ['/discord/', '/'], ['/hype/', '/']]) {
    await p.goto(BASE + de).catch(() => {}); await p.waitForURL(BASE + vers); } });
