/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   Main Application Controller
========================================== */

const KEY = 'baust-ict-cover-v4';

const LAST = 4;

function defaults() {

  return {

    step: 1,

    maxStep: 1,

    template: 1,

    theme: 'bw',

    lang: 'en',

    coverLang: 'en',

    autoSubDate: true,

    doc: {

      type: '',

      otherType: '',

      code: '',

      courseTitle: '',

      title: '',

      expNo: '',

      expDate: '',

      subDate: isoToday(),

      desc: ''

    },

    teachers: [

      LISTS.teachers.blank()

    ],

    students: [

      LISTS.students.blank()

    ]

  };

}

let state = defaults();

const App = {

  busy: false,

  initialized: false,

  toastTimer: null,

  get(id) {

    return document.getElementById(id);

  },

  bind(id, event, handler) {

    const element = this.get(id);

    if (element) {

      element.addEventListener(event, handler);

    }

  },

  load() {

    const initial = defaults();

    try {

      const raw = localStorage.getItem(KEY);

      if (!raw) {

        state = initial;

        return;

      }

      const saved = JSON.parse(raw);

      if (!saved || typeof saved !== 'object') {

        state = initial;

        return;

      }

      state = {

        ...initial,

        ...saved,

        doc: {

          ...initial.doc,

          ...(saved.doc || {})

        }

      };

      state.students =

        Array.isArray(saved.students) &&
        saved.students.length

          ? saved.students
              .filter(item => item && typeof item === 'object')
              .map(item => ({

                ...LISTS.students.blank(),

                ...item

              }))

          : initial.students;

      state.teachers =

        Array.isArray(saved.teachers) &&
        saved.teachers.length

          ? saved.teachers
              .filter(item => item && typeof item === 'object')
              .map(item => ({

                ...LISTS.teachers.blank(),

                ...item

              }))

          : initial.teachers;

      if (!state.students.length) {

        state.students = initial.students;

      }

      if (!state.teachers.length) {

        state.teachers = initial.teachers;

      }

      state.lang =

        state.lang === 'bn' ? 'bn' : 'en';

      state.coverLang =

        state.coverLang === 'bn' ? 'bn' : 'en';

      state.template =

        [1, 2, 3, 4, 5].includes(Number(state.template))

          ? Number(state.template)

          : 1;

      state.theme =

        Object.prototype.hasOwnProperty.call(
          THEMES,
          state.theme
        )

          ? state.theme

          : 'bw';

      state.step = Math.min(

        LAST,

        Math.max(1, Math.trunc(Number(state.step) || 1))

      );

      state.maxStep = Math.min(

        LAST,

        Math.max(
          state.step,
          Math.trunc(Number(state.maxStep) || 1)
        )

      );

      state.autoSubDate =

        saved.autoSubDate !== false;

      if (state.autoSubDate) {

        state.doc.subDate = isoToday();

      }

    } catch (error) {

      console.warn(
        'Unable to restore saved information:',
        error
      );

      state = initial;

    }

  },

  save() {

    try {

      localStorage.setItem(

        KEY,

        JSON.stringify(state)

      );

    } catch (error) {

      console.warn(
        'Local storage unavailable:',
        error
      );

    }

    try {

      Preview.render(state);

    } catch (error) {

      console.error(
        'Live preview rendering failed:',
        error
      );

    }

  },

  toast(message) {

    const element = this.get('toast');

    if (!element) return;

    clearTimeout(this.toastTimer);

    element.textContent = message;

    element.classList.add('show');

    this.toastTimer = setTimeout(() => {

      element.classList.remove('show');

    }, 3500);

  },

  labels() {

    const next = this.get('nextBtn');

    const back = this.get('backBtn');

    if (next) {

      next.textContent = T('Next');

      next.hidden = state.step === LAST;

    }

    if (back) {

      back.textContent = T('Back');

      back.disabled = state.step === 1;

    }

  },

  show(scroll = false) {

    document.querySelectorAll('.step')
      .forEach(section => {

        section.hidden =

          Number(section.dataset.step) !== state.step;

      });

    document.querySelectorAll('#steps li')
      .forEach((item, index) => {

        const number = index + 1;

        item.classList.toggle(

          'active',

          number === state.step

        );

        item.classList.toggle(

          'done',

          number < state.step

        );

        const button = item.querySelector('button');

        if (button) {

          button.disabled = number > state.maxStep;

          if (number === state.step) {

            button.setAttribute('aria-current', 'step');

          } else {

            button.removeAttribute('aria-current');

          }

        }

      });

    const percentage = Math.round(

      state.step / LAST * 100

    );

    const pct = this.get('pct');

    const bar = this.get('barFill');

    if (pct) {

      pct.textContent = `${percentage}%`;

    }

    if (bar) {

      bar.style.width = `${percentage}%`;

    }

    const template = this.get('tplSel');

    const theme = this.get('themeSel');

    const language = this.get('coverLangSel');

    if (template) {

      template.value = String(state.template);

    }

    if (theme) {

      theme.value = state.theme;

    }

    if (language) {

      language.value = state.coverLang;

    }

    this.labels();

    this.save();

    if (scroll) {

      this.get('create')?.scrollIntoView({

        behavior: 'smooth',

        block: 'start'

      });

    }

  },

  go(step) {

    const target = Number(step);

    if (!Number.isInteger(target)) return;

    if (target < 1 || target > LAST) return;

    const root = this.get('stepBox');

    if (target > state.step) {

      for (let current = state.step; current < target; current++) {

        if (!Validation.check(current, state, root)) {

          state.step = current;

          this.show();

          Validation.check(current, state, root);

          this.toast(

            T('Please fix the highlighted fields.')

          );

          return;

        }

      }

    }

    state.step = target;

    state.maxStep = Math.max(

      state.maxStep,

      target

    );

    this.show(true);

  },

  guard() {

    const root = this.get('stepBox');

    for (let step = 1; step < LAST; step++) {

      if (!Validation.check(step, state, root)) {

        state.step = step;

        this.show(true);

        Validation.check(step, state, root);

        this.toast(

          T('Please fill in all information before downloading.')

        );

        return false;

      }

    }

    return true;

  },

  async run(action, label) {

    if (this.busy) return;

    if (!this.guard()) return;

    this.busy = true;

    const buttons = [

      this.get('dlPdf'),

      this.get('dlPng'),

      this.get('dlDocx'),

      this.get('printBtn')

    ].filter(Boolean);

    buttons.forEach(button => {

      button.disabled = true;

    });

    try {

      Preview.render(state);

      if (document.fonts) {

        await document.fonts.ready;

      }

      await action();

      this.toast(`${label} ${T('ready.')}`);

      if (typeof Counter !== 'undefined') {

        Counter.download().catch(console.warn);

      }

    } catch (error) {

      console.error('Export failed:', error);

      this.toast(

        state.lang === 'bn'

          ? 'ডাউনলোড সম্পন্ন হয়নি। আবার চেষ্টা করুন।'

          : 'Export failed. Please try again.'

      );

    } finally {

      this.busy = false;

      buttons.forEach(button => {

        button.disabled = false;

      });

    }

  },

  setLang(language) {

    state.lang = language === 'bn' ? 'bn' : 'en';

    state.coverLang = state.lang;

    applyLang();

    Form.fill();

    this.show();

  },

  sample() {

    state.doc = {

      type: 'Lab Report',

      otherType: '',

      code: 'ICT 2100',

      courseTitle: 'ICT Project I',

      title: 'Website Design',

      expNo: '01',

      expDate: isoToday(),

      subDate: isoToday(),

      desc: ''

    };

    state.autoSubDate = true;

    state.teachers = [

      {

        name: 'Sample Teacher',

        desig: 'Lecturer'

      }

    ];

    state.students = [

      {

        name: 'Sample Student',

        id: '2500000',

        level: '2',

        term: '1',

        batch: '2025'

      }

    ];

    state.step = 1;

    state.maxStep = LAST;

    Form.fill();

    this.show(true);

    this.toast(T('Sample data filled.'));

  },

  reset() {

    const confirmed = window.confirm(

      T('Reset the form? All entered information will be deleted.')

    );

    if (!confirmed) return;

    const language = state.lang;

    state = defaults();

    state.lang = language;

    state.coverLang = language;

    Validation.clear(this.get('stepBox'));

    applyLang();

    Form.fill();

    this.show(true);

    this.toast(T('Form reset.'));

  },

  setupCredits() {

    const credits = this.get('credits');

    if (credits) {

      credits.replaceChildren();

      const entries = window.SITE?.credits || [];

      entries.forEach(person => {

        const item = document.createElement('li');

        item.textContent = person.name || '';

        if (

          person.name === 'Emergency Contact' &&

          person.email

        ) {

          const link = document.createElement('a');

          link.href = `mailto:${person.email}`;

          link.textContent = person.email;

          item.append(

            document.createTextNode(' — '),

            link

          );

        }

        credits.append(item);

      });

    }

    const year = this.get('year');

    if (year) {

      year.textContent = new Date().getFullYear();

    }

    const social = this.get('social');

    if (social && window.SITE?.deptPageUrl) {

      social.href = window.SITE.deptPageUrl;

    }

  },

  setupEvents() {

    this.bind('nextBtn', 'click', () => {

      this.go(state.step + 1);

    });

    this.bind('backBtn', 'click', () => {

      this.go(state.step - 1);

    });

    document.querySelectorAll('#steps button')
      .forEach(button => {

        button.addEventListener('click', () => {

          this.go(Number(button.dataset.step));

        });

      });

    this.bind('tplSel', 'change', event => {

      state.template = Number(event.target.value) || 1;

      this.save();

    });

    this.bind('themeSel', 'change', event => {

      state.theme = event.target.value;

      this.save();

    });

    this.bind('coverLangSel', 'change', event => {

      state.coverLang = event.target.value === 'bn'

        ? 'bn'

        : 'en';

      this.save();

    });

    document.querySelectorAll('#langSw button')
      .forEach(button => {

        button.addEventListener('click', () => {

          this.setLang(button.dataset.l);

        });

      });

    this.bind('sampleBtn', 'click', () => {

      this.sample();

    });

    this.bind('resetBtn', 'click', () => {

      this.reset();

    });

    this.bind('dlPdf', 'click', () => {

      this.run(() => Download.pdf(state), 'PDF');

    });

    this.bind('dlPng', 'click', () => {

      this.run(() => Download.png(state), 'PNG');

    });

    this.bind('dlDocx', 'click', () => {

      this.run(() => Download.docx(state), 'Word');

    });

    document.querySelectorAll('[data-help]')
      .forEach(button => {

        button.addEventListener('click', () => {

          const dialog = this.get('helpDlg');

          if (dialog && !dialog.open) {

            dialog.showModal();

          }

        });

      });

    this.bind('helpClose', 'click', () => {

      this.get('helpDlg')?.close();

    });

  },

  init() {

    if (this.initialized) return;

    this.initialized = true;

    this.load();

    try {

      Preview.render(state);

    } catch (error) {

      console.error('Initial preview failed:', error);

    }

    try {

      applyLang();

      Form.init();

      this.setupEvents();

      this.setupCredits();

      this.show();

    } catch (error) {

      console.error('Application initialization failed:', error);

      this.toast(

        'Application could not initialize completely.'

      );

    }

    if (typeof Counter !== 'undefined') {

      Counter.init().catch(console.warn);

    }

  }

};

if (document.readyState === 'loading') {

  document.addEventListener(

    'DOMContentLoaded',

    () => App.init(),

    { once: true }

  );

} else {

  App.init();

}
