/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   Dynamic Form Validation
========================================== */

const Validation = {

  /* Clear previous errors */

  clear(root) {

    if (!root) return;

    root.querySelectorAll('.invalid')
      .forEach(element => {

        element.classList.remove('invalid');

        element.removeAttribute('aria-invalid');

      });

    root.querySelectorAll('.msg')
      .forEach(element => {

        element.remove();

      });

  },


  /* Display validation error */

  mark(element, text) {

    if (!element) return;

    element.classList.add('invalid');

    element.setAttribute(
      'aria-invalid',
      'true'
    );

    const message =
      document.createElement('span');

    message.className = 'msg';

    message.textContent = T(text);

    element.insertAdjacentElement(
      'afterend',
      message
    );

  },


  /* Validate current step */

  check(step, state, root) {

    if (!root) return false;

    this.clear(root);

    const errors = [];


    const required = (
      element,
      value,
      message = 'This field is required.'
    ) => {

      if (String(value ?? '').trim()) {

        return;

      }

      errors.push(element || null);

      if (element) {

        this.mark(element, message);

      }

    };


    const get = id =>
      document.getElementById(id);


    /* ======================================
       STEP 01 — DOCUMENT INFORMATION
    ====================================== */

    if (step === 1) {

      const doc = state.doc;

      required(
        get('f_type'),
        doc.type,
        'Choose a document type.'
      );


      if (doc.type === 'Other') {

        required(
          get('f_otherType'),
          doc.otherType
        );

      }


      required(
        get('f_code'),
        doc.code,
        'Enter the course code.'
      );


      required(
        get('f_courseTitle'),
        doc.courseTitle,
        'Enter the course title.'
      );


      required(
        get('f_expNo'),
        doc.expNo
      );


      required(
        get('f_title'),
        doc.title,
        'Enter the title.'
      );


      required(
        get('f_expDate'),
        doc.expDate
      );


      required(
        get('f_subDate'),
        doc.subDate
      );

    }


    /* ======================================
       STEP 02 — TEACHER INFORMATION
    ====================================== */

    if (step === 2) {

      if (!state.teachers.length) {

        return false;

      }

      state.teachers.forEach((teacher, index) => {

        ['name', 'desig'].forEach(field => {

          const element = root.querySelector(
            `[data-list="teachers"][data-idx="${index}"][data-f="${field}"]`
          );

          required(
            element,
            teacher[field]
          );

        });

      });

    }


    /* ======================================
       STEP 03 — STUDENT INFORMATION
    ====================================== */

    if (step === 3) {

      if (!state.students.length) {

        return false;

      }


      const fields = isCompactDocument(state)

        ? ['name', 'id']

        : ['name', 'id', 'level', 'term', 'batch'];


      state.students.forEach((student, index) => {

        fields.forEach(field => {

          const element = root.querySelector(
            `[data-list="students"][data-idx="${index}"][data-f="${field}"]`
          );


          const message = field === 'id'

            ? 'Student ID is required.'

            : 'This field is required.';


          required(
            element,
            student[field],
            message
          );

        });

      });

    }


    /* Focus first invalid input */

    if (errors.length) {

      const first = errors.find(element => {

        return element &&
          element.getClientRects().length;

      });


      if (first) {

        first.focus({
          preventScroll: true
        });

        first.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });

      }

    }


    return errors.length === 0;

  }

};
