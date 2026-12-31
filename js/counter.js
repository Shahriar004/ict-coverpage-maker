/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   Website Statistics
========================================== */

const Counter = {

  initialized: false,

  sessionKey: 'cpg-v',

  pending: null,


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


  async hit(key, increment = false) {

    const action = increment ? 'hit' : 'get';

    const url = `${this.base()}/${action}/${
      encodeURIComponent(this.namespace())
    }/${encodeURIComponent(key)}`;

    const controller = new AbortController();

    const timeout = setTimeout(() => {

      controller.abort();

    }, 12000);

    try {

      const response = await fetch(url, {

        method: 'GET',

        cache: 'no-store',

        signal: controller.signal

      });

      if (!response.ok) {

        throw new Error(
          `Counter API: HTTP ${response.status}`
        );

      }

      const result = await response.json();

      if (
        result.value === null ||
        result.value === undefined ||
        result.value === ''
      ) {

        return null;

      }

      const value = Number(result.value);

      return Number.isSafeInteger(value) && value >= 0
        ? value
        : null;

    } catch (error) {

      console.warn(
        `Counter error (${key}):`,
        error
      );

      return null;

    } finally {

      clearTimeout(timeout);

    }

  },


  show(id, value) {

    const element = document.getElementById(id);

    if (!element) return;

    if (value === null || value === undefined) {

      element.textContent = '—';

      element.title =
        'Statistics temporarily unavailable';

      return;

    }

    element.textContent =
      value.toLocaleString('en-US');

    element.removeAttribute('title');

  },


  init() {

    if (this.initialized) {

      return this.pending || Promise.resolve();

    }

    this.initialized = true;

    this.pending = this.load();

    return this.pending;

  },


  async load() {

    const stats = document.getElementById('stats');

    if (!stats) return;

    stats.hidden = false;

    let firstVisit = true;

    try {

      firstVisit =
        !sessionStorage.getItem(this.sessionKey);

    } catch {

      // Continue without session storage.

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

        // Continue without session storage.

      }

    }

    this.show('cViews', views);

    this.show('cDl', downloads);

  },


  async download() {

    await this.init();

    const value = await this.hit(
      'downloads',
      true
    );

    if (value !== null) {

      this.show('cDl', value);

    }

  }

};


/* Independent initialization */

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
