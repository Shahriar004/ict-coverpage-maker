const Counter = {
  base() {
    const config = window.SITE?.counter;

    return config?.namespace
      ? 'https://abacus.jasoncameron.dev'
      : null;
  },

  async hit(key, increment = false) {
    const base = this.base();

    if (!base) return null;

    const namespace = encodeURIComponent(
      window.SITE.counter.namespace
    );

    const action = increment ? 'hit' : 'get';
    const counterKey = encodeURIComponent(key);

    const url = `${base}/${action}/${namespace}/${counterKey}`;

    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 8000);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        cache: 'no-store'
      });

      if (response.status === 404) {
        return 0;
      }

      if (!response.ok) {
        return null;
      }

      const data = await response.json();

      return typeof data.value === 'number'
        ? data.value
        : null;

    } catch {
      return null;

    } finally {
      clearTimeout(timeout);
    }
  },

  show(id, value) {
    const element = document.getElementById(id);

    if (!element) return;

    element.textContent = value == null
      ? '–'
      : value.toLocaleString('en-US');
  },

  async init() {
    if (!this.base()) return;

    const stats = document.getElementById('stats');

    if (!stats) return;

    stats.hidden = false;

    let firstVisit = true;

    try {
      firstVisit = !sessionStorage.getItem('cpg-v');
      sessionStorage.setItem('cpg-v', '1');
    } catch {
      // Continue when browser storage is unavailable.
    }

    const [views, downloads] = await Promise.all([
      this.hit('views', firstVisit),
      this.hit('downloads')
    ]);

    this.show('cViews', views);
    this.show('cDl', downloads);
  },

  async download() {
    if (!this.base()) return;

    const downloads = await this.hit('downloads', true);

    this.show('cDl', downloads);
  }
};
