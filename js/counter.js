/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   Website Statistics
========================================== */

const Counter = {

  initialized: false,

  sessionKey: 'cpg-v',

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

    const namespace =
      encodeURIComponent(this.namespace());

    const counterKey =
      encodeURIComponent(key);

    const url =
      `${this.base()}/${action}/${namespace}/${counterKey}`;

    const controller = new AbortController();

    const timeout = setTimeout(() => {

      controller.abort();

    }, 12000);

    try {

      const response = await fetch(url, {

        method: 'GET',

        signal: controller.signal,

        cache: 'no-store'

      });

      if (response.status === 404 && !increment) {

        return 0;

      }

      if (!response.ok) {

        throw new Error(
          `Counter API error: ${response.status}`
        );

      }

      const data = await response.json();

      if (
        data.value === null ||
        data.value === undefined ||
        data.value === ''
      ) {

        return null;

      }

      const value = Number(data.value);

      return Number.isFinite(value) && value >= 0
        ? value
        : null;

    } catch (error) {

      console.warn(
        'Counter request failed:',
        key,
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
      Number(value).toLocaleString('en-US');

    element.removeAttribute('title');

  },

  async init() {

    if (this.initialized) return;

    const stats = document.getElementById('stats');

    if (!stats) return;

    this.initialized = true;

    stats.hidden = false;

    let firstVisit = true;

    try {

      firstVisit =
        !sessionStorage.getItem(this.sessionKey);

    } catch {

      // Browser storage is unavailable.

    }

    const viewsTask = async () => {

      const views = await this.hit(
        'views',
        firstVisit
      );

      if (views !== null && firstVisit) {

        try {

          sessionStorage.setItem(
            this.sessionKey,
            '1'
          );

        } catch {

          // Continue without browser storage.

        }

      }

      this.show('cViews', views);

    };

    const downloadsTask = async () => {

      const downloads = await this.hit('downloads');

      this.show('cDl', downloads);

    };

    await Promise.allSettled([

      viewsTask(),

      downloadsTask()

    ]);

  },

  async download() {

    const downloads =
      await this.hit('downloads', true);

    if (downloads !== null) {

      this.show('cDl', downloads);

    }

  }

};

function initializeCounter() {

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

    initializeCounter,

    { once: true }

  );

} else {

  initializeCounter();

}
