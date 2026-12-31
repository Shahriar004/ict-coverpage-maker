/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   Real-time Cover Page Preview
========================================== */

const Preview = {

  width: 794,

  height: 1123,

  observer: null,

  animationFrame: null,


  /* Render academic cover page */

  render(data) {

    const page =
      document.getElementById('page');

    if (!page || !data) return;

    const templateNumber =
      [1, 2, 3, 4, 5].includes(
        Number(data.template)
      )
        ? Number(data.template)
        : 1;

    const template =
      Templates[templateNumber] ||
      Templates[1];

    const students =
      Array.isArray(data.students)
        ? data.students
        : [];

    const teachers =
      Array.isArray(data.teachers)
        ? data.teachers
        : [];

    const dense =
      students.length > 2 ||
      teachers.length > 2;

    const bengali =
      data.coverLang === 'bn';

    page.className = [

      'page',

      `t${templateNumber}`,

      dense ? 'dense' : '',

      bengali ? 'lang-bn' : ''

    ].filter(Boolean).join(' ');

    page.lang = bengali ? 'bn' : 'en';

    page.style.setProperty(

      '--c',

      THEMES[data.theme] ||
      THEMES.bw ||
      '#000000'

    );

    page.innerHTML = template({

      ...data,

      doc: data.doc || {},

      students,

      teachers

    });

    this.fit();

    this.observe();

  },


  /* Fit A4 page inside preview frame */

  fit() {

    const frame =
      document.getElementById('frame');

    const scaler =
      document.getElementById('scaler');

    const page =
      document.getElementById('page');

    if (!frame || !scaler || !page) return;

    const frameWidth = frame.clientWidth;

    if (frameWidth <= 0) return;

    const style = getComputedStyle(frame);

    const paddingLeft =
      parseFloat(style.paddingLeft) || 0;

    const paddingRight =
      parseFloat(style.paddingRight) || 0;

    const availableWidth =
      frameWidth - paddingLeft - paddingRight;

    if (availableWidth <= 0) return;

    const scale = Math.min(

      1,

      availableWidth / this.width

    );

    scaler.style.position = 'relative';

    scaler.style.transform = 'none';

    scaler.style.width =
      `${this.width * scale}px`;

    scaler.style.height =
      `${this.height * scale}px`;

    scaler.style.margin = '0 auto';

    scaler.style.flexShrink = '0';

    page.style.position = 'absolute';

    page.style.top = '0';

    page.style.left = '0';

    page.style.width = `${this.width}px`;

    page.style.height = `${this.height}px`;

    page.style.margin = '0';

    page.style.boxSizing = 'border-box';

    page.style.transformOrigin = 'top left';

    page.style.transform = `scale(${scale})`;

  },


  /* Schedule preview resizing */

  scheduleFit() {

    if (this.animationFrame !== null) {

      cancelAnimationFrame(
        this.animationFrame
      );

    }

    this.animationFrame =
      requestAnimationFrame(() => {

        this.animationFrame = null;

        this.fit();

      });

  },


  /* Observe preview container size */

  observe() {

    if (this.observer) return;

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const frame =
      document.getElementById('frame');

    if (!frame) return;

    let previousWidth = frame.clientWidth;

    this.observer =
      new ResizeObserver(() => {

        const currentWidth =
          frame.clientWidth;

        if (currentWidth !== previousWidth) {

          previousWidth = currentWidth;

          this.scheduleFit();

        }

      });

    this.observer.observe(frame);

  }

};


/* Browser resize */

window.addEventListener('resize', () => {

  Preview.scheduleFit();

});


/* Complete page loading */

window.addEventListener('load', () => {

  Preview.scheduleFit();

});


/* Font loading */

if (document.fonts) {

  document.fonts.ready.then(() => {

    Preview.scheduleFit();

  });

}
