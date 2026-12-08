const Preview = {
  render(s) {
    const p = document.getElementById('page');
    p.className = `page t${s.template}` + (s.students.length > 2 || s.teachers.length > 2 ? ' dense' : '') + (s.coverLang === 'bn' ? ' lang-bn' : '');
    p.style.setProperty('--c', THEMES[s.theme] || THEMES.navy);
    p.innerHTML = Templates[s.template](s);
    this.fit();
  },
  fit() {
    const f = document.getElementById('frame'), sc = document.getElementById('scaler');
    if (!f.offsetWidth) return;
    const cs = getComputedStyle(f), pad = parseFloat(cs.paddingLeft) * 2;
    const k = Math.min(1, (f.clientWidth - pad) / 794);
    sc.style.transform = `scale(${k})`;
    sc.style.width = 794 * k + 'px';
    sc.style.height = 1123 * k + 'px';
    sc.style.margin = '0 auto';
  }
};
window.addEventListener('resize', () => Preview.fit());
