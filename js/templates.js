/* ==========================================
   BAUST ICT COVER PAGE GENERATOR
   Academic Cover Page Templates
========================================== */

const FIXED = {
  uni: 'Bangladesh Army University of Science and Technology (BAUST), Saidpur',
  dept: 'Department of Information and Communication Technology (ICT)'
};

const FIXED_BN = {
  uni: 'বাংলাদেশ আর্মি ইউনিভার্সিটি অব সায়েন্স অ্যান্ড টেকনোলজি (বিএইউএসটি), সৈয়দপুর',
  dept: 'তথ্য ও যোগাযোগ প্রযুক্তি (আইসিটি) বিভাগ'
};


/* Academic color themes */

const THEMES = {
  bw: '#000000',
  navy: '#0F2747',
  royal: '#1D4ED8',
  grey: '#475569',
  charcoal: '#27272A'
};


/* Cover page labels */

const LBL = {

  en: {
    cTitle: 'Course Title',
    cCode: 'Course Code',
    name: 'Name',
    id: 'ID',
    level: 'Level',
    term: 'Term',
    batch: 'Batch',
    dExp: 'Date of Experiment',
    dSub: 'Date of Submission',
    tName: 'Name of Teacher',
    desig: 'Designation',
    sig: 'Signature',
    by: 'Submitted By',
    to: 'Submitted To'
  },

  bn: {
    cTitle: 'কোর্সের শিরোনাম',
    cCode: 'কোর্স কোড',
    name: 'নাম',
    id: 'আইডি',
    level: 'লেভেল',
    term: 'টার্ম',
    batch: 'ব্যাচ',
    dExp: 'পরীক্ষণের তারিখ',
    dSub: 'জমাদানের তারিখ',
    tName: 'শিক্ষকের নাম',
    desig: 'পদবি',
    sig: 'স্বাক্ষর',
    by: 'জমাদানকারী',
    to: 'জমাদান গ্রহণকারী'
  }

};


/* Document type translations */

const DOC_NAMES = {
  'Assignment': 'অ্যাসাইনমেন্ট',
  'Lab Report': 'ল্যাব রিপোর্ট',
  'Project Report': 'প্রজেক্ট রিপোর্ট',
  'Presentation Report': 'প্রেজেন্টেশন রিপোর্ট',
  'Project Proposal': 'প্রজেক্ট প্রপোজাল'
};


/* Teacher designation translations */

const DESIG_BN = {
  'Professor': 'অধ্যাপক',
  'Associate Professor': 'সহযোগী অধ্যাপক',
  'Assistant Professor': 'সহকারী অধ্যাপক',
  'Lecturer': 'প্রভাষক'
};


/* Escape user input */

const esc = value => {

  const characters = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  return String(value ?? '').replace(
    /[&<>"']/g,
    character => characters[character]
  );

};


/* Language detection */

const isBn = data => data.coverLang === 'bn';


/* Compact student information format */

function isCompactDocument(data) {

  return [
    'Presentation Report',
    'Project Proposal'
  ].includes(data?.doc?.type);

}


/* Bengali number conversion */

function bnDigits(value) {

  const digits = '০১২৩৪৫৬৭৮৯';

  return String(value ?? '').replace(
    /\d/g,
    digit => digits[Number(digit)]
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


/* Date formatting */

function fmtDate(value, bengali = false) {

  if (!value) return '';

  const match =
    /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) return '';

  const formatted =
    `${match[3]}/${match[2]}/${match[1]}`;

  return bengali
    ? bnDigits(formatted)
    : formatted;

}

const today = () => fmtDate(isoToday());


/* Document title */

function docLabel(doc, bengali = false) {

  if (doc.type === 'Other') {

    return doc.otherType ||
      (bengali ? 'ডকুমেন্ট' : 'Document');

  }

  if (bengali) {
    return DOC_NAMES[doc.type] || 'ডকুমেন্ট';
  }

  return doc.type || 'Document';

}


/* Document category */

function docKind(doc, bengali = false) {

  const english = {
    'Assignment': 'Assignment',
    'Lab Report': 'Experiment',
    'Project Report': 'Project',
    'Presentation Report': 'Presentation',
    'Project Proposal': 'Project Proposal'
  };

  const bangla = {
    'Assignment': 'অ্যাসাইনমেন্ট',
    'Lab Report': 'পরীক্ষণ',
    'Project Report': 'প্রজেক্ট',
    'Presentation Report': 'প্রেজেন্টেশন',
    'Project Proposal': 'প্রজেক্ট প্রপোজাল'
  };

  const names = bengali ? bangla : english;

  return names[doc.type] ||
    doc.otherType ||
    (bengali ? 'ডকুমেন্ট' : 'Document');

}


function kindNo(doc, bengali = false) {

  return `${docKind(doc, bengali)} ${
    bengali ? 'নম্বর' : 'No'
  }`;

}


function kindName(doc, bengali = false) {

  return `${docKind(doc, bengali)} ${
    bengali ? 'শিরোনাম' : 'Name'
  }`;

}


function desigOf(value, bengali = false) {

  return bengali
    ? DESIG_BN[value] || value
    : value;

}


/* University logo */

function logoImg(src, alt) {

  return `
    <img
      src="${esc(src)}"
      alt="${esc(alt)}"
    >
  `;

}


/* ==========================================
   COVER PAGE BUILDING BLOCKS
========================================== */

const Block = {

  /* University and department */

  head(data) {

    const fixed = isBn(data)
      ? FIXED_BN
      : FIXED;

    return `
      <div class="hd">

        <div class="logos">
          ${logoImg(
            'assets/baust-logo.png',
            'BAUST Logo'
          )}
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


  /* Document heading */

  title(data) {

    return `
      <div class="doctype">
        ${esc(docLabel(data.doc, isBn(data)))}
      </div>
    `;

  },


  /* Academic information */

  fields(data) {

    const doc = data.doc;

    const bengali = isBn(data);

    const labels = LBL[bengali ? 'bn' : 'en'];

    return `
      <div class="fields">

        <p>
          <b>${labels.cTitle}:</b>
          ${esc(doc.courseTitle)}
        </p>

        <p>
          <b>${labels.cCode}:</b>
          ${esc(doc.code)}
        </p>

        ${doc.expNo ? `
          <p>
            <b>${esc(kindNo(doc, bengali))}:</b>

            ${esc(
              bengali
                ? bnDigits(doc.expNo)
                : doc.expNo
            )}
          </p>
        ` : ''}

        <p class="fv">
          <b>${esc(kindName(doc, bengali))}:</b>
          ${esc(doc.title)}
        </p>

        ${doc.desc ? `
          <p class="fv">
            ${esc(doc.desc)}
          </p>
        ` : ''}

      </div>
    `;

  },


  /* Submitted by */

  by(data) {

    const bengali = isBn(data);

    const compact = isCompactDocument(data);

    const labels = LBL[bengali ? 'bn' : 'en'];

    const number = value => {

      return bengali
        ? bnDigits(value)
        : value;

    };

    const students = data.students.map(student => {

      return `
        <div class="ps ${compact ? 'compact-student' : ''}">

          <p>
            ${labels.name}: ${esc(student.name)}
          </p>

          <p>
            ${labels.id}: ${esc(number(student.id))}
          </p>

          ${!compact ? `

            <p>
              ${labels.level}:
              ${esc(number(student.level))}

              <span class="sp"></span>

              ${labels.term}:
              ${esc(number(student.term))}
            </p>

            <p>
              ${labels.batch}:
              ${esc(number(student.batch))}
            </p>

          ` : ''}

        </div>
      `;

    }).join('');

    return `
      <div>

        <h3 class="bh">
          ${labels.by}:
        </h3>

        <div class="box ${compact ? 'compact-box' : ''}">

          ${students}

          <p class="dt">
            ${labels.dExp}:
            ${fmtDate(data.doc.expDate, bengali)}
          </p>

          <p>
            ${labels.dSub}:
            ${fmtDate(data.doc.subDate, bengali)}
          </p>

        </div>

      </div>
    `;

  },


  /* Submitted to */

  to(data) {

    const bengali = isBn(data);

    const labels = LBL[bengali ? 'bn' : 'en'];

    const teachers = data.teachers.map(teacher => `

      <div class="ps">

        <p>
          ${labels.tName}: ${esc(teacher.name)}
        </p>

        <p>
          ${labels.desig}:
          ${esc(desigOf(teacher.desig, bengali))}
        </p>

      </div>

    `).join('');

    return `
      <div>

        <h3 class="bh">
          ${labels.to}:
        </h3>

        <div class="box">

          ${teachers}

          <p class="sig">
            ${labels.sig}:
          </p>

        </div>

      </div>
    `;

  }

};


/* ==========================================
   ACADEMIC COVER PAGE LAYOUT
========================================== */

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
  1: layout,
  2: layout,
  3: layout,
  4: layout,
  5: layout
};
