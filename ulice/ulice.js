const ZAKAZKY = JSON.parse(document.getElementById('data').textContent);
const KLID = matchMedia('(prefers-reduced-motion: reduce)');
const $ = id => document.getElementById(id);
const posuv = $('posuv'), byt = $('byt'), bublina = $('bublina');
const vUlici = slug => posuv.querySelector(`.z[data-z="${slug}"]:not(.z--auto)`);
const chovani = () => KLID.matches ? 'auto' : 'smooth';


const krok = smer => posuv.scrollBy({ left: smer * posuv.clientWidth * .7, behavior: chovani() });
$('dal').addEventListener('click', () => krok(1));
$('zpet').addEventListener('click', () => krok(-1));
const konce = () => {
  $('zpet').disabled = posuv.scrollLeft < 20;
  $('dal').disabled = posuv.scrollLeft > posuv.scrollWidth - posuv.clientWidth - 20;
};
posuv.addEventListener('scroll', konce, { passive: true });
addEventListener('resize', konce);
konce();

const dojit = el => {
  const r = el.getBoundingClientRect(), p = posuv.getBoundingClientRect();
  posuv.scrollBy({ left: r.left + r.width / 2 - p.left - p.width / 2, behavior: chovani() });
};


let tah = null, tazeno = false;
posuv.addEventListener('pointerdown', e => {
  tazeno = false;
  if (e.pointerType === 'mouse' && e.button === 0) tah = { x: e.clientX, s: posuv.scrollLeft };
});
addEventListener('pointermove', e => {
  if (!tah) return;
  const d = e.clientX - tah.x;
  if (Math.abs(d) > 6) { tazeno = true; posuv.classList.add('taha'); }
  if (tazeno) posuv.scrollLeft = tah.s - d;
});
addEventListener('pointerup', () => { tah = null; posuv.classList.remove('taha'); });
posuv.addEventListener('dragstart', e => e.preventDefault());


let ted = 0, odkud = null, otevrene = null, cekani = 0;
function ukazFoto(z, i) {
  const [src, w, h] = z.foto[i], img = $('byt-foto');
  img.width = w; img.height = h; img.src = src; img.alt = `${z.nazev}, fotka ${i + 1} z ${z.foto.length}`;
  $('byt-nahledy').querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-current', String(i === j)));
}
function napln(i) {
  ted = i;
  const z = ZAKAZKY[i];
  byt.style.setProperty('--bg', z.bg); byt.style.setProperty('--fg', z.fg);
  $('byt-n').textContent = z.nazev;
  $('byt-kde').textContent = z.kde;
  $('byt-pribeh').replaceChildren(...z.text.map(t => Object.assign(document.createElement('p'), { textContent: t })));
  $('byt-poptat').dataset.predvyplnit = `Líbí se mi zakázka „${z.nazev}“. Šlo by u nás něco podobného?`;
  $('byt-nahledy').replaceChildren(...z.foto.map(([src], j) => {
    const b = document.createElement('button'), im = document.createElement('img');
    b.type = 'button'; b.setAttribute('aria-label', `Fotka ${j + 1}`);
    im.src = src; im.alt = ''; im.loading = 'lazy';
    b.append(im); b.addEventListener('click', () => ukazFoto(z, j));
    return b;
  }));
  ukazFoto(z, 0);
  byt.querySelector('.byt__text').scrollTop = 0; byt.scrollTop = 0;
}
function otevriDvere(el) {
  otevrene?.classList.remove('otevreno');
  otevrene = el;
  el?.classList.add('otevreno');
}
function vstup(slug, zdroj) {
  const i = ZAKAZKY.findIndex(z => z.slug === slug);
  if (i < 0) return;
  odkud = zdroj;
  clearTimeout(cekani);
  const ven = posuv.contains(zdroj);
  if (ven) otevriDvere(zdroj);
  cekani = setTimeout(() => { napln(i); if (!byt.open) byt.showModal(); $('byt-n').focus(); }, ven && !KLID.matches ? 520 : 0);
}
document.addEventListener('click', e => {
  const z = e.target.closest('[data-z]'), p = e.target.closest('[data-predvyplnit]');
  if (tazeno && posuv.contains(e.target)) { e.preventDefault(); tazeno = false; return; }
  if (z) { e.preventDefault(); vstup(z.dataset.z, z); }
  if (p) { $('zprava').value = p.dataset.predvyplnit; odkud = null; if (byt.open) byt.close(); }
  if (e.target.closest('.tyhle-ne')) bublina.showModal();
});
posuv.querySelector('.tyhle-ne').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bublina.showModal(); }
});
posuv.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) dojit(e.target); });
$('byt-dal').addEventListener('click', () => {
  napln((ted + 1) % ZAKAZKY.length);
  const el = vUlici(ZAKAZKY[ted].slug);
  otevriDvere(el);
  if (el) { dojit(el); odkud = el; }
  $('byt-n').focus();
});
byt.querySelector('.byt__zavrit').addEventListener('click', () => byt.close());
[byt, bublina].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
byt.addEventListener('close', () => { otevriDvere(null); odkud?.focus({ preventScroll: true }); });

$('formular').addEventListener('submit', e => {
  e.preventDefault();
  e.target.querySelector('.stav').textContent = 'Formulář funguje, ale tahle ukázka zatím nic neodesílá.';
});
