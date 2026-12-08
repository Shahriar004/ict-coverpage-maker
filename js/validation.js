const Validation = {
  clear(root){root.querySelectorAll('.invalid').forEach(e=>e.classList.remove('invalid'));root.querySelectorAll('.msg').forEach(e=>e.remove());},
  mark(el,text){el.classList.add('invalid');const m=document.createElement('span');m.className='msg';m.textContent=T(text);el.insertAdjacentElement('afterend',m);},
  // returns true when the step is valid; marks bad inputs on screen
  check(step,state,root){
    this.clear(root);
    const bad=[];
    const need=(el,v,t)=>{if(!String(v||'').trim()&&el){this.mark(el,t||'This field is required.');bad.push(el);}};
    const $=id=>document.getElementById(id);
    if(step===1){
      need($('f_type'),state.doc.type,'Choose a document type.');
      if(state.doc.type==='Other')need($('f_otherType'),state.doc.otherType);
      need($('f_expNo'),state.doc.expNo);
      need($('f_expDate'),state.doc.expDate);
      need($('f_subDate'),state.doc.subDate);
      need($('f_code'),state.doc.code,'Enter the course code.');
      need($('f_courseTitle'),state.doc.courseTitle,'Enter the course title.');
      need($('f_title'),state.doc.title,'Enter the title.');
    }
    if(step===2)state.teachers.forEach((t,i)=>['name','desig'].forEach(f=>need(root.querySelector(`[data-list=teachers][data-idx="${i}"][data-f=${f}]`),t[f])));
    if(step===3)state.students.forEach((s,i)=>['name','id','level','term','batch'].forEach(f=>need(root.querySelector(`[data-list=students][data-idx="${i}"][data-f=${f}]`),s[f],f==='id'?'Student ID is required.':null)));
    if(bad.length){bad[0].focus();bad[0].scrollIntoView({block:'center',behavior:'smooth'});}
    return bad.length===0;
  }
};
