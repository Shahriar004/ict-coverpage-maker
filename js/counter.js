// Anonymous visit/download counter using the free Abacus API (no account or key needed).
// Only counter numbers are sent; no form data ever leaves the browser.
const Counter = {
  base() { const c = (window.SITE || {}).counter; return c && c.namespace ? 'https://abacus.jasoncameron.dev' : null; },
  async hit(key, up) {
    const b = this.base(); if (!b) return null;
    try {
      const r = await fetch(`${b}/${up ? 'hit' : 'get'}/${window.SITE.counter.namespace}/${key}`);
      if (r.status === 404) return 0;               // counter not created yet
      if (!r.ok) return null;
      const j = await r.json();
      return typeof j.value === 'number' ? j.value : null;
    } catch (e) { return null; }
  },
  show(id, n) { document.getElementById(id).textContent = n == null ? '–' : n.toLocaleString('en-US'); },
  async init() {
    if (!this.base()) return;
    document.getElementById('stats').hidden = false;
    let first = true; try { first = !sessionStorage.getItem('cpg-v'); sessionStorage.setItem('cpg-v', '1'); } catch (e) {}
    this.show('cViews', await this.hit('views', first));
    this.show('cDl', await this.hit('downloads', false));
  },
  async download() { if (this.base()) this.show('cDl', await this.hit('downloads', true)); }
};
