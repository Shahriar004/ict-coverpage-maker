const Preview = {
  width: 794,
  height: 1123,

  render(data) {
    const page = document.getElementById('page');

    if (!page) return;

    const template = Templates[data.template] || Templates[1];

    const dense =
      data.students.length > 2 ||
      data.teachers.length > 2;

    page.className = [
      'page',
      `t${Templates[data.template] ? data.template : 1}`,
      dense ? 'dense' : '',
      isBn(data) ? 'lang-bn' : ''
    ].filter(Boolean).join(' ');

    page.lang = isBn(data) ? 'bn' : 'en';

    page.style.setProperty(
      '--c',
      THEMES[data.theme] || THEMES.bw
    );

    page.innerHTML = template(data);

    this.fit();
  },

  fit() {
    const frame = document.getElementById('frame');
    const scaler = document.getElementById('scaler');

    if (!frame || !scaler || !frame.clientWidth) return;

    const style = getComputedStyle(frame);

    const padding =
      parseFloat(style.paddingLeft) +
      parseFloat(style.paddingRight);

    const availableWidth = frame.clientWidth - padding;

    if (availableWidth <= 0) return;

    const scale = Math.min(
      1,
      availableWidth / this.width
    );

    scaler.style.transform = `scale(${scale})`;
    scaler.style.transformOrigin = 'top left';

    scaler.style.width = `${this.width * scale}px`;
    scaler.style.height = `${this.height * scale}px`;

    scaler.style.margin = '0 auto';
  }
};

window.addEventListener('resize', () => {
  Preview.fit();
});

window.addEventListener('load', () => {
  Preview.fit();
});

if (document.fonts) {
  document.fonts.ready.then(() => {
    Preview.fit();
  });
}
