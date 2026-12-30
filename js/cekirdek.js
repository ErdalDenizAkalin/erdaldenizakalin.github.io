/* Küçük bağlama katmanı: sayfa sınıfının renderVals() ile verdiği değerleri HTML'deki işaretli yerlere yazar.
   data-ref     öğeyi sınıfa verir            data-tikla  tıklama işleyicisi
   data-degis   girdi değişince çalışır       data-yazi   metin değeri
   data-goster  değer doğruysa öğeyi gösterir data-bag    değeri değişen öznitelikler (JSON) */
/* İçerik panelden değiştiği için sayılar ve adres sayfadan okunur. */
const say$ = (q) => document.querySelectorAll(q).length;
const EPOSTA = (document.querySelector('#iletisim a[href^="mailto:"]') || { textContent: '' }).textContent.trim();
class Sayfa {
  constructor(props) { this.props = props || {}; }
  setState(d) { Object.assign(this.state, typeof d === 'function' ? d(this.state) : d); if (this.baglar) this.ciz(); }
  ciz() {
    const v = this.renderVals();
    this.baglar.forEach((b) => {
      if (b.tur === 'olay') { b.fn = v[b.ad]; return; }
      const y = b.tur === 'oz' ? b.kalip.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => v[k]) : v[b.ad];
      if (y === b.son) return; const once = b.son; b.son = y;
      if (b.tur === 'yazi') b.el.textContent = y;
      else if (b.tur === 'goster') b.el.style.display = y ? 'contents' : 'none';
      else if (b.oz === 'style') { const e = new Set((once || '').split(';')); y.split(';').forEach((p) => { if (e.has(p)) return; const i = p.indexOf(':'); if (i > 0) b.el.style.setProperty(p.slice(0, i).trim(), p.slice(i + 1).trim()); }); }
      else if (b.oz === 'value') b.el.value = y;
      else b.el.setAttribute(b.oz, y);
    });
  }
  static baslat(Sinif) {
    const s = new Sinif({}), v = s.renderVals(), b = s.baglar = [], bul = (q) => document.querySelectorAll('[' + q + ']');
    bul('data-ref').forEach((el) => v[el.dataset.ref](el));
    [['tikla', 'click'], ['degis', 'input']].forEach(([ad, olay]) => bul('data-' + ad).forEach((el) => { const k = { tur: 'olay', ad: el.dataset[ad] }; b.push(k); el.addEventListener(olay, (e) => k.fn(e)); }));
    ['yazi', 'goster'].forEach((ad) => bul('data-' + ad).forEach((el) => b.push({ tur: ad, el, ad: el.dataset[ad] })));
    bul('data-bag').forEach((el) => Object.entries(JSON.parse(el.dataset.bag)).forEach(([oz, kalip]) => b.push({ tur: 'oz', el, oz, kalip })));
    s.ciz(); s.componentDidMount(); return s;
  }
}
