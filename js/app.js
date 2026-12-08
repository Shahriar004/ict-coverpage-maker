const KEY = 'baust-ict-cover-v4';
const LAST = 4;
const defaults = () => ({
  step: 1, maxStep: 1, template: 1, theme: 'bw', lang: 'en', coverLang: 'en',
  doc: {type:'', otherType:'', code:'', courseTitle:'', title:'', expNo:'', expDate:'', subDate: isoToday(), desc:''},
  teachers: [LISTS.teachers.blank()], students: [LISTS.students.blank()]
});
let state = defaults();

const App = {
  save() { if (document.getElementById('page')) Preview.render(state); try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} },
  load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.doc) state = Object.assign(defaults(), s); } catch (e) {} },
  toast(t) { const el = document.getElementById('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(this._t); this._t = setTimeout(() => el.classList.remove('show'), 3200); },
  labels() { document.getElementById('nextBtn').textContent = T(state.step === LAST - 1 ? 'Design' : 'Next'); },
  show(n) {
    state.step = n; state.maxStep = Math.max(state.maxStep, n);
    document.querySelectorAll('.step').forEach(s => s.hidden = +s.dataset.step !== n);
    document.querySelectorAll('#steps li').forEach((li, i) => {
      li.classList.toggle('active', i + 1 === n); li.classList.toggle('done', i + 1 !== n && i + 1 <= state.maxStep);
      li.firstElementChild.disabled = i + 1 > state.maxStep;
    });
    const pct = n === LAST ? 100 : Math.round((n - 1) * 100 / (LAST - 1));
    document.getElementById('pct').textContent = pct + '%';
    document.getElementById('barFill').style.width = pct + '%';
    document.getElementById('backBtn').style.visibility = n === 1 ? 'hidden' : 'visible';
    document.getElementById('nextBtn').style.visibility = n === LAST ? 'hidden' : 'visible';
    this.labels();
    if (n === LAST) { document.getElementById('tplSel').value = state.template; document.getElementById('themeSel').value = state.theme; document.getElementById('coverLangSel').value = state.coverLang || 'en'; }
    this.save();
    if (this._ready) document.getElementById('create').scrollIntoView({behavior: 'smooth', block: 'start'});
  },
  go(n) {
    const root = document.getElementById('stepBox');
    for (let s = state.step; s < n; s++) if (!Validation.check(s, state, root)) { this.show(s); this.toast(T('Please fix the highlighted fields.')); return; }
    this.show(n);
  },
  guard() {
    const root = document.getElementById('stepBox');
    for (let s = 1; s < LAST; s++) if (!Validation.check(s, state, root)) { this.show(s); Validation.check(s, state, root); this.toast(T('Please fill in all information before downloading.')); return false; }
    return true;
  },
  async run(fn, label) {
    if (!this.guard()) return;
    try { await fn(); this.toast(label + ' ' + T('ready.')); Counter.download(); } catch (e) { console.error(e); this.toast(label + ': ' + e.message); }
  },
  setLang(l) { state.lang = l; state.coverLang = l; document.getElementById('coverLangSel').value = l; applyLang(); Form.fill(); this.labels(); this.save(); },
  sample() {
    Object.assign(state.doc, {type: 'Assignment', otherType: '', code: 'ICT2202', courseTitle: 'Introduction to ICT', title: 'Sample assignment title', expNo: '01', expDate: isoToday(), subDate: isoToday(), desc: ''});
    state.teachers = [{name: 'Md. Sample Teacher', desig: 'Assistant Professor'}];
    state.students = [{name: 'Sample Student Name', id: '0000000000000000', level: '2', term: 'I', batch: '21st'}];
    Form.fill(); this.save(); this.toast(T('Sample data filled.'));
  },
  init() {
    this.load(); Form.init(); applyLang();
    const $ = id => document.getElementById(id);
    $('nextBtn').onclick = () => this.go(state.step + 1);
    $('backBtn').onclick = () => this.show(state.step - 1);
    document.querySelectorAll('#steps button').forEach(b => b.onclick = () => { const n = +b.dataset.step; n > state.step ? this.go(n) : this.show(n); });
    $('tplSel').onchange = e => { state.template = +e.target.value; this.save(); };
    $('coverLangSel').onchange = e => { state.coverLang = e.target.value; this.save(); };
    $('themeSel').onchange = e => { state.theme = e.target.value; this.save(); };
    $('dlPdf').onclick = () => this.run(() => Download.pdf(), 'PDF');
    $('dlPng').onclick = () => this.run(() => Download.png(), 'PNG');
    $('dlDocx').onclick = () => this.run(() => Download.docx(), 'Word');
    $('sampleBtn').onclick = () => this.sample();
    document.querySelectorAll('#langSw button').forEach(b => b.onclick = () => this.setLang(b.dataset.l));
    $('resetBtn').onclick = () => {
      if (!confirm(T('Reset the form? All entered information will be deleted.'))) return;
      state = Object.assign(defaults(), {lang: state.lang}); Form.fill(); this.show(1); this.toast(T('Form reset.'));
    };
    const dlg = $('helpDlg'), cfg = window.SITE || {};
    document.querySelectorAll('[data-help]').forEach(b => b.onclick = () => dlg.showModal());
    $('helpClose').onclick = () => dlg.close();
    $('credits').innerHTML = (cfg.credits || []).map(c => `<li><b>${esc(c.name)}</b> — <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`).join('');
    $('year').textContent = new Date().getFullYear();
    const soc = $('social');
    if (cfg.deptPageUrl) soc.href = cfg.deptPageUrl; else soc.onclick = e => { e.preventDefault(); this.toast(T('Department page link is not added yet.')); };
    window.addEventListener('load', () => Preview.fit());
    this.show(Math.min(state.step, state.maxStep));
    this._ready = true;
    Counter.init();
  }
};
document.addEventListener('DOMContentLoaded', () => App.init());
