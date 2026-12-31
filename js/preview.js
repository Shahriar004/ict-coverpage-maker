/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   Live Preview
========================================== */

const Preview = {

  width: 794,

  height: 1123,

  observer: null,

  render(data) {

    const page = document.getElementById('page');

    if (!page || !data) return;

    const templateNumber =
      [1, 2, 3, 4, 5].includes(
        Number(data.template)
      )
        ? Number(data.template)
        : 1;

    const template =
      Templates[templateNumber] || Templates[1];

    const dense =
      data.students.length > 2 ||
      data.teachers.length > 2;

    page.className = [
      'page',
      `t${templateNumber}`,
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

    this.observe();

  },


  fit() {

    const frame = document.getElementById('frame');

    const scaler = document.getElementById('scaler');

    if (!frame || !scaler) return;

    const style = getComputedStyle(frame);

    const horizontalPadding =
      (parseFloat(style.paddingLeft) || 0) +
      (parseFloat(style.paddingRight) || 0);

    const verticalPadding =
      (parseFloat(style.paddingTop) || 0) +
      (parseFloat(style.paddingBottom) || 0);

    const availableWidth =
      frame.clientWidth - horizontalPadding;

    if (availableWidth <= 0) return;

    const scale = Math.min(
      1,
      availableWidth / this.width
    );

    scaler.style.width = `${this.width}px`;

    scaler.style.height = `${this.height}px`;

    scaler.style.transformOrigin = 'top left';

    scaler.style.transform = `scale(${scale})`;

    scaler.style.marginLeft =
      `${Math.max(
        0,
        (availableWidth - this.width * scale) / 2
      )}px`;

    scaler.style.marginRight = '0';

    frame.style.height = `${
      this.height * scale +
      verticalPadding +
      frame.offsetHeight -
      frame.clientHeight
    }px`;

  },


  observe() {

    if (this.observer) return;

    if (typeof ResizeObserver === 'undefined') return;

    const frame = document.getElementById('frame');

    if (!frame) return;

    let previousWidth = frame.clientWidth;

    this.observer = new ResizeObserver(() => {

      const width = frame.clientWidth;

      if (width !== previousWidth) {

        previousWidth = width;

        requestAnimationFrame(() => {

          this.fit();

        });

      }

    });

    this.observer.observe(frame);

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

  }).catch(console.warn);

}
