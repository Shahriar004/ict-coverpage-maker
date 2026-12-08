const FIXED = {
  uni: 'Bangladesh Army University of Science and Technology (BAUST), Saidpur',
  dept: 'Department of Information and Communication Technology (ICT)'
};
// Bangla names used on the Bangla cover. Please check the spelling against the official Bangla names.
const FIXED_BN = {
  uni: 'বাংলাদেশ আর্মি ইউনিভার্সিটি অব সায়েন্স অ্যান্ড টেকনোলজি (বাউস্ট), সৈয়দপুর',
  dept: 'তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ (আইসিটি)'
};
const THEMES = {bw:'#000000', navy:'#0b2447', royal:'#1d4ed8', grey:'#555555', charcoal:'#333333'};
const LBL = {
  en: {by:'Submitted By:', to:'Submitted To:', name:'Name', id:'ID', level:'Level', term:'Term', batch:'Batch', dExp:'Date of Experiment', dSub:'Date of Submission', tName:'Name of Teacher', desig:'Designation', sig:'Signature', cTitle:'Course Title', cCode:'Course Code'},
  bn: {by:'জমাদানকারী:', to:'জমা গ্রহণকারী:', name:'নাম', id:'আইডি', level:'লেভেল', term:'টার্ম', batch:'ব্যাচ', dExp:'এক্সপেরিমেন্টের তারিখ', dSub:'জমা দেওয়ার তারিখ', tName:'শিক্ষকের নাম', desig:'পদবী', sig:'স্বাক্ষর', cTitle:'কোর্সের নাম', cCode:'কোর্স কোড'}
};
const TYPE_BN = {'Assignment':'অ্যাসাইনমেন্ট', 'Lab Report':'ল্যাব রিপোর্ট', 'Project Report':'প্রজেক্ট রিপোর্ট', 'Presentation Report':'প্রেজেন্টেশন রিপোর্ট'};
const KIND_BN = {'Assignment':'অ্যাসাইনমেন্ট', 'Lab Report':'এক্সপেরিমেন্ট', 'Project Report':'প্রজেক্ট', 'Presentation Report':'প্রেজেন্টেশন'};
const KIND_EN = {'Assignment':'Assignment', 'Lab Report':'Experiment', 'Project Report':'Project', 'Presentation Report':'Presentation'};
const DESIG_BN = {'Professor':'অধ্যাপক', 'Associate Professor':'সহযোগী অধ্যাপক', 'Assistant Professor':'সহকারী অধ্যাপক', 'Lecturer':'প্রভাষক'};

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isBn = s => !!s && s.coverLang === 'bn';
const bnDigits = v => String(v).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const fmtDate = (v, bn) => {
  if (!v) return '';
  const t = new Date(v + 'T00:00:00').toLocaleDateString('en-GB', {day:'2-digit', month:'2-digit', year:'numeric'});
  return bn ? bnDigits(t) : t;
};
const otherOr = (d, fb) => d.otherType || fb;
const docLabel = (d, bn) => (bn && TYPE_BN[d.type]) || (d.type === 'Other' ? d.otherType : d.type) || (bn ? 'ডকুমেন্ট' : 'Document');
const kindOf = (d, bn) => bn ? (KIND_BN[d.type] || otherOr(d, 'ডকুমেন্ট')) : (KIND_EN[d.type] || otherOr(d, 'Document'));
const kindNo = (d, bn) => bn ? `${kindOf(d, true)} নং` : `${kindOf(d)} No`;
const kindName = (d, bn) => bn ? kindOf(d, true) + (KIND_BN[d.type] ? 'ের নাম' : '-এর নাম') : `${kindOf(d)} Name`;
const desigOf = (v, bn) => bn ? (DESIG_BN[v] || v) : v;
const isoToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const logoImg = (src, alt) => `<img src="${src}" alt="${alt}" onerror="this.outerHTML='<span class=&quot;logo-ph&quot;>${alt} logo missing</span>'">`;

const Block = {
  head: s => { const F = isBn(s) ? FIXED_BN : FIXED; return `<div class="hd"><div class="logos">${logoImg('assets/ict-logo.png','ICT')}${logoImg('assets/baust-logo.png','BAUST')}</div>
    <div class="dept">${F.dept}</div><div class="uni">${F.uni}</div></div>`; },
  title: s => `<div class="doctype">${esc(docLabel(s.doc, isBn(s)))}</div>`,
  fields(s) {
    const d = s.doc, bn = isBn(s), L = LBL[bn ? 'bn' : 'en'];
    return `<div class="fields"><p><b>${L.cTitle}:</b> ${esc(d.courseTitle)}</p><p><b>${L.cCode}:</b> ${esc(d.code)}</p>
      ${d.expNo ? `<p><b>${kindNo(d, bn)}:</b> ${esc(d.expNo)}</p>` : ''}
      <p class="fv"><b>${kindName(d, bn)}:</b> ${esc(d.title)}</p>${d.desc ? `<p class="fv">${esc(d.desc)}</p>` : ''}</div>`;
  },
  by(s) {
    const bn = isBn(s), L = LBL[bn ? 'bn' : 'en'];
    return `<div><h3 class="bh">${L.by}</h3><div class="box">${s.students.map(p => `<div class="ps">
      <p>${L.name}: ${esc(p.name)}</p><p>${L.id}: ${esc(p.id)}</p>
      <p>${L.level}: ${esc(p.level)}<span class="sp"></span>${L.term}: ${esc(p.term)}</p>
      <p>${L.batch}: ${esc(p.batch)}</p>
      </div>`).join('')}
    <p class="dt">${L.dExp}: ${fmtDate(s.doc.expDate, bn)}</p><p>${L.dSub}: ${fmtDate(s.doc.subDate, bn)}</p></div></div>`;
  },
  to(s) {
    const bn = isBn(s), L = LBL[bn ? 'bn' : 'en'];
    return `<div><h3 class="bh">${L.to}</h3><div class="box">${s.teachers.map(t => `<div class="ps">
      <p>${L.tName}: ${esc(t.name)}</p><p>${L.desig}: ${esc(desigOf(t.desig, bn))}</p></div>`).join('')}
    <p class="sig">${L.sig}:</p></div></div>`;
  }
};

const layout = s => Block.head(s) + Block.title(s) + Block.fields(s) + `<div class="boxes">${Block.by(s)}${Block.to(s)}</div>`;
const Templates = {1: layout, 2: layout, 3: layout, 4: layout, 5: layout};
