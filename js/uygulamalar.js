const GEC = {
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
const ADET = say$('.kusak .tel'), YARI = Math.floor(ADET / 2);
class Component extends Sayfa {
  constructor(p) { super(p); this.state = { sec: 0, oto: true, copied: false }; this.sKok = (el) => { this.kok = el; }; }
  componentDidMount() {
    this.mq = matchMedia('(prefers-reduced-motion: reduce)'); this.mqf = () => { if (this.mq.matches) this.setState({ oto: false }); }; this.mq.addEventListener('change', this.mqf); this.mqf();
    this.birak = acilis(this.kok, 650, () => hareketler(this.kok)); this.tm = setInterval(() => { if (this.state.oto) this.setState((s) => ({ sec: (s.sec + 1) % ADET })); }, 7000);
  }
  componentWillUnmount() { this.birak && this.birak(); clearInterval(this.tm); this.mq.removeEventListener('change', this.mqf); }
  renderVals() {
    const s = this.state, v = {
      ds: String(s.sec), dk: '', rKok: this.sKok, otoLabel: s.oto ? 'Geçişi durdur' : 'Kendiliğinden geçsin', oto: () => this.setState((q) => ({ oto: !q.oto })),
      copyLabel: this.state.copied ? 'Kopyalandı' : 'Adresi kopyala',
      copy: () => { try { navigator.clipboard.writeText(EPOSTA).then(() => this.setState({ copied: true }), () => {}); } catch (e) {} }
    }, yer = [];
    for (let i = 0; i < ADET; i++) {
      const f = ((i - s.sec + ADET + YARI) % ADET) - YARI, a = f === 0, o = this.onceki ? this.onceki[i] : f; yer.push(f);
      v['p' + i] = a; v['g' + i] = () => this.setState({ sec: i, oto: false });
      v['a' + i] = Math.abs(f - o) > YARI ? 'none' : 'transform .7s cubic-bezier(.3,.9,.3,1)';
      v['t' + i] = 'translateX(calc(-50% + var(--adim) * ' + f + ')) translateY(' + (a ? 0 : 46) + 'px) scale(' + (a ? 1 : .8) + ')';
      v['z' + i] = 10 - Math.abs(f); v['c' + i] = a ? 'var(--vur)' : 'transparent'; v['w' + i] = a ? 700 : 500;
    }
    this.onceki = yer; return v;
  }
}

Sayfa.baslat(Component);
