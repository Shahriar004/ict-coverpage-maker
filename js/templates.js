/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   Academic Cover Page Templates
========================================== */

const FIXED = {
  dept: 'Department of Information and Communication Technology (ICT)',
  uni: 'Bangladesh Army University of Science and Technology (BAUST), Saidpur'
};

const FIXED_BN = {
  dept: 'তথ্য ও যোগাযোগ প্রযুক্তি (আইসিটি) বিভাগ',
  uni: 'বাংলাদেশ আর্মি ইউনিভার্সিটি অব সায়েন্স অ্যান্ড টেকনোলজি (বিএইউএসটি), সৈয়দপুর'
};

const THEMES = {
  bw: '#000000',
  navy: '#0F2747',
  royal: '#1D4ED8',
  grey: '#475569',
  charcoal: '#27272A'
};

const LBL = {

  en: {
    cTitle: 'Course Title',
    cCode: 'Course Code',
    name: 'Name',
    id: 'Student ID',
    level: 'Level',
    term: 'Term',
    batch: 'Batch',
    dExp: 'Date of Experiment',
    dSub: 'Date of Submission',
    tName: 'Name',
    desig: 'Designation',
    sig: 'Signature',
    by: 'Submitted By',
    to: 'Submitted To'
  },

  bn: {
    cTitle: 'কোর্সের শিরোনাম',
    cCode: 'কোর্স কোড',
    name: 'নাম',
    id: 'শিক্ষার্থী আইডি',
    level: 'লেভেল',
    term: 'টার্ম',
    batch: 'ব্যাচ',
    dExp: 'পরীক্ষণের তারিখ',
    dSub: 'জমাদানের তারিখ',
    tName: 'নাম',
    desig: 'পদবি',
    sig: 'স্বাক্ষর',
    by: 'জমাদানকারী',
    to: 'যাঁর নিকট জমা দেওয়া হচ্ছে'
  }

};

const DOC_NAMES = {

  'Assignment': 'অ্যাসাইনমেন্ট',

  'Lab Report': 'ল্যাব রিপোর্ট',

  'Project Report': 'প্রজেক্ট রিপোর্ট',

  'Presentation Report': 'প্রেজেন্টেশন রিপোর্ট',

  'Project Proposal': 'প্রজেক্ট প্রপোজাল',

  'Other': 'অন্যান্য'

};

const DESIG_BN = {

  'Professor': 'অধ্যাপক',

  'Associate Professor': 'সহযোগী অধ্যাপক',

  'Assistant Professor': 'সহকারী অধ্যাপক',

  'Lecturer': 'প্রভাষক'

};


/* Escape HTML characters */

function esc(value) {

  return String(value ?? '').replace(
    /[&<>"']/g,
    character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]
  );

}


/* Cover page language */

function isBn(data) {

  return data?.coverLang === 'bn';

}


/* Compact document format */

function isCompactDocument(data) {

  return [
    'Presentation Report',
    'Project Proposal'
  ].includes(data?.doc?.type);

}


/* Bengali numbers */

function bnDigits(value) {

  const digits = '০১২৩৪৫৬৭৮৯';

  return String(value ?? '').replace(
    /[0-9]/g,
    number => digits[Number(number)]
  );

}


/* Current local date */

function isoToday() {

  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;

}


/* Format academic dates */

function fmtDate(value, bengali = false) {

  if (!value) return '';

  const parts = String(value).split('-');

  if (parts.length !== 3) {

    return bengali
      ? bnDigits(value)
      : String(value);

  }

  const [year, month, day] = parts;

  const formatted = `${day}/${month}/${year}`;

  return bengali
    ? bnDigits(formatted)
    : formatted;

}


function today(bengali = false) {

  return fmtDate(
    isoToday(),
    bengali
  );

}


/* Document title */

function docLabel(doc = {}, bengali = false) {

  if (doc.type === 'Other') {

    return doc.otherType ||
      (bengali ? 'প্রতিবেদন' : 'Report');

  }

  const type = doc.type || 'Assignment';

  return bengali
    ? DOC_NAMES[type] || type
    : type;

}


/* Document category */

function docKind(doc = {}, bengali = false) {

  const kinds = {

    'Assignment': [
      'Assignment',
      'অ্যাসাইনমেন্ট'
    ],

    'Lab Report': [
      'Experiment',
      'পরীক্ষণ'
    ],

    'Project Report': [
      'Project',
      'প্রজেক্ট'
    ],

    'Presentation Report': [
      'Presentation',
      'প্রেজেন্টেশন'
    ],

    'Project Proposal': [
      'Project Proposal',
      'প্রজেক্ট প্রপোজাল'
    ]

  };

  const kind = kinds[doc.type] ||
    ['Document', 'ডকুমেন্ট'];

  return kind[bengali ? 1 : 0];

}


function kindNo(doc, bengali = false) {

  return `${docKind(doc, bengali)} ${
    bengali ? 'নং' : 'No.'
  }`;

}


function kindName(doc, bengali = false) {

  return `${docKind(doc, bengali)} ${
    bengali ? 'শিরোনাম' : 'Title'
  }`;

}


/* Teacher designation */

function desigOf(value, bengali = false) {

  return bengali
    ? DESIG_BN[value] || value || ''
    : value || '';

}


/* University logo */

function logoImg(
  src = 'assets/baust-logo.png',
  alt = 'BAUST Logo'
) {

  return `
    <img
      src="${esc(src)}"
      alt="${esc(alt)}"
      decoding="async"
    >
  `;

}


/* Cover page building blocks */

const Block = {

  head(data) {

    const fixed = isBn(data)
      ? FIXED_BN
      : FIXED;

    return `
      <div class="hd">

        <div class="logos">
          ${logoImg()}
        </div>

        <div class="dept">
          ${esc(fixed.dept)}
        </div>

        <div class="uni">
          ${esc(fixed.uni)}
        </div>

      </div>
    `;

  },


  title(data) {

    return `
      <div class="doctype">
        ${esc(
          docLabel(data.doc, isBn(data))
        )}
      </div>
    `;

  },


  fields(data) {

    const doc = data.doc || {};

    const bengali = isBn(data);

    const labels = LBL[
      bengali ? 'bn' : 'en'
    ];

    const number = value =>
      bengali ? bnDigits(value) : value;

    return `
      <div class="fields">

        <p>
          <b>${labels.cTitle}:</b>
          <span class="fv">
            ${esc(doc.courseTitle)}
          </span>
        </p>

        <p>
          <b>${labels.cCode}:</b>
          <span class="fv">
            ${esc(doc.code)}
          </span>
        </p>

        <p>
          <b>${kindNo(doc, bengali)}:</b>
          <span class="fv">
            ${esc(number(doc.expNo))}
          </span>
        </p>

        <p>
          <b>${kindName(doc, bengali)}:</b>
          <span class="fv">
            ${esc(doc.title)}
          </span>
        </p>

        ${doc.desc ? `
          <p class="fv">
            ${esc(doc.desc)}
          </p>
        ` : ''}

      </div>
    `;

  },


  by(data) {

    const bengali = isBn(data);

    const compact = isCompactDocument(data);

    const labels = LBL[
      bengali ? 'bn' : 'en'
    ];

    const doc = data.doc || {};

    const students = Array.isArray(data.students)
      ? data.students
      : [];

    const number = value =>
      bengali ? bnDigits(value) : value;

    const entries = students.map(student => `

      <div class="ps ${
        compact ? 'compact-student' : ''
      }">

        <p>
          <b>${labels.name}:</b>
          ${esc(student.name)}
        </p>

        <p>
          <b>${labels.id}:</b>
          ${esc(number(student.id))}
        </p>

        ${!compact ? `

          <p>
            <b>${labels.level}:</b>
            ${esc(number(student.level))}

            <span class="sp"></span>

            <b>${labels.term}:</b>
            ${esc(number(student.term))}
          </p>

          <p>
            <b>${labels.batch}:</b>
            ${esc(number(student.batch))}
          </p>

        ` : ''}

      </div>

    `).join('');

    return `
      <div>

        <div class="bh">
          ${labels.by}:
        </div>

        <div class="box ${
          compact ? 'compact-box' : ''
        }">

          ${entries}

          <div class="dt">

            <p>
              <b>${labels.dExp}:</b>
              ${esc(
                fmtDate(doc.expDate, bengali)
              )}
            </p>

            <p>
              <b>${labels.dSub}:</b>
              ${esc(
                fmtDate(doc.subDate, bengali)
              )}
            </p>

          </div>

        </div>

      </div>
    `;

  },


  to(data) {

    const bengali = isBn(data);

    const labels = LBL[
      bengali ? 'bn' : 'en'
    ];

    const teachers = Array.isArray(data.teachers)
      ? data.teachers
      : [];

    const entries = teachers.map(teacher => `

      <div class="ps">

        <p>
          <b>${labels.tName}:</b>
          ${esc(teacher.name)}
        </p>

        <p>
          <b>${labels.desig}:</b>
          ${esc(
            desigOf(teacher.desig, bengali)
          )}
        </p>

      </div>

    `).join('');

    return `
      <div>

        <div class="bh">
          ${labels.to}:
        </div>

        <div class="box">

          ${entries}

          <div class="sig push">

            ${labels.sig}: __________________

          </div>

        </div>

      </div>
    `;

  }

};


/* Shared academic layout */

function layout(data) {

  return `

    ${Block.head(data)}

    ${Block.title(data)}

    ${Block.fields(data)}

    <div class="boxes">

      ${Block.by(data)}

      ${Block.to(data)}

    </div>

  `;

}


/* Five academic templates */

const Templates = {

  1: data => layout(data),

  2: data => layout(data),

  3: data => layout(data),

  4: data => layout(data),

  5: data => layout(data)

};
