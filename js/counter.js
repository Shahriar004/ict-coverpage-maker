/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   Website Statistics
========================================== */

const Counter = {

  initialized: false,
  pending: null,

  sessionKey: 'cpg-v',
  cacheKey: 'baust-ict-statistics',

  base() {
    return (
      window.SITE?.counter?.endpoint ||
      'https://abacus.jasoncameron.dev'
    ).replace(/\/+$/, '');
  },

  namespace() {
    return window.SITE?.counter?.namespace ||
      'baust-ict-cover-page-generator';
  },

  readCache() {
    try {
      return JSON.parse(
        localStorage.getItem(this.cacheKey) || '{}'
      ) || {};
    } catch {
      return {};
    }
  },

  writeCache(key, value) {
    try {
      const cache = this.readCache();

      cache[key] = value;

      localStorage.setItem(
        this.cacheKey,
        JSON.stringify(cache)
      );
    } catch {
      // Storage unavailable.
    }
  },

  async hit(key, increment = false) {

    const action = increment ? 'hit' : 'get';

    const url =
      `${this.base()}/${action}/` +
      `${encodeURIComponent(this.namespace())}/` +
      `${encodeURIComponent(key)}`;

    const controller = new AbortController();

    const timer = setTimeout(
      () => controller.abort(),
      15000
    );

    try {

      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}`
        );
      }

      const result = await response.json();

      if (
        result.value === null ||
        result.value === undefined ||
        result.value === ''
      ) {
        throw new Error('Invalid counter value');
      }

      const value = Number(result.value);

      if (
        !Number.isSafeInteger(value) ||
        value < 0
      ) {
        throw new Error('Invalid counter value');
      }

      this.writeCache(key, value);

      return value;

    } catch (error) {

      console.warn(
        `Statistics error (${key}):`,
        error
      );

      return null;

    } finally {

      clearTimeout(timer);

    }
  },

  show(id, value, cached = false) {

    const element = document.getElementById(id);

    if (!element) return;

    if (
      value === null ||
      value === undefined
    ) {

      element.textContent = '—';

      element.title =
        'Statistics temporarily unavailable';

      return;
    }

    element.textContent =
      value.toLocaleString('en-US');

    if (cached) {
      element.title =
        'Last available count; live update unavailable';
    } else {
      element.removeAttribute('title');
    }
  },

  init() {

    if (this.initialized) {
      return this.pending;
    }

    this.initialized = true;

    this.pending = this.load();

    return this.pending;
  },

  async load() {

    const stats = document.getElementById('stats');

    if (!stats) return;

    stats.hidden = false;

    const cache = this.readCache();

    this.show('cViews', cache.views, true);
    this.show('cDl', cache.downloads, true);

    let firstVisit = true;

    try {
      firstVisit =
        !sessionStorage.getItem(this.sessionKey);
    } catch {
      // Session storage unavailable.
    }

    const [views, downloads] = await Promise.all([

      this.hit('views', firstVisit),

      this.hit('downloads')

    ]);

    if (views !== null && firstVisit) {

      try {

        sessionStorage.setItem(
          this.sessionKey,
          '1'
        );

      } catch {
        // Session storage unavailable.
      }
    }

    this.show(
      'cViews',
      views ?? cache.views,
      views === null
    );

    this.show(
      'cDl',
      downloads ?? cache.downloads,
      downloads === null
    );
  },

  async download() {

    await this.init();

    const value = await this.hit(
      'downloads',
      true
    );

    if (value !== null) {

      this.show('cDl', value);

    } else {

      const cache = this.readCache();

      this.show(
        'cDl',
        cache.downloads,
        true
      );
    }
  }
};


/* ==========================================
   Independent Initialization
========================================== */

function startStatistics() {

  Counter.init().catch(error => {

    console.warn(
      'Statistics initialization failed:',
      error
    );

  });
}

if (document.readyState === 'loading') {

  document.addEventListener(
    'DOMContentLoaded',
    startStatistics,
    { once: true }
  );

} else {

  startStatistics();

}
