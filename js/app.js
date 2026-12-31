const KEY = 'baust-ict-cover-v4';
const LAST = 4;

const defaults = () => ({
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

  teachers: [LISTS.teachers.blank()],
  students: [LISTS.students.blank()]
});

let state = defaults();

const App = {
  busy: false,
  ready: false,
  toastTimer: null,

  save() {
    Preview.render(state);

    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // The form remains usable without browser storage.
    }
  },

  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));

      if (!saved || !saved.doc) return;

      const initial = defaults();

      state = {
        ...initial,
        ...saved,

        doc: {
          ...initial.doc,
          ...saved.doc
        },

        teachers: Array.isArray(saved.teachers) && saved.teachers.length
          ? saved.teachers.map(teacher => ({
              ...LISTS.teachers.blank(),
              ...teacher
            }))
          : initial.teachers,

        students: Array.isArray(saved.students) && saved.students.length
          ? saved.students.map(student => ({
              ...LISTS.students.blank(),
              ...student
            }))
          : initial.students
      };

      state.lang = state.lang === 'bn' ? 'bn' : 'en';

      state.coverLang = state.coverLang === 'bn' ? 'bn' : 'en';

      state.template = Templates[state.template]
        ? Number(state.template)
        : 1;

      state.theme = Object.hasOwn(THEMES, state.theme)
        ? state.theme
        : 'bw';

      state.maxStep = Math.max(
        1,
        Math.min(LAST, Math.trunc(Number(state.maxStep) || 1))
      );

      state.step = Math.max(
        1,
        Math.min(state.maxStep, Math.trunc(Number(state.step) || 1))
      );

      if (state.autoSubDate) {
        state.doc.subDate = isoToday();
      }

    } catch {
      state = defaults();
    }
  },

  toast(message) {
    const element = document.getElementById('toast');

    if (!element) return;

    element.textContent = message;
    element.classList.add('show');

    clearTimeout(this.toastTimer);

    this.toastTimer = setTimeout(() => {
      element.classList.remove('show');
    }, 3200);
  },

  labels() {
    const button = document.getElementById('nextBtn');

    button.textContent = T(
      state.step === LAST - 1 ? 'Design' : 'Next'
    );
  },

  show(step) {
    step = Math.max(1, Math.min(LAST, Number(step) || 1));

    state.step = step;
    state.maxStep = Math.max(state.maxStep, step);

    document.querySelectorAll('.step').forEach(section => {
      section.hidden = Number(section.dataset.step) !== step;
    });

    document.querySelectorAll('#steps li').forEach((item, index) => {
      const current = index + 1;
      const button = item.querySelector('button');

      item.classList.toggle('active', current === step);

      item.classList.toggle(
        'done',
        current !== step && current <= state.maxStep
      );

      button.disabled = current > state.maxStep;

      if (current === step) {
        button.setAttribute('aria-current', 'step');
      } else {
        button.removeAttribute('aria-current');
      }
    });

    const progress = Math.round(
      (step - 1) * 100 / (LAST - 1)
    );

    document.getElementById('pct').textContent =
      `${progress}%`;

    document.getElementById('barFill').style.width =
      `${progress}%`;

    document.getElementById('backBtn').style.visibility =
      step === 1 ? 'hidden' : 'visible';

    document.getElementById('nextBtn').style.visibility =
      step === LAST ? 'hidden' : 'visible';

    this.labels();

    if (step === LAST) {
      document.getElementById('tplSel').value = state.template;
      document.getElementById('themeSel').value = state.theme;
      document.getElementById('coverLangSel').value = state.coverLang;
    }

    this.save();

    if (this.ready) {
      document.getElementById('create').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  },

  go(target) {
    const root = document.getElementById('stepBox');

    target = Math.max(1, Math.min(LAST, target));

    for (let step = 1; step < target; step++) {
      if (!Validation.check(step, state, root)) {
        this.show(step);

        Validation.check(step, state, root);

        this.toast(T('Please fix the highlighted fields.'));

        return;
      }
    }

    this.show(target);
  },

  guard() {
    const root = document.getElementById('stepBox');

    for (let step = 1; step < LAST; step++) {
      if (!Validation.check(step, state, root)) {
        this.show(step);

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
    if (this.busy || !this.guard()) return;

    this.busy = true;

    const buttons = document.querySelectorAll('.actions .btn');

    buttons.forEach(button => {
      button.disabled = true;
    });

    try {
      await action();

      this.toast(`${label} ${T('ready.')}`);

      Counter.download();

    } catch (error) {
      console.error(error);

      this.toast(
        `${label}: ${error.message || 'Download failed.'}`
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

    document.getElementById('coverLangSel').value =
      state.coverLang;

    applyLang();
    Form.fill();

    Validation.clear(document.getElementById('stepBox'));

    this.labels();
    this.save();
  },

  sample() {
    Object.assign(state.doc, {
      type: 'Assignment',
      otherType: '',
      code: 'ICT2202',
      courseTitle: 'Introduction to ICT',
      title: 'Sample Assignment Title',
      expNo: '01',
      expDate: isoToday(),
      subDate: isoToday(),
      desc: ''
    });

    state.autoSubDate = true;

    state.teachers = [{
      name: 'Sample Teacher',
      desig: 'Assistant Professor'
    }];

    state.students = [{
      name: 'Sample Student',
      id: '0000000000000000',
      level: '2',
      term: 'I',
      batch: '21st'
    }];

    Form.fill();

    Validation.clear(document.getElementById('stepBox'));

    this.save();

    this.toast(T('Sample data filled.'));
  },

  reset() {
    const message = T(
      'Reset the form? All entered information will be deleted.'
    );

    if (!window.confirm(message)) return;

    const language = state.lang;

    state = {
      ...defaults(),
      lang: language,
      coverLang: language
    };

    Validation.clear(document.getElementById('stepBox'));

    Form.fill();
    applyLang();

    this.show(1);

    this.toast(T('Form reset.'));
  },

  init() {
    this.load();

    Form.init();
    applyLang();

    const get = id => document.getElementById(id);

    get('nextBtn').onclick = () => {
      this.go(state.step + 1);
    };

    get('backBtn').onclick = () => {
      this.show(state.step - 1);
    };

    document.querySelectorAll('#steps button').forEach(button => {
      button.onclick = () => {
        const step = Number(button.dataset.step);

        if (step > state.step) {
          this.go(step);
        } else {
          this.show(step);
        }
      };
    });

    get('tplSel').onchange = event => {
      const template = Number(event.target.value);

      state.template = Templates[template] ? template : 1;

      this.save();
    };

    get('themeSel').onchange = event => {
      const theme = event.target.value;

      state.theme = Object.hasOwn(THEMES, theme) ? theme : 'bw';

      this.save();
    };

    get('coverLangSel').onchange = event => {
      state.coverLang = event.target.value === 'bn'
        ? 'bn'
        : 'en';

      this.save();
    };

    get('dlPdf').onclick = () => {
      this.run(() => Download.pdf(), 'PDF');
    };

    get('dlPng').onclick = () => {
      this.run(() => Download.png(), 'PNG');
    };

    get('dlDocx').onclick = () => {
      this.run(() => Download.docx(), 'Word');
    };

    get('sampleBtn').onclick = () => {
      this.sample();
    };

    get('resetBtn').onclick = () => {
      this.reset();
    };

    document.querySelectorAll('#langSw button').forEach(button => {
      button.onclick = () => {
        this.setLang(button.dataset.l);
      };
    });

    const dialog = get('helpDlg');
    const config = window.SITE || {};

    document.querySelectorAll('[data-help]').forEach(button => {
      button.onclick = () => {
        if (!dialog.open) dialog.showModal();
      };
    });

    get('helpClose').onclick = () => {
      dialog.close();
    };

    const credits = get('credits');

    credits.replaceChildren();

    (config.credits || []).forEach(person => {
      const item = document.createElement('li');
      const name = document.createElement('b');
      const email = document.createElement('a');

      name.textContent = person.name;

      email.href = `mailto:${person.email}`;
      email.textContent = person.email;

      item.append(name, ' — ', email);
      credits.append(item);
    });

    get('year').textContent = new Date().getFullYear();

    const social = get('social');

    if (config.deptPageUrl) {
      social.href = config.deptPageUrl;

    } else {
      social.onclick = event => {
        event.preventDefault();

        this.toast(
          T('Department page link is not added yet.')
        );
      };
    }

    this.show(state.step);

    this.ready = true;

    Counter.init();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
