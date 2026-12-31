/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   Dynamic Form Management
========================================== */

const DESIGNATIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Lecturer'
];


const LISTS = {

  teachers: {

    box: 'teacherList',

    title: 'Teacher',

    fields: [
      ['name', 'Teacher name'],
      ['desig', 'Designation']
    ],

    blank: () => ({
      name: '',
      desig: ''
    })

  },

  students: {

    box: 'studentList',

    title: 'Student',

    fields: [
      ['name', 'Student name'],
      ['id', 'Student ID'],
      ['level', 'Level'],
      ['term', 'Term'],
      ['batch', 'Batch']
    ],

    blank: () => ({
      name: '',
      id: '',
      level: '',
      term: '',
      batch: ''
    })

  }

};


const Form = {

  /* Document-based student fields */

  getFields(key) {

    const config = LISTS[key];

    if (!config) return [];

    if (
      key === 'students' &&
      isCompactDocument(state)
    ) {

      return config.fields.filter(([field]) => {

        return ['name', 'id'].includes(field);

      });

    }

    return config.fields;

  },


  /* Initialize form events */

  init() {

    document.querySelectorAll('[data-k]')
      .forEach(element => {

        element.addEventListener('input', () => {

          const key = element.dataset.k;

          state.doc[key] = element.value;

          if (key === 'subDate') {
            state.autoSubDate = false;
          }

          if (key === 'type') {

            this.toggleOther();

            this.renderList('students');

          }

          this.clearError(element);

          App.save();

        });

      });


    document.getElementById('addTeacher').onclick = () => {

      this.add('teachers');

    };


    document.getElementById('addStudent').onclick = () => {

      this.add('students');

    };


    this.fill();

  },


  /* Restore saved information */

  fill() {

    document.querySelectorAll('[data-k]')
      .forEach(element => {

        element.value =
          state.doc[element.dataset.k] ?? '';

      });

    this.toggleOther();

    Object.keys(LISTS).forEach(key => {

      this.renderList(key);

    });

  },


  /* Other document type */

  toggleOther() {

    const element =
      document.getElementById('otherWrap');

    if (element) {

      element.hidden =
        state.doc.type !== 'Other';

    }

  },


  /* Remove validation messages */

  clearError(element) {

    element.classList.remove('invalid');

    element.removeAttribute('aria-invalid');

    const message = element.nextElementSibling;

    if (message?.classList.contains('msg')) {

      message.remove();

    }

  },


  /* Add teacher or student */

  add(key) {

    if (!LISTS[key]) return;

    state[key].push(
      LISTS[key].blank()
    );

    this.renderList(key);

    App.save();

  },


  /* Remove teacher or student */

  remove(key, index) {

    if (!LISTS[key]) return;

    if (state[key].length <= 1) return;

    state[key].splice(index, 1);

    this.renderList(key);

    App.save();

  },


  /* Create input fields */

  createInput(field, value) {

    let input;

    if (field === 'desig') {

      input = document.createElement('select');

      const placeholder =
        document.createElement('option');

      placeholder.value = '';

      placeholder.textContent =
        T('Select designation');

      input.append(placeholder);

      DESIGNATIONS.forEach(designation => {

        const option =
          document.createElement('option');

        option.value = designation;

        option.textContent = T(designation);

        input.append(option);

      });

    } else {

      input = document.createElement('input');

      input.type = 'text';

      input.autocomplete = 'off';

      if (field === 'name') {
        input.maxLength = 100;
      }

      if (field === 'id') {

        input.inputMode = 'numeric';

        input.maxLength = 30;

      }

      if (
        ['level', 'term', 'batch'].includes(field)
      ) {

        input.maxLength = 20;

      }

    }

    input.value = value ?? '';

    return input;

  },


  /* Render dynamic form entries */

  renderList(key) {

    const config = LISTS[key];

    if (!config) return;

    const container =
      document.getElementById(config.box);

    if (!container) return;

    container.replaceChildren();

    const fields = this.getFields(key);


    state[key].forEach((item, index) => {

      const entry =
        document.createElement('div');

      entry.className = 'entry';


      const header =
        document.createElement('div');

      header.className = 'entry-head';


      const heading =
        document.createElement('span');

      const number = state.lang === 'bn'
        ? bnDigits(index + 1)
        : index + 1;

      heading.textContent =
        `${T(config.title)} ${number}`;

      header.append(heading);


      if (state[key].length > 1) {

        const removeButton =
          document.createElement('button');

        removeButton.type = 'button';

        removeButton.textContent = T('Remove');

        removeButton.onclick = () => {

          this.remove(key, index);

        };

        header.append(removeButton);

      }


      const grid =
        document.createElement('div');

      grid.className = 'grid';


      fields.forEach(([field, title]) => {

        const label =
          document.createElement('label');

        const caption =
          document.createElement('span');

        caption.textContent = T(title);

        const input =
          this.createInput(field, item[field]);

        Object.assign(input.dataset, {
          list: key,
          idx: index,
          f: field
        });

        input.required = true;

        input.addEventListener('input', () => {

          item[field] = input.value;

          this.clearError(input);

          App.save();

        });

        label.append(caption, input);

        grid.append(label);

      });


      entry.append(header, grid);

      container.append(entry);

    });

  }

};
