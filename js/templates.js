const FIXED = {
  uni: 'Bangladesh Army University of Science and Technology (BAUST), Saidpur',
  dept: 'Department of Information and Communication Technology (ICT)'
};
const THEMES = {bw:'#000000', navy:'#0b2447', royal:'#1d4ed8', grey:'#555555', charcoal:'#333333'};

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => new Date().toLocaleDateString('en-GB', {day:'2-digit', month:'2-digit', year:'numeric'});
const docLabel = d => (d.type === 'Other' ? d.otherType : d.type) || 'Document';
const docKind = d => ({'Assignment':'Assignment','Lab Report':'Experiment','Project Report':'Project','Presentation Report':'Presentation'}[d.type] || d.otherType || 'Document');
const fmtDate = v => v ? new Date(v + 'T00:00:00').toLocaleDateString('en-GB', {day:'2-digit', month:'2-digit', year:'numeric'}) : '';
const isoToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const logoImg = (src, alt) => `<img src="${src}" alt="${alt}" onerror="this.outerHTML='<span class=&quot;logo-ph&quot;>${alt} logo missing</span>'">`;

const Block = {
  head: () => `<div class="hd"><div class="logos">${logoImg('assets/ict-logo.png','ICT')}${logoImg('assets/baust-logo.png','BAUST')}</div>
    <div class="dept">${FIXED.dept}</div><div class="uni">${FIXED.uni}</div></div>`,
  title: s => `<div class="doctype">${esc(docLabel(s.doc))}</div>`,
  fields(s) {
    const d = s.doc, k = esc(docKind(d));
    return `<div class="fields"><p><b>Course Title:</b> ${esc(d.courseTitle)}</p><p><b>Course Code:</b> ${esc(d.code)}</p>
      ${d.expNo ? `<p><b>${k} No:</b> ${esc(d.expNo)}</p>` : ''}
      <p class="fv"><b>${k} Name:</b> ${esc(d.title)}</p>${d.desc ? `<p class="fv">${esc(d.desc)}</p>` : ''}</div>`;
  },
  by: s => `<div><h3 class="bh">Submitted By:</h3><div class="box">${s.students.map(p => `<div class="ps">
      <p>Name: ${esc(p.name)}</p><p>ID: ${esc(p.id)}</p>
      <p>Level: ${esc(p.level)}<span class="sp"></span>Term: ${esc(p.term)}</p>
      <p>Batch: ${esc(p.batch)}</p>
      </div>`).join('')}
    <p class="dt">Date of Experiment: ${fmtDate(s.doc.expDate)}</p><p>Date of Submission: ${fmtDate(s.doc.subDate)}</p></div></div>`,
  to: s => `<div><h3 class="bh">Submitted To:</h3><div class="box">${s.teachers.map(t => `<div class="ps">
      <p>Name of Teacher: ${esc(t.name)}</p><p>Designation: ${esc(t.desig)}</p></div>`).join('')}
    <p class="sig">Signature:</p></div></div>`
};

const layout = s => Block.head() + Block.title(s) + Block.fields(s) + `<div class="boxes">${Block.by(s)}${Block.to(s)}</div>`;
const Templates = {1: layout, 2: layout, 3: layout, 4: layout, 5: layout};
