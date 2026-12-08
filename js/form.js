const DESIGNATIONS = ['Professor','Associate Professor','Assistant Professor','Lecturer'];
const LISTS = {
  teachers: {box: 'teacherList', title: 'Teacher', fields: [['name','Teacher name'],['desig','Designation']],
    blank: () => ({name:'', desig:''})},
  students: {box: 'studentList', title: 'Student', fields: [['name','Student name'],['id','Student ID'],['level','Level'],['term','Term'],['batch','Batch']],
    blank: () => ({name:'', id:'', level:'', term:'', batch:''})}
};

const Form = {
  init() {
    document.querySelectorAll('[data-k]').forEach(el => el.addEventListener('input', () => {
      state.doc[el.dataset.k] = el.value;
      if (el.dataset.k === 'type') this.toggleOther();
      App.save();
    }));
    document.getElementById('addTeacher').onclick = () => this.add('teachers');
    document.getElementById('addStudent').onclick = () => this.add('students');
    this.fill();
  },
  fill() {
    document.querySelectorAll('[data-k]').forEach(el => el.value = state.doc[el.dataset.k] || '');
    this.toggleOther();
    Object.keys(LISTS).forEach(k => this.renderList(k));
  },
  toggleOther() { document.getElementById('otherWrap').hidden = state.doc.type !== 'Other'; },
  add(k) { state[k].push(LISTS[k].blank()); App.save(); this.renderList(k); },
  remove(k, i) { state[k].splice(i, 1); App.save(); this.renderList(k); },
  renderList(k) {
    const L = LISTS[k], box = document.getElementById(L.box);
    box.innerHTML = '';
    state[k].forEach((item, i) => {
      const d = document.createElement('div');
      d.className = 'entry';
      d.innerHTML = `<div class="entry-head"><span>${T(L.title)} ${i + 1}</span>${state[k].length > 1 ? `<button type="button">${T('Remove')}</button>` : ''}</div><div class="grid"></div>`;
      const g = d.querySelector('.grid');
      L.fields.forEach(([f, label]) => {
        const lb = document.createElement('label');
        if (f === 'extra') lb.className = 'full';
        lb.append(T(label));
        let inp;
        if (f === 'desig') { inp = document.createElement('select'); inp.innerHTML = `<option value="">${T('Select designation')}</option>` + DESIGNATIONS.map(x => `<option>${x}</option>`).join(''); inp.value = item[f] || ''; }
        else { inp = document.createElement('input'); inp.type = 'text'; inp.value = item[f] || ''; }
        Object.assign(inp.dataset, {list: k, idx: i, f});
        inp.addEventListener('input', () => { item[f] = inp.value; App.save(); });
        lb.append(inp); g.append(lb);
      });
      const rm = d.querySelector('button');
      if (rm) rm.onclick = () => this.remove(k, i);
      box.append(d);
    });
  }
};
