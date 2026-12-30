/* Görseller 3B sahneden üretildi. Karar, kameranın gri görüntüsündeki piksellerden hesaplanır. */
const VR = { sahne: 'sahne', kam: 'kam', mas: 'mas', ust: 'ust' };

const CW = 132, CH = 264, CX = 66, TABAN = 254.5, TAM = 210.4, ESIK = 205, PX = 156.8, ADIM = 196, ORTA = 588, ITICI = 999;
const sahneY = (z) => 290 - (z - 1) * .9962 * PX;
let VARLIK = null;
function yukle() {
  if (VARLIK) return VARLIK;
  const al = (id) => fetch(GORSEL_VERI[id]).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => createImageBitmap(b));
  VARLIK = Promise.all([al(VR.sahne), al(VR.kam), al(VR.mas), al(VR.ust)]).then(([sahne, kam, mas, ust]) => {
    const g = { ust }, kes = (im, x, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, 0, w, h, 0, 0, w, h); return c; };
    ['a', 'b', 'c', 'd', 'e', 'y', 't'].forEach((t, n) => {
      g['ort_' + t] = kes(sahne, 392 * n, 392, 1160); g['ark_' + t] = kes(sahne, 392 * (n + 8), 392, 1160); g['kam_' + t] = kes(kam, 264 * n, 264, 528);
      const c = kes(sahne, 392 * n, 392, 1160), x = c.getContext('2d'); x.globalCompositeOperation = 'destination-in'; x.drawImage(mas, 196 * n, 0, 196, 580, 0, 0, 392, 1160); g['kes_' + t] = c;
    });
    g.ort_bos = kes(sahne, 392 * 7, 392, 1160); return g;
  });
  return VARLIK;
}
function olc(img) {
  const d = img.data, L = new Uint8Array(CW * CH);
  for (let i = 0; i < L.length; i++) L[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114;
  const prof = new Float32Array(CH);
  for (let y = 0; y < CH; y++) { let t = 0; for (let x = CX - 5; x < CX + 5; x++) t += L[y * CW + x]; prof[y] = t / 10; }
  let ys = CH - 14;
  for (let y = 46; y < CH - 20; y++) { let tamam = true; for (let k = 0; k < 9; k++) if (prof[y + k] > ESIK) { tamam = false; break; } if (tamam) { ys = y; break; } }
  let koyu = 0; for (let y = 6; y < 40; y++) for (let x = CX - 24; x < CX + 24; x++) if (L[y * CW + x] < 60) koyu++;
  const n = []; for (let x = CX - 13; x <= CX + 13; x += 2) for (let y = 2; y < 40; y++) if (L[y * CW + x] < 90) { n.push([x, y]); break; }
  let sx = 0, sy = 0, sxx = 0, sxy = 0; n.forEach((p) => { sx += p[0]; sy += p[1]; sxx += p[0] * p[0]; sxy += p[0] * p[1]; });
  const m = n.length > 3 ? (n.length * sxy - sx * sy) / (n.length * sxx - sx * sx) : 0, b = n.length ? (sy - m * sx) / n.length : 0;
  return { L, prof, ys, seviye: Math.round((TABAN - ys) / TAM * 100), kapak: koyu > 500, aci: Math.round(Math.atan(m) * 180 / Math.PI), n, m, b };
}
function karar(o, min) { return !o.kapak ? 'Kapak yok' : Math.abs(o.aci) > 3 ? 'Kapak eğik' : o.seviye < min ? 'Seviye düşük' : ''; }
class Hat {
  constructor(ayar) {
    this.a = ayar; this.min = 85; this.run = true; this.s = 0; this.i0 = 0; this.yuva = []; this.sayac = 0; this.flash = 0; this.gecmis = []; this.ciz = true;
    this.cam = document.createElement('canvas'); this.cam.width = CW; this.cam.height = CH; this.cc = this.cam.getContext('2d', { willReadFrequently: true });
    yukle().then((g) => { this.g = g; this.kur(); }, () => {});
  }
  yeni() { const i = this.sayac++, h = [0, 0, 0, 1, 0, 0, 3, 0, 0, 0, 2, 0][i % 12], s = h === 1 ? 'de' : h === 2 ? 'y' : h === 3 ? 't' : 'abc'; return { tip: s[(Math.random() * s.length) | 0], o: null, neden: '', at: -1 }; }
  kur() { for (let k = 0; k < 9; k++) { const b = this.yeni(); if (k < 4) b.tip = 'abcb'[k]; this.yuva.push(b); } this.s = 1; for (let k = 0; k < 4; k++) if (this.x(k) >= ORTA) this.denetle(this.yuva[k]); this.ciz = true; }
  x(k) { return ORTA + 3 * ADIM - 14 + this.s - k * ADIM; }
  hata(h) { const b = this.yuva.find((q, k) => !q.o && this.x(k) < ORTA - 40); if (b) b.tip = h === 1 ? 'e' : h === 2 ? 'y' : 't'; }
  denetle(b) {
    const c = this.cc; c.filter = 'none'; c.drawImage(this.g['kam_' + b.tip], 0, 0, CW, CH);
    const img = c.getImageData(0, 0, CW, CH), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const g = d[i + 1] * .35 + d[i + 2] * .65 + (Math.random() - .5) * 8; /* mavi filtre: kehribar sıvı koyu çıkar */ d[i] = d[i + 1] = d[i + 2] = g; }
    c.putImageData(img, 0, 0); b.o = olc(img); b.neden = karar(b.o, this.min);
    this.gecmis.push({ v: b.o.seviye, n: b.neden }); if (this.gecmis.length > 28) this.gecmis.shift();
    this.flash = 1; this.a.sonuc && this.a.sonuc(b, this);
  }
  kare(el, dt) {
    if (!el) return; const W = el.clientWidth, H = el.clientHeight, r = Math.min(2, window.devicePixelRatio || 1); if (!W || !H) return;
    const key = W + 'x' + H + 'x' + r; if (key !== this.key) { this.key = key; el.width = W * r; el.height = H * r; this.ciz = true; }
    const c = el.getContext('2d'); if (!this.g) return;
    if (!this.run && !this.ciz) return; this.ciz = false; const g = this.g, k = H / 580, v = this.run ? (this.a.hiz || 92) * dt : 0, once = this.s; this.s += v; this.flash = Math.max(0, this.flash - dt * 4);
    this.yuva.forEach((b, i) => {
      const x = this.x(i); if (!b.o && x >= ORTA && x - v < ORTA + .001) this.denetle(b);
      if (b.neden && b.at < 0 && x >= ITICI) b.at = 0; if (b.at >= 0 && this.run) b.at += dt;
    });
    if (this.s >= ADIM) { this.s -= ADIM; this.yuva.shift(); this.yuva.push(this.yeni()); }
    c.setTransform(k * r, 0, 0, k * r, 0, 0); const sol = W / k / 2 - ORTA; c.translate(sol, 0); c.imageSmoothingQuality = 'high';
    const kare = (img, x) => c.drawImage(img, Math.round((x - 98) * 2) / 2, 0, 196.8, 580);
    this.yuva.forEach((b, i) => kare(b.at >= 0 ? g.ort_bos : g['ort_' + b.tip], this.x(i)));
    this.yuva.forEach((b, i) => {
      if (b.at < 0 || b.at > 1) return; const t = b.at, geri = Math.min(1, t / .28), dus = Math.max(0, t - .3), x = this.x(i);
      c.save(); c.beginPath(); c.rect(x - 160, 0, 320, 440); c.clip(); c.translate(x, 446 - 13 * geri + dus * dus * 900); c.rotate(dus * .5); c.filter = 'brightness(' + (1 - geri * .45).toFixed(2) + ')'; c.drawImage(g['kes_' + b.tip], -98, -446, 196, 580); c.restore();
    });
    c.save(); c.beginPath(); c.rect(ORTA - 205, 30, 410, 415); c.clip(); this.yuva.forEach((b, i) => { const x = this.x(i); if (Math.abs(x - ORTA) < 320) kare(g['ark_' + b.tip], x); });
    if (this.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + this.flash * .5 + ')'; c.fillRect(ORTA - 205, 30, 410, 415); }
    const ym = sahneY(this.min / 50); c.setLineDash([6, 5]); c.lineWidth = 1.2; c.strokeStyle = 'rgba(20,24,27,.75)'; c.beginPath(); c.moveTo(ORTA - 190, ym); c.lineTo(ORTA + 190, ym); c.stroke(); c.setLineDash([]); c.restore();
    c.drawImage(g.ust, 0, 0, 1176, 580);
    this.yuva.forEach((b, i) => { if (b.o && b.at < 0) this.etiket(c, b, this.x(i)); });
  }
  etiket(c, b, x) {
    const ng = b.neden, renk = ng ? '#FF6A5C' : '#35D08F', ic = Math.abs(x - ORTA) < 130, y = sahneY(b.o.seviye / 50), cizgi = ng ? '#E0301E' : ic ? '#0B8A58' : renk;
    c.strokeStyle = cizgi; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 46, y); c.lineTo(x + 46, y); c.moveTo(x - 46, y - 5); c.lineTo(x - 46, y + 5); c.moveTo(x + 46, y - 5); c.lineTo(x + 46, y + 5); c.stroke();
    const yazi = ng ? b.neden + (ng === 'Kapak eğik' ? ' ' + Math.abs(b.o.aci) + '°' : ng === 'Seviye düşük' ? ' %' + b.o.seviye : '') : 'Uygun %' + b.o.seviye;
    c.font = '600 13px Archivo, system-ui, sans-serif'; const w = c.measureText(yazi).width + 30, yy = 474; c.fillStyle = 'rgba(13,16,18,.86)'; c.fillRect(x - w / 2, yy, w, 26); c.fillStyle = renk; c.fillRect(x - w / 2, yy, w, 2); c.beginPath(); c.arc(x - w / 2 + 12, yy + 14, 3.5, 0, 7); c.fill();
    c.fillStyle = '#FFFFFF'; c.textBaseline = 'middle'; c.fillText(yazi, x - w / 2 + 21, yy + 14.5);
  }
}
function adimlar(ref, b, min, cam) {
  const o = b.o, S = 2, W = CW * S, H = CH * S, Y = '#0B7A50', K = '#C2261C', renk = b.neden ? K : Y, yaz = (c, t, x, y, a) => { c.font = '600 17px Archivo, system-ui, sans-serif'; c.textAlign = a || 'left'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
  const g = (k) => { const el = ref[k]; if (!el) return null; if (el.width !== W) { el.width = W; el.height = H; } const c = el.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.setLineDash([]); c.drawImage(cam, 0, 0, W, H); return c; };
  g('k1'); const ym = TABAN - min / 100 * TAM;
  let c = g('k2');
  if (c) {
    c.fillStyle = 'rgba(255,255,255,.72)'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(23,111,128,.35)'; c.lineWidth = 20; c.beginPath(); c.moveTo(CX * S, 92); c.lineTo(CX * S, H - 30); c.stroke();
    const px = (v) => 16 + v / 255 * (W - 32); c.setLineDash([6, 6]); c.lineWidth = 1.5; c.strokeStyle = '#6B7B82'; c.beginPath(); c.moveTo(px(ESIK), 0); c.lineTo(px(ESIK), H); c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#14181B'; c.lineWidth = 2.4; c.beginPath(); for (let y = 46; y < CH - 14; y++) c[y === 46 ? 'moveTo' : 'lineTo'](px(o.prof[y]), y * S); c.stroke();
    c.fillStyle = '#176F80'; c.beginPath(); c.arc(px(ESIK), o.ys * S, 7, 0, 7); c.fill();
  }
  c = g('k3');
  if (c) {
    const z = 5.2, x0 = CX - W / z / 2; c.imageSmoothingEnabled = true; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H); c.drawImage(cam, x0, 0, W / z, H / z, 0, 0, W, H); const X = (x) => (x + .5 - x0) * z, Q = (y) => y * z;
    if (o.kapak) { c.strokeStyle = '#19B7CF'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, Q(o.m * (x0) + o.b)); c.lineTo(W, Q(o.m * (x0 + W / z) + o.b)); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#E0480C'; o.n.forEach((p) => { const a = X(p[0]), q = Q(p[1]); c.beginPath(); c.moveTo(a - 5, q); c.lineTo(a + 5, q); c.moveTo(a, q - 5); c.lineTo(a, q + 5); c.stroke(); }); }
    else { c.strokeStyle = K; c.lineWidth = 2.5; c.setLineDash([10, 7]); c.strokeRect(X(CX - 20), Q(9), 40 * z, 30 * z); }
  }
  c = g('k4');
  if (c) {
    c.lineWidth = 2; c.strokeStyle = o.kapak && Math.abs(o.aci) <= 3 ? Y : K; c.strokeRect((CX - 26) * S, 4 * S, 52 * S, 40 * S); c.setLineDash([7, 6]); c.strokeStyle = '#14181B'; c.beginPath(); c.moveTo(8, ym * S); c.lineTo(W - 8, ym * S); c.stroke(); c.setLineDash([]);
    c.strokeStyle = o.seviye < min ? K : Y; c.lineWidth = 3; c.beginPath(); c.moveTo(20, o.ys * S); c.lineTo(W - 20, o.ys * S); c.stroke(); c.fillStyle = renk; c.fillRect(0, H - 34, W, 34); c.fillStyle = '#FFFFFF'; yaz(c, b.neden || 'Uygun', W / 2, H - 16, 'center');
  }
}
function grafik(el, gec, min) {
  if (!el) return; const W = el.clientWidth, H = el.clientHeight, r = Math.min(2, window.devicePixelRatio || 1); if (!W) return; el.width = W * r; el.height = H * r; const c = el.getContext('2d'); c.scale(r, r);
  const n = 28, a = (W - 92) / n, Y = (v) => H - 10 - (v - 55) / 45 * (H - 20); c.fillStyle = '#C9D1D4'; c.fillRect(0, H - 9, W - 84, 1);
  gec.forEach((q, i) => { const x = (n - gec.length + i) * a; c.fillStyle = q.n ? '#C2261C' : '#176F80'; const y = Y(q.v); c.fillRect(x + 1, y, Math.max(3, a - 5), H - 10 - y); });
  c.setLineDash([5, 4]); c.strokeStyle = '#14181B'; c.beginPath(); c.moveTo(0, Y(min) + .5); c.lineTo(W - 80, Y(min) + .5); c.stroke(); c.fillStyle = '#14181B'; c.font = '600 14px Archivo, system-ui, sans-serif'; c.textBaseline = 'middle'; c.fillText('Sınır %' + min, W - 74, Y(min));
}
const GEC = {
  sahne: [[{ opacity: .25 }, { opacity: 1 }], 1100],
  nokta: [[{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 420],
  baslik: [[{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(34px)' }, { clipPath: 'inset(-10% -5% -20% -5%)', transform: 'none' }], 1000],
  yuksel: [[{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], 800],
  pano: [[{ clipPath: 'inset(14% 7% 14% 7% round 12px)', transform: 'translateY(36px)' }, { clipPath: 'inset(0 0 0 0 round 12px)', transform: 'none' }], 1200],
  cizgi: [[{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 900]
};
/* Görünür alana giren ögeyi bir kez canlandırır; hareket azaltma açıksa hiçbir şey yapmaz. */
function hareketler(kok, gir) {
  if (!kok || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const io = new IntersectionObserver((l) => l.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target); const g = GEC[e.target.dataset.g]; if (gir) gir(e.target);
    if (g) e.target.animate(g[0], { duration: g[1], delay: Number(e.target.dataset.d || 0), easing: 'cubic-bezier(.2,.7,.15,1)', fill: 'backwards' });
  }), { threshold: 0, rootMargin: '0px 0px -6% 0px' });
  kok.querySelectorAll('[data-g]').forEach((x) => io.observe(x)); return () => io.disconnect();
}
/* Açılış: adın dolum seviyesi, sayfadaki görsellerin gerçek yüklenme oranıdır. */
function acilis(kok, enAz, bitti) {
  const p = kok && kok.querySelector('.perde'); let raf = 0, birak = null, son = false;
  const ac = () => { if (!son) { son = true; birak = bitti(); } };
  if (!p || matchMedia('(prefers-reduced-motion: reduce)').matches) { ac(); return () => birak && birak(); }
  const bekle = [...kok.querySelectorAll('img')].filter((i) => i.loading !== 'lazy').map((i) => i.complete ? null : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }));
  bekle.push(document.fonts && document.fonts.ready); if (typeof yukle === 'function') bekle.push(yukle());
  let hazir = 0; const say = () => { hazir++; }; bekle.forEach((b) => Promise.resolve(b).then(say, say));
  const dolu = p.querySelector('.dolu'), cizgi = p.querySelector('.cizgi'), oran = p.querySelector('.oran'), [ust, alt] = p.children, t0 = performance.now(); let v = 0, once = t0;
  const kare = (t) => {
    const g = t - t0, dt = Math.min(50, t - once); once = t; const z = Math.min(1, g / enAz), hedef = g > 5000 ? 1 : Math.min(z * z * (3 - 2 * z), hazir / bekle.length);
    v += (hedef - v) * (1 - Math.exp(-dt / 70)); if (hedef === 1 && v > .995) v = 1;
    dolu.style.clipPath = 'inset(' + (100 - v * 100) + '% -1em 0 -1em)'; cizgi.style.top = (100 - v * 100) + '%'; oran.textContent = '%' + Math.round(v * 100);
    if (v < 1) { raf = requestAnimationFrame(kare); return; }
    const e = 'cubic-bezier(.7,0,.2,1)', ay = { fill: 'forwards', easing: e };
    cizgi.animate([{ transform: 'none' }, { transform: 'scaleX(6)' }], { ...ay, duration: 420 }); oran.animate([{ opacity: 1 }, { opacity: 0 }], { ...ay, duration: 140 });
    p.querySelector('.ad').animate([{ opacity: 1 }, { opacity: 0 }], { ...ay, duration: 260, delay: 380 });
    ust.animate([{ transform: 'none' }, { transform: 'translateY(-101%)' }], { ...ay, duration: 640, delay: 420 });
    alt.animate([{ transform: 'none' }, { transform: 'translateY(101%)' }], { ...ay, duration: 640, delay: 420 }).onfinish = () => { p.style.display = 'none'; };
    raf = setTimeout(ac, 640);
  };
  raf = requestAnimationFrame(kare);
  return () => { cancelAnimationFrame(raf); clearTimeout(raf); son = true; birak && birak(); };
}
const TEST = Number((document.querySelector('[data-yazi="sayi"]') || {}).textContent) || 0, VITRIN = say$('.urun .sah'), KART = say$('.serit .kart');
const OLCUM = [...document.querySelectorAll('.urun .sah')].findIndex((e) => e.querySelector('.olc')); /* yoksa -1 */
class Component extends Sayfa {
  constructor(p) { super(p); this.state = { run: true, copied: false, say: TEST, on: 3, sc: 0, kar: 0, kac: 2 }; this.b = 1; this.faz = 0; this.sIsk = (el) => { this.isk = el; }; this.sSah = (el) => { this.sah = el; }; this.sKay = (el) => { this.kay = el; }; this.sSer = (el) => { this.ser = el; }; this.sCub = (el) => { this.cub = el; }; this.sKok = (el) => { this.kok = el; }; this.set = (el) => { this.el = el; }; }
  componentDidMount() {
    this.hat = new Hat({ hiz: 80 });
    this.mq = matchMedia('(prefers-reduced-motion: reduce)'); this.mqf = () => { if (this.mq.matches) this.setState({ run: false }); }; this.mq.addEventListener('change', this.mqf); this.mqf();
    this.sahne(); this.birak = acilis(this.kok, 1300, () => { this.t0 = performance.now(); return hareketler(this.kok, (el) => { if (el.tagName === 'DIV' && el.querySelector('dd [data-yazi="sayi"]')) this.say(); }); });
    let once = 0; const don = (t) => { this.raf = requestAnimationFrame(don); const dt = Math.min(.05, (t - once) / 1000 || 0); once = t; this.ayir(t, dt); this.hat.run = this.state.run; if (this.state.sc === OLCUM) this.hat.kare(this.el, dt); this.serKare(t); this.menu(); this.isikKare(t); }; this.serBas(); this.isikBas(); this.raf = requestAnimationFrame(don);
  }
  componentWillUnmount() { if (this.sah && this.olay) Object.keys(this.olay).forEach((k) => this.sah.removeEventListener(k, this.olay[k])); cancelAnimationFrame(this.raf); this.birak && this.birak(); this.mq.removeEventListener('change', this.mqf); }
  /* Kod ile ürünü ayıran çizgi: imleci izler, imleç yokken projeleri sırayla gösterir. */
  sahne() {
    const el = this.sah; if (!el) return;
    const yer = (e) => { const k = el.getBoundingClientRect(); this.imlec = Math.max(.02, Math.min(.98, (e.clientX - k.left) / k.width)); };
    this.olay = { pointermove: yer, pointerdown: yer, pointerleave: () => { this.imlec = null; this.t0 = performance.now() - 2600; }, pointercancel: () => { this.imlec = null; } };
    Object.keys(this.olay).forEach((k) => el.addEventListener(k, this.olay[k]));
  }
  gec(i) { if (this.mq.matches || !this.state.run) { this.setState({ sc: i }); return; } this.sira = i; this.imlec = null; }
  ayir(t, dt) {
    const el = this.sah; if (!el) return; const dur = this.state.sc === OLCUM ? .3 : el.clientWidth < 600 ? .36 : .43; let h;
    if (this.sira != null) { h = 1.02; if (this.b > .99) { this.setState({ sc: this.sira }); this.sira = null; this.t0 = t; } }
    else if (this.imlec != null) h = this.imlec;
    else if (!this.state.run) h = dur;
    else if (!this.t0 || t - this.t0 < 550) h = 1.02;
    else { h = dur; if (VITRIN > 1 && t - this.t0 > 8500) this.sira = (this.state.sc + 1) % VITRIN; }
    this.b += (h - this.b) * (1 - Math.exp(-dt * (this.imlec != null ? 14 : 3.6))); if (this.b > 1) this.b = 1;
    el.style.setProperty('--b', (this.b * 100).toFixed(2) + '%');
  }
  say() { const b = performance.now(), ad = () => { const v = Math.min(1, (performance.now() - b) / 1300); this.setState({ say: Math.round(TEST * (1 - Math.pow(1 - v, 3))) }); if (v < 1) setTimeout(ad, 30); }; ad(); }
  /* Uygulama kaydırıcısı: üstteki çubuk, alttaki iki kartın yerini gösterir. */
  serBas() {
    const el = this.kay; if (!el || !this.ser) return; this.dk = performance.now(); this.elle = false;
    this.kOlay = { pointerenter: () => { this.ust = true; }, pointerleave: () => { this.ust = false; this.dk = performance.now(); }, focusin: () => { this.elle = true; }, pointerdown: () => { this.elle = true; }, wheel: (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) this.elle = true; } };
    Object.keys(this.kOlay).forEach((k) => el.addEventListener(k, this.kOlay[k], { passive: true }));
  }
  adimi() { const k = this.ser.children; return k[1] ? k[1].offsetLeft - k[0].offsetLeft : this.ser.clientWidth; }
  kaydir(i) { const s = this.ser, son = Math.round((s.scrollWidth - s.clientWidth) / this.adimi()); s.scrollTo({ left: (i > son ? 0 : i < 0 ? son : i) * this.adimi(), behavior: this.mq.matches ? 'auto' : 'smooth' }); this.dk = performance.now(); }
  /* Girişteki ışık: her cam yivi arkadaki renk alanından kendi dilimini büker, alan yavaşça kayar. */
  isikBas() {
    const el = this.isk; if (!el || this.mq.matches || innerWidth < 900) return;
    const im = new Image(); im.onload = () => { if (!this.isk) return; el.width = 1100; el.height = 250; this.alan = im;
      const yv = document.createElement('canvas'); yv.width = 1100; yv.height = 1; const c = yv.getContext('2d'), b = 1100 / 46; this.sx = [];
      for (let x = 0; x < 1100; x++) { const k = Math.floor(x / b), f = (x / b - k) * 2 - 1; this.sx.push(k * b + b / 2 + Math.sign(f) * Math.pow(Math.abs(f), 1.6) * b * 2.34); const g = -.16 * Math.pow(Math.abs(f), 3) + .09 * Math.exp(-Math.pow((f + .62) / .16, 2)); c.fillStyle = g < 0 ? 'rgba(4,5,18,' + -g + ')' : 'rgba(255,240,225,' + g + ')'; c.fillRect(x, 0, 1, 1); }
      this.yiv = yv; }; im.src = 'gorseller/isik-alan.webp';
  }
  isikKare(t) {
    if (!this.alan || !this.state.run || t - (this.it || 0) < 40) return; this.it = t; if (this.isk.getBoundingClientRect().bottom < 0) return;
    const c = this.isk.getContext('2d'), s = t / 1000, dx = Math.sin(s * .23) * 46, sy = 1.16, h = 500 / sy, im = this.alan; this.iz0 = this.iz0 || t;
    for (let x = 0; x < 1100; x += 2) { const u = this.sx[x], q = Math.max(0, Math.min(1097, u + dx + Math.sin(s * .31 + u * .006) * 22)), y = (500 - h) * (.5 + .5 * Math.sin(s * .19 + u * .0035)); c.drawImage(im, q, y, 2, h, x, 0, 2, 250); }
    c.drawImage(this.yiv, 0, 0, 1100, 250); this.isk.style.opacity = Math.min(1, (t - this.iz0) / 900);
  }
  /* Üst menü, altından geçen bölümün rengini alır. */
  menu() {
    const m = this.kok && this.kok.querySelector('.sabit'); if (!m) return; const y = m.getBoundingClientRect().bottom - 4;
    const b = [...this.kok.querySelectorAll('[data-bant]')].find((e) => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; }), ic = !b || b.classList.contains('ust');
    if (ic) { if (this.mb) { this.mb = null; ['background-color', 'color', '--dug', '--dy', '--ua', 'transition', 'box-shadow'].forEach((k) => m.style.removeProperty(k)); } return; }
    const g = getComputedStyle(b), z = g.backgroundColor + g.color; if (z === this.mb) return; this.mb = z;
    m.style.backgroundColor = g.backgroundColor; m.style.color = g.color; m.style.setProperty('--dug', g.color); m.style.setProperty('--dy', g.backgroundColor); m.style.setProperty('--ua', g.color); m.style.transition = 'none'; m.style.boxShadow = 'none';
  }
  serKare(t) {
    const s = this.ser; if (!s || !s.scrollWidth) return; const w = s.clientWidth / s.scrollWidth, x = s.scrollLeft / s.scrollWidth, im = x.toFixed(4) + w.toFixed(4);
    if (im !== this.im) { this.im = im; this.cub.style.width = w * 100 + '%'; this.cub.style.left = x * 100 + '%'; const i = Math.round(s.scrollLeft / this.adimi()), n = Math.max(1, Math.round(s.clientWidth / this.adimi())); if (i !== this.state.kar || n !== this.state.kac) this.setState({ kar: i, kac: n }); }
    if (this.state.run && !this.ust && !this.elle && t - this.dk > 5500) { const r = s.getBoundingClientRect(); if (r.top < innerHeight * .8 && r.bottom > innerHeight * .2) this.kaydir(this.state.kar + 1); else this.dk = t; }
  }
  renderVals() {
    const s = this.state;
    const u = {};
    for (let i = 0; i < KART; i++) { const a = i >= s.kar && i < s.kar + s.kac; u['k' + i] = () => this.kaydir(Math.min(i, Math.max(0, KART - s.kac))); u['kb' + i] = a ? 'true' : 'false'; u['ko' + i] = a ? 1 : .62; }
    for (let i = 0; i < VITRIN; i++) { const a = s.sc === i; u['o' + i] = a ? 1 : 0; u['b' + i] = a ? 'true' : 'false'; u['r' + i] = a ? 'var(--uy)' : 'var(--ua)'; u['c' + i] = a ? 'var(--ayr)' : 'transparent'; u['s' + i] = () => this.gec(i); }
    return { ...u, rIsk: this.sIsk, dr: s.run ? '1' : '0', ds: String(s.sc), dk: String(s.kar), rSah: this.sSah, rKay: this.sKay, rSer: this.sSer, rCub: this.sCub, geri: () => this.kaydir(s.kar - 1), ileri: () => this.kaydir(s.kar + 1), rKok: this.sKok, sayi: s.say, rOlc: this.set, oyna: s.run ? 'running' : 'paused', dur: () => this.setState((q) => ({ run: !q.run })), durYaz: s.run ? 'Hareketi durdur' : 'Hareketi başlat',
      copyLabel: this.state.copied ? 'Kopyalandı' : 'Adresi kopyala',
      copy: () => { try { navigator.clipboard.writeText(EPOSTA).then(() => this.setState({ copied: true }), () => {}); } catch (e) {} }
    };
  }
}

Sayfa.baslat(Component);
