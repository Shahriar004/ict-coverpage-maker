const Download = {
  fname(ext) {
    const s = state.students[0] && state.students[0].id ? state.students[0].id : 'cover';
    return `BAUST-ICT-${(state.doc.code || 'cover').replace(/\W+/g, '-')}-${s}.${ext}`;
  },
  async capture() {
    if (!window.html2canvas) throw new Error('html2canvas failed to load. Check your internet connection.');
    try { await Promise.all([document.fonts.load('400 20px "Noto Serif Bengali"'), document.fonts.load('700 20px "Noto Serif Bengali"')]); await document.fonts.ready; } catch (e) {}
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;height:1123px';
    const clone = document.getElementById('page').cloneNode(true);
    host.append(clone); document.body.append(host);
    try { return await html2canvas(clone, {scale: 3.125, backgroundColor: '#ffffff', useCORS: true}); }
    finally { host.remove(); }
  },
  save(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  async png() {
    const c = await this.capture();
    c.toBlob(b => this.save(b, this.fname('png')), 'image/png');
  },
  async pdf() {
    const c = await this.capture();
    const {jsPDF} = window.jspdf;
    const pdf = new jsPDF({unit: 'mm', format: 'a4', orientation: 'portrait'});
    pdf.addImage(c.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');
    pdf.save(this.fname('pdf'));
  },
  async img(src, h) {
    try {
      const r = await fetch(src); if (!r.ok) return null;
      const buf = await r.arrayBuffer(), url = URL.createObjectURL(new Blob([buf]));
      const dim = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = url; });
      if (!dim) return null;
      return {buf, w: Math.round(h * dim.width / dim.height), h};
    } catch (e) { return null; }
  },
  async docx() {
    if (!window.docx) throw new Error('docx library failed to load. Check your internet connection.');
    const D = window.docx, col = (THEMES[state.theme] || '#000000').slice(1), d = state.doc, A = D.AlignmentType;
    const bn = isBn(state), L = LBL[bn ? 'bn' : 'en'], F = bn ? FIXED_BN : FIXED;
    const none = {style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF'}, line = {style: D.BorderStyle.SINGLE, size: 6, color: col};
    const noB = {top: none, bottom: none, left: none, right: none};
    const FNT = {ascii: 'Times New Roman', hAnsi: 'Times New Roman', cs: 'Nirmala UI'};
    const R = (t, o = {}) => new D.TextRun({text: t, bold: o.bold, boldComplexScript: o.bold, size: (o.size || 12) * 2, sizeComplexScript: (o.size || 12) * 2, color: o.color || '000000', font: FNT});
    const P = (runs, o = {}) => new D.Paragraph({alignment: o.align, spacing: {before: o.before || 0, after: o.after == null ? 100 : o.after}, children: Array.isArray(runs) ? runs : [runs]});
    const [ict, baust] = await Promise.all([this.img('assets/ict-logo.png', 80), this.img('assets/baust-logo.png', 80)]);
    const im = l => l ? [new D.ImageRun({type: 'png', data: l.buf, transformation: {width: l.w, height: l.h}})] : [R('')];
    const cell = (ch, box) => new D.TableCell({children: ch, width: {size: 50, type: D.WidthType.PERCENTAGE}, borders: box ? {top: line, bottom: line, left: line, right: line} : noB, margins: {top: 120, bottom: 120, left: 160, right: 160}});
    const tbl = rows => new D.Table({width: {size: 100, type: D.WidthType.PERCENTAGE}, borders: {...noB, insideHorizontal: none, insideVertical: none}, rows});
    const kids = [];
    kids.push(tbl([new D.TableRow({children: [cell([P(im(ict), {align: A.LEFT})]), cell([P(im(baust), {align: A.RIGHT})])]})]));
    kids.push(P(R(F.dept, {bold: true, size: 15, color: col}), {align: A.CENTER, before: 120, after: 60}), P(R(F.uni, {bold: true, size: 13, color: col}), {align: A.CENTER, after: 500}));
    kids.push(P(R(docLabel(d, bn), {bold: true, size: 30, color: col}), {align: A.CENTER, after: 500}));
    const fld = (l, v) => P([R(l + ': ', {bold: true, size: 14}), R(v || '', {size: 14})], {after: 200});
    kids.push(fld(L.cTitle, d.courseTitle), fld(L.cCode, d.code));
    if (d.expNo) kids.push(fld(kindNo(d, bn), d.expNo));
    kids.push(P([R(kindName(d, bn) + ': ', {bold: true, size: 14}), R(d.title || '', {size: 14})], {after: d.desc ? 100 : 800}));
    if (d.desc) kids.push(P(R(d.desc, {size: 13}), {after: 800}));
    const by = [], to = [], T12 = t => P(R(t, {size: 12}));
    state.students.forEach(s => { by.push(T12(`${L.name}: ${s.name}`), T12(`${L.id}: ${s.id}`), T12(`${L.level}: ${s.level}     ${L.term}: ${s.term}`), T12(`${L.batch}: ${s.batch}`)); });
    by.push(P(R(`${L.dExp}: ${fmtDate(d.expDate, bn)}`, {size: 12}), {before: 200}), T12(`${L.dSub}: ${fmtDate(d.subDate, bn)}`));
    state.teachers.forEach(t => { to.push(T12(`${L.tName}: ${t.name}`), T12(`${L.desig}: ${desigOf(t.desig, bn)}`)); });
    to.push(P(R(`${L.sig}:`, {size: 12}), {before: 500}));
    kids.push(tbl([
      new D.TableRow({children: [cell([P(R(L.by, {bold: true, size: 14, color: col}))]), cell([P(R(L.to, {bold: true, size: 14, color: col}))])]}),
      new D.TableRow({height: {value: 4200, rule: D.HeightRule.ATLEAST}, children: [cell(by, true), cell(to, true)]})
    ]));
    const b = {style: D.BorderStyle.SINGLE, size: 6, color: col, space: 24};
    const doc = new D.Document({sections: [{properties: {page: {size: {width: 11906, height: 16838}, margin: {top: 1134, bottom: 1134, left: 1134, right: 1134},
      borders: {pageBorders: {display: D.PageBorderDisplay ? D.PageBorderDisplay.ALL_PAGES : 'allPages', offsetFrom: D.PageBorderOffsetFrom ? D.PageBorderOffsetFrom.PAGE : 'page'}, pageBorderTop: b, pageBorderBottom: b, pageBorderLeft: b, pageBorderRight: b}}}, children: kids}]});
    this.save(await D.Packer.toBlob(doc), this.fname('docx'));
  }
};
