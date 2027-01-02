(function(){
'use strict';
const DATA = window.APP_DATA;
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
const mem = {};
const store = {
  get(k,d){ try{ const v=localStorage.getItem(k); return v==null?(k in mem?mem[k]:d):JSON.parse(v);}catch(e){ return k in mem?mem[k]:d; } },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} mem[k]=v; },
  del(k){ try{ localStorage.removeItem(k); }catch(e){} delete mem[k]; }
};
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ىئ]/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase();
const todayISO = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const dateKey = s => { const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(s||'').trim()); return m?m[3]+m[2].padStart(2,'0')+m[1].padStart(2,'0'):String(s||''); };
const AR_MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function fmtDateLong(s){
  const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(s||'').trim());
  if(!m) return fmtDate(s);
  const d=Number(m[1]), mo=Number(m[2]);
  if(mo<1||mo>12) return fmtDate(s);
  return String(d).padStart(2,'0')+' '+AR_MONTHS[mo-1]+' '+m[3];
}
const fmtDate = s => { if(!s) return ''; s=String(s).trim(); if(/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) return s; const p=s.split('-'); return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:s; };
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function arCount(n,sing,plur){ n=Number(n)||0; return n+' '+((n>=3&&n<=10)?plur:sing); }

const ICONS={
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
 book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
 check:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
 alert:'<path d="M12 3 2.5 20h19L12 3z"/><path d="M12 9v5"/><circle cx="12" cy="17" r=".6"/>',
 shield:'<path d="M12 3 20 6v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"/><path d="M12 8v4"/><circle cx="12" cy="15" r=".6"/>',
 chart:'<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M2 20h20"/>',
 scaffold:'<path d="M4 4v16"/><path d="M20 4v16"/><path d="M4 8h16"/><path d="M4 14h16"/><path d="M8 8v6"/><path d="M16 8v6"/>',
 excavation:'<path d="M3 20h18"/><path d="m5 20 4-10h6l4 10"/><path d="M12 10V4"/><path d="m9 6 3-3 3 3"/>',
 lifting:'<path d="M4 21h16"/><path d="M6 21V7h12v14"/><path d="M6 7 12 3l6 4"/><path d="M12 11v6"/><path d="M9 14h6"/>',
 electrical:'<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
 ladder:'<path d="M7 3v18"/><path d="M17 3v18"/><path d="M7 7h10"/><path d="M7 12h10"/><path d="M7 17h10"/>',
 fire:'<path d="M12 3c1 3 4 4.5 4 8a4 4 0 0 1-8 0c0-1.5.7-2.8 1.5-4 .5 1.5 1.3 2 2 2 .5-2 .3-4 .5-6z"/><path d="M6 21h12"/>',
 print:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 17h12v4H6z"/>',
 download:'<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 21h16"/>'
};
function svg(name,size){ size=size||20; return '<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[name]||'')+'</svg>'; }

const lawById = id => DATA.laws.find(l=>l.id===id);
const VERIFIED = {labor2025:true, dec249:false, dec250:false, insurance148:false, env1994:false};
const articleById = id => DATA.articles.find(a=>a.id===id);
let toastTimer=null;
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.hidden=false; clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.hidden=true,2200); }
function download(name, content, type){
  const blob = content instanceof Blob ? content : new Blob([content], {type:type||'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); }, 500);
}
function csvCell(v){ return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'; }
function downloadCSV(name, rows){ const csv='\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n'); download(name,csv,'text/csv;charset=utf-8'); }

/* ---------- Navigation ---------- */
const SECTORS=['مواقع','مصانع','فنادق'];
function getSector(){ const v=store.get('safety_sector','مواقع'); return SECTORS.includes(v)?v:'مواقع'; }
function setSector(v){ if(!SECTORS.includes(v)) return; store.set('safety_sector',v); renderSectorPick(); if(currentView==='audits') renderAudits(); if(currentView==='exams') renderExams(); if(currentView==='home') renderHome(); toast('القطاع: '+v); }
function renderSectorPick(){
  const el=$('#sectorPick'); if(!el) return;
  el.innerHTML=`<div class="sector-label">القطاع</div><div class="sector-btns">${SECTORS.map(x=>`<button class="chip ${getSector()===x?'active':''}" data-sector="${x}">${x}</button>`).join('')}</div>`;
  const sub=document.querySelector('.brand-sub'); if(sub) sub.textContent='منصة الممارس • '+getSector();
}
const views = ['home','library','standards','checklists','permits','talks','training','ppe','field','audits','exams','assets','chems','fire','jsa','certs','dash','ctr','env','moc','emergency','risks','incidents','settings'];
let currentView='home';
function go(view){
  if(!views.includes(view)) view='home';
  currentView=view;
  $$('.view').forEach(v=>v.hidden = v.id !== 'view-'+view);
  $$('#bottomNav button').forEach(b=>b.classList.toggle('active', b.dataset.go===view));
  closeDrawer();
  window.scrollTo(0,0);
  if(view==='library') renderLibrary();
  if(view==='standards') renderStandards();
  if(view==='checklists') { if(!openChecklistId) renderChecklistCards(); }
  if(view==='permits') renderPermits();
  if(view==='talks') renderTalks();
  if(view==='training') renderTraining();
  if(view==='ppe') renderPpe();
  if(view==='field') renderField();
  if(view==='audits') renderAudits();
  if(view==='exams') renderExams();
  if(view==='assets') renderAssets();
  if(view==='chems') renderChems();
  if(view==='fire') renderFire();
  if(view==='jsa') renderJsa();
  if(view==='certs') renderCerts();
  if(view==='dash') renderDash();
  if(view==='ctr') renderContractors();
  if(view==='env') renderEnv();
  if(view==='moc') renderMoc();
  if(view==='emergency') renderEmergency();
  if(view==='risks') renderRisks();
  if(view==='incidents') renderIncidents();
  if(view==='settings') renderSettings();
  if(view==='home') renderHome();
  renderSectorPick();
}
function openDrawer(){ $('#drawer').classList.add('open'); $('#scrim').classList.add('show'); $('#drawer').setAttribute('aria-hidden','false'); }
function closeDrawer(){ $('#drawer').classList.remove('open'); $('#scrim').classList.remove('show'); $('#drawer').setAttribute('aria-hidden','true'); }

/* ---------- Home ---------- */
function renderHome(){
  const risks=store.get('safety_risks',[]), inc=store.get('safety_incidents',[]);
  const stats=[
    ['مادة قانونية', DATA.articles.length],
    ['قائمة فحص', DATA.checklists.length],
    ['خطر مسجل', risks.length],
    ['حادث مسجل', inc.length]
  ];
  $('#homeStats').innerHTML = stats.map(([l,n])=>`<div class="stat"><b>${n}</b><span>${l}</span></div>`).join('');
}

/* ---------- Library ---------- */
let lawFilter='all', lawQuery='';
function renderLibrary(){
  const CHIP={labor2025:'قانون العمل 2025',dec249:'قرار 249',dec250:'قرار 250',insurance148:'التأمينات 148',env1994:'البيئة 4'};
  const filters=[['all','الكل'],...DATA.laws.map(l=>[l.id,CHIP[l.id]||l.short])];
  $('#lawFilters').innerHTML = filters.map(([id,label])=>`<button class="chip ${lawFilter===id?'active':''}" data-lawfilter="${id}">${esc(label)}</button>`).join('');
  const tokens = norm(lawQuery).replace(/ماده/g,' ').split(/\s+/).filter(Boolean);
  let list = DATA.articles.filter(a=>{
    if(lawFilter!=='all' && a.law!==lawFilter) return false;
    if(!tokens.length) return true;
    const hay = norm(a.label+' '+(a.topic||'')+' '+a.text+' '+(a.tags||[]).join(' ')+' '+lawById(a.law).short+' '+a.n);
    return tokens.every(t=>hay.includes(t));
  });
  // sort: exact article number first
  const qnum = parseInt(norm(lawQuery).replace(/[^0-9]/g,''),10);
  if(!isNaN(qnum) && tokens.length){ list.sort((a,b)=>(a.n===qnum?0:1)-(b.n===qnum?0:1)); }
  $('#lawCount').textContent = list.length ? arCount(list.length,'مادة','مواد') : '';
  $('#lawEmpty').hidden = list.length>0;
  $('#lawResults').innerHTML = list.map(a=>{
    const law=lawById(a.law);
    return `<article class="card article-card" data-artid="${a.id}">
      <div class="article-top">
        <div class="article-meta"><span class="badge">${esc(law.short)}</span><span class="article-num">${esc(a.label)}</span>${VERIFIED[a.law]?'<span class="badge" style="background:#e6f6ec;color:#15803d">مُتحقق</span>':'<span class="badge orange">منقول — غير متحقق</span>'}</div>
        <button class="article-toggle" data-toggle="${a.id}">عرض</button>
      </div>
      ${a.topic?`<div style="font-size:12.5px;font-weight:700;color:#0f766e;margin-top:4px">${esc(a.topic)}</div>`:''}
      <div class="article-text">${esc(a.text)}</div>
      <div class="article-full" hidden></div>
      <div class="article-foot" hidden>
        <a class="link-btn" href="${esc(law.url)}" target="_blank" rel="noopener">المصدر: ${esc(law.source)}</a>
        <button class="link-btn" data-copy="${a.id}">نسخ النص</button>
      </div>
    </article>`;
  }).join('');
}
function openArticle(id){
  const a=articleById(id); if(!a) return;
  const law=lawById(a.law);
  $('#modalTitle').textContent = law.short+' — '+a.label+(a.topic?' — '+a.topic:'');
  const vnote = VERIFIED[a.law]
    ? '<div style="background:#e6f6ec;border:1px solid #b9e2c5;border-radius:10px;padding:8px 10px;font-size:12px;color:#14532d;margin-bottom:10px">حالة التحقق: تمت مطابقة النص مع نسخة الجريدة الرسمية المنشورة.</div>'
    : '<div style="background:#fff4dc;border:1px solid #f6dfb0;border-radius:10px;padding:8px 10px;font-size:12px;color:#5a3c05;margin-bottom:10px">⚠ حالة التحقق: هذه المادة منقولة من مصدر ثانوي ولم تتم مطابقتها على الجريدة الرسمية. راجع النص الرسمي قبل الاعتماد.</div>';
  $('#modalBody').innerHTML = vnote + `<div style="white-space:pre-wrap">${esc(a.text)}</div>
    <div class="small muted" style="margin-top:12px">المصدر: ${esc(law.title)} — ${esc(law.source)}</div>
    <div style="margin-top:6px"><a class="link-btn" href="${esc(law.url)}" target="_blank" rel="noopener">فتح المرجع</a></div>`;
  openModal();
}
function openModal(){ $('#modal').hidden=false; document.body.style.overflow='hidden'; }
function closeModal(){ $('#modal').hidden=true; document.body.style.overflow=''; }

/* ---------- Standards ---------- */
function renderStandards(){
  $('#standardsList').innerHTML = DATA.standards.map(s=>`<article class="card std-card">
    <h3>${esc(s.title)} <span class="badge ${s.badge==='مصري'?'orange':''}">${esc(s.badge)}</span><span class="badge gray">ملخص استرشادي</span></h3>
    <div class="std-sub">${esc(s.sub)}</div>
    <div class="std-desc">${esc(s.desc)}</div>
    <ul class="std-points">${s.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
    <div class="std-use"><b>الاستخدام العملي:</b> ${esc(s.use)}</div>
    <div class="small muted" style="margin-top:6px">هذا ملخص استرشادي وليس النص الرسمي للمعيار.</div>
    <div class="std-foot"><a class="link-btn" href="${esc(s.url)}" target="_blank" rel="noopener">المصدر الرسمي</a></div>
  </article>`).join('');
}

/* ---------- Checklists ---------- */
let openChecklistId=null;
function checkState(id){ const all=store.get('safety_checklists',{}); return all[id]||{checked:[],notes:{}}; }
function saveCheckState(id,st){ const all=store.get('safety_checklists',{}); all[id]=st; store.set('safety_checklists',all); }
function checklistProgress(cl){
  const st=checkState(cl.id); const done=cl.items.filter((_,i)=>st.checked.includes(i)).length;
  return {done,total:cl.items.length,pct:Math.round(done/cl.items.length*100)};
}
function renderChecklistCards(){
  openChecklistId=null;
  $('#checklistDetail').hidden=true; $('#checklistDetail').innerHTML='';
  $('#checklistCards').hidden=false;
  $('#checklistCards').innerHTML = DATA.checklists.map(cl=>{
    const p=checklistProgress(cl);
    return `<button class="check-card" data-checklist="${cl.id}">
      <div class="c-ico">${svg(cl.icon,28)}</div><h3>${esc(cl.title)}</h3><p>${esc(cl.desc)}</p>
      <div class="c-prog">${p.done} / ${p.total} • ${p.pct}%</div>
    </button>`;
  }).join('');
}
function openChecklist(id){
  const cl=DATA.checklists.find(c=>c.id===id); if(!cl) return;
  openChecklistId=id;
  const st=checkState(id);
  const p=checklistProgress(cl);
  const setting=store.get('safety_settings',{});
  $('#checklistCards').hidden=true;
  const detail=$('#checklistDetail'); detail.hidden=false;
  detail.innerHTML = `
    <div class="check-head">
      <div class="check-head-top"><h2 style="display:flex;align-items:center;gap:7px">${svg(cl.icon,24)} ${esc(cl.title)}</h2><button class="btn btn-light no-print" id="backToChecklists">رجوع</button></div>
      <div class="muted small">${setting.facility?esc(setting.facility)+' — ':''}${esc(cl.desc)}</div>
      <div class="progress"><i id="clProgBar" style="width:${p.pct}%"></i></div>
      <div class="check-progress-text"><span id="clProgText">${p.done} من ${p.total} منجز</span><span id="clProgPct">${p.pct}%</span></div>
    </div>
    <div style="background:#fff4dc;border:1px solid #f6dfb0;border-radius:12px;padding:8px 10px;font-size:11.5px;color:#5a3c05;margin-bottom:8px">
      <b>حالة التحقق:</b> البنود مستندة إلى قرار وزير العمل 250/2026 وقانون العمل 14/2025. مواد القرار 250 منقولة من مصدر ثانوي ولم تتم مطابقتها على الجريدة الرسمية؛ اضغط على أي مرجع لمراجعة نص المادة وحالة التحقق.
      ${cl.id==='scaffold'?'<br><b>المراجع:</b> بنود السقالات (1–15) من المادة 24 لأنها تجمع اشتراطات السقالات كاملة، والبند 16 من المادة 60 (تصاريح العمل)، والبند 17 من المادة 58 (مهمات الوقاية).':''}
    </div>
    <div class="checklist-actions no-print">
      <button class="btn btn-primary" id="printChecklist">${svg('print',16)} طباعة القائمة</button>
      <button class="btn btn-light" id="resetChecklist">إعادة تعيين</button>
    </div>
    <div class="check-items">${cl.items.map((it,i)=>{
      const done=st.checked.includes(i);
      return `<div class="check-item ${done?'done':''}" data-ci="${i}">
        <input type="checkbox" id="ci-${i}" ${done?'checked':''} aria-label="${esc(it[0])}">
        <div class="ci-body">
          <label class="ci-text" for="ci-${i}">${esc(it[0])}</label>
          <div class="ci-refs">${it[1].map(rid=>{const a=articleById(rid);return a?`<button class="ref-chip" data-ref="${rid}">${esc(lawById(a.law).short)} ${esc(a.label)}</button>`:''}).join('')}</div>
          <textarea class="check-note" data-note="${i}" placeholder="ملاحظة / إجراء تصحيحي..." rows="1">${esc(st.notes[i]||'')}</textarea>
        </div>
      </div>`;
    }).join('')}</div>
    <div class="legal-footnote">المراجع القانونية: قرار وزير العمل 250/2026 وقانون العمل 14/2025. اضغط على أي مرجع لعرض نص المادة.</div>`;
  window.scrollTo(0,0);
}
function updateChecklistProgress(){
  const cl=DATA.checklists.find(c=>c.id===openChecklistId); if(!cl) return;
  const p=checklistProgress(cl);
  $('#clProgBar').style.width=p.pct+'%';
  $('#clProgText').textContent=`${p.done} من ${p.total} منجز`;
  const pct=$('#clProgPct'); if(pct) pct.textContent=p.pct+'%';
}

/* ---------- Emergency plan ---------- */
const emgFields = [
  ['facility','اسم المنشأة / المشروع','مثال: شركة المقاولات — موقع كفر الزيات'],
  ['address','العنوان / الموقع',''],
  ['activity','نشاط المنشأة','مثال: أعمال مدنية وإنشاءات'],
  ['workers','عدد العاملين',''],
  ['area','المبنى / المساحة / عدد الطوابق',''],
  ['officer','مسؤول السلامة والصحة المهنية',''],
  ['phone','رقم التواصل',''],
  ['team','فريق الطوارئ (الاسم — المهمة)','مثال: أحمد — قائد الإخلاء؛ محمود — الإسعاف؛ ...'],
  ['assembly','نقطة التجمع','مثال: الساحة الشمالية أمام البوابة 2'],
  ['exits','مخارج الطوارئ ومسارات الإخلاء',''],
  ['fire','معدات مكافحة الحريق','مثال: 6 طفايات بودرة، صنابير حريق...'],
  ['firstaid','الإسعافات الأولية','مثال: حقيبة إسعاف في مكتب الموقع + غرفة الإسعاف'],
  ['hazmat','المواد الخطرة المخزنة',''],
  ['contacts','جهات الاتصال الطارئة','الحماية المدنية 180، الإسعاف 123، الشرطة 122'],
  ['drillDate','تاريخ تجربة الإخلاء المخططة',''],
  ['drillTime','زمن الإخلاء المستهدف (دقيقة)','']
];
const emgScenarios = [['fire','حريق'],['chemical','تسرب مواد كيميائية'],['injury','إصابة / حالة طبية طارئة'],['collapse','انهيار / زلزال'],['power','انقطاع كهرباء'],['gas','تسرب غاز']];
function emgFormData(){
  const saved=store.get('safety_emg_form',{});
  return saved;
}
function renderEmergency(){
  const savedPlan=emgFormData();
  if($('#emgOutput').dataset.generated==='1' || savedPlan.planHtml){
    if(savedPlan.planHtml && !$('#emgOutput').innerHTML.trim()){
      $('#emgOutput').innerHTML='<div class="plan-actions no-print"><button class="btn btn-primary" id="exportPlanWord">'+svg('download',16)+' تصدير Word</button><button class="btn btn-light" id="printPlan">'+svg('print',16)+' طباعة / PDF</button><button class="btn btn-light" id="editPlanToggle">تعديل</button><button class="btn btn-light" id="newPlan">إنشاء خطة جديدة</button></div>'+savedPlan.planHtml;
      $('#emgOutput').dataset.generated='1';
    }
    $('#emgOutput').hidden=false; $('#emgForm').style.display='none'; return;
  }
  $('#emgForm').style.display='';
  const s=emgFormData();
  const setting=store.get('safety_settings',{});
  const f=(k,label,ph)=>`<label class="field"><span>${label}</span><input data-emg="${k}" value="${esc(s[k]!==undefined?s[k]:(setting[k]||''))}" placeholder="${esc(ph||'')}"></label>`;
  $('#emgForm').innerHTML = `
    <div class="field-row">${f('facility','اسم المنشأة / المشروع','')}${f('activity','نشاط المنشأة','')}</div>
    ${f('address','العنوان / الموقع','')}
    <div class="field-row three">${f('workers','عدد العاملين','')}${f('area','المبنى / المساحة / الطوابق','')}${f('phone','رقم التواصل','')}</div>
    ${f('officer','مسؤول السلامة والصحة المهنية','')}
    ${f('team','فريق الطوارئ (الاسم — المهمة)','قائد إخلاء، مسؤول إنذار، مسعف، مسؤول إطفاء...')}
    ${f('assembly','نقطة التجمع','')}
    ${f('exits','مخارج الطوارئ ومسارات الإخلاء','')}
    <div class="field-row">${f('fire','معدات مكافحة الحريق','')}${f('firstaid','الإسعافات الأولية','')}</div>
    ${f('hazmat','المواد الخطرة المخزنة','')}
    ${f('contacts','جهات الاتصال الطارئة','الحماية المدنية 180، الإسعاف 123، الشرطة 122')}
    <div class="field"><span>سيناريوهات الطوارئ المشمولة</span><div class="chips" style="padding:2px 0 4px">${emgScenarios.map(([k,l])=>`<label class="chip" style="display:inline-flex;gap:5px;align-items:center"><input type="checkbox" data-emgsc="${k}" ${((s.scenarios&&s.scenarios.includes(k))||(!s.scenarios&&['fire','injury'].includes(k)))?'checked':''}> ${l}</label>`).join('')}</div></div>
    <div class="field-row">${f('drillDate','تاريخ تجربة الإخلاء المخططة','')}${f('drillTime','زمن الإخلاء المستهدف (دقيقة)','')}</div>
    <div class="form-actions"><button class="btn btn-primary" id="generatePlan">إنشاء الخطة</button><button class="btn btn-light" id="clearEmgForm">تفريغ الحقول</button></div>`;
  if(s.planHtml && $('#emgOutput').innerHTML.trim()===''){ $('#emgOutput').innerHTML=s.planHtml; $('#emgOutput').hidden=false; $('#emgOutput').dataset.generated='1'; }
}
function collectEmg(){
  const o={};
  $$('[data-emg]').forEach(el=>o[el.dataset.emg]=el.value.trim());
  o.scenarios=$$('[data-emgsc]').filter(x=>x.checked).map(x=>x.dataset.emgsc);
  return o;
}
function buildPlanHtml(d){
  const sc = emgScenarios.filter(([k])=>d.scenarios.includes(k)).map(([,l])=>l);
  const teamLines = (d.team||'').split(/[؛;\n]+/).map(x=>x.trim()).filter(Boolean);
  const teamRows = teamLines.length ? teamLines.map(l=>{const p=l.split(/[—\-–:]+/);return `<tr><td>${esc((p[0]||'').trim())}</td><td>${esc((p.slice(1).join(' - ')||'').trim())}</td></tr>`}).join('') : '<tr><td>—</td><td>—</td></tr>';
  const scenarioText = sc.length?sc.join('، '):'حريق، إصابة';
  const now=new Date(); const stamp=fmtDate(todayISO());
  return `<div class="plan-paper" contenteditable="true" id="planPaper">
    <h1>خطة الطوارئ والإخلاء</h1>
    <div class="plan-meta">${esc(d.facility||'اسم المنشأة')} — ${esc(d.address||'العنوان')} • تاريخ الإعداد: ${stamp}</div>

    <h2>1. بيانات المنشأة</h2>
    <table><tr><th>البيان</th><th>التفاصيل</th></tr>
      <tr><td>اسم المنشأة / المشروع</td><td>${esc(d.facility||'—')}</td></tr>
      <tr><td>العنوان / الموقع</td><td>${esc(d.address||'—')}</td></tr>
      <tr><td>النشاط</td><td>${esc(d.activity||'—')}</td></tr>
      <tr><td>عدد العاملين</td><td>${esc(d.workers||'—')}</td></tr>
      <tr><td>المبنى / المساحة / الطوابق</td><td>${esc(d.area||'—')}</td></tr>
      <tr><td>مسؤول السلامة والصحة المهنية</td><td>${esc(d.officer||'—')} — ${esc(d.phone||'—')}</td></tr>
      <tr><td>نقطة التجمع</td><td>${esc(d.assembly||'—')}</td></tr>
    </table>

    <h2>2. الغرض والنطاق</h2>
    <p>تحدد هذه الخطة الإجراءات الواجبة لحماية العاملين والمترددين والمنشأة عند وقوع طارئ، وتشمل ${esc(scenarioText)}. وتُطبَّق على جميع العاملين والمقاولين والزوار داخل نطاق المنشأة.</p>
    <p>تُراجع الخطة سنوياً أو عند تغيير النشاط أو المبنى أو المواد المخزنة أو بعد أي حادث جسيم، وتُبلَّغ الجهات المختصة بالتعديلات وفقاً للمادة (253) من قانون العمل رقم 14 لسنة 2025 والمادة (6) من قرار وزير العمل رقم 250 لسنة 2026.</p>

    <h2>3. سيناريوهات الطوارئ المحتملة</h2>
    <ul>${(sc.length?sc:['حريق','إصابة']).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>

    <h2>4. فريق الطوارئ والمسؤوليات</h2>
    <table><tr><th>الاسم</th><th>المهمة / المسؤولية</th></tr>${teamRows}</table>
    <p>قائد الطوارئ: ${esc(d.officer||'—')} — يتولى التنسيق مع الجهات الخارجية وإعلان حالة الطوارئ.</p>

    <h2>5. الإبلاغ والإنذار</h2>
    <ul>
      <li>عند اكتشاف الخطر: إبلاغ فوري للمشرف المباشر ومسؤول السلامة، وتشغيل جرس/إنذار الطوارئ.</li>
      <li>الإنذار: صوتي متعدد الوسائط وإشارات ضوئية واضحة تصل لجميع الأماكن بما فيها دورات المياه والممرات.</li>
      <li>الاتصال بالجهات الخارجية: ${esc(d.contacts||'الحماية المدنية 180 — الإسعاف 123 — الشرطة 122')}.</li>
      <li>يُسجَّل وقت البلاغ واسم المبلّغ في سجل الحوادث.</li>
    </ul>

    <h2>6. الإخلاء ونقاط التجمع</h2>
    <ul>
      <li>مسارات ومخارج الطوارئ: ${esc(d.exits||'—')}.</li>
      <li>نقطة التجمع: ${esc(d.assembly||'—')} — تُحدد بلافتة واضحة وتُحفظ خالية من العوائق.</li>
      <li>عند سماع الإنذار: إيقاف العمل، فصل المعدات عند الإمكان، الخروج بهدوء من أقرب مخرج آمن وعدم العودة حتى إعلان انتهاء الطوارئ.</li>
      <li>قائد الإخلاء يراجع الحضور عند نقطة التجمع ويرفع تقريراً فورياً بعدد المفقودين.</li>
    </ul>

    <h2>7. مكافحة الحريق والإسعافات الأولية</h2>
    <ul>
      <li>معدات مكافحة الحريق: ${esc(d.fire||'—')}.</li>
      <li>الإسعافات الأولية: ${esc(d.firstaid||'—')}.</li>
      <li>لا يحاول أي عامل الإطفاء إلا إذا كان مدرباً وعلى دراية بنوع الطفاية، مع عدم تعريض نفسه للخطر.</li>
      <li>يُمنع استخدام الماء على الحرائق الكهربائية أو حرائق المواد القابلة للتفاعل.</li>
    </ul>

    <h2>8. المواد الخطرة</h2>
    <p>${d.hazmat?esc(d.hazmat):'لا توجد مواد خطرة مخزنة أو لم تُحدد.'} — يُحفظ صحيفة بيانات السلامة (SDS) لكل مادة في مكان ظاهر، وتُستخدم مهمات الوقاية المناسبة عند التعامل معها.</p>

    <h2>9. الفئات الخاصة</h2>
    <p>يُعيَّن شخص مسؤول في كل وردية لمساعدة ذوي الإعاقة والسيدات الحوامل وكبار السن والمرضى، وتُخصص مناطق انتظار آمنة قريبة من مخارج الطوارئ عند الحاجة.</p>

    <h2>10. تجربة الإخلاء</h2>
    <table><tr><th>البند</th><th>التفاصيل</th></tr>
      <tr><td>موعد التجربة</td><td>${esc(d.drillDate?fmtDate(d.drillDate):'—')}</td></tr>
      <tr><td>السيناريو</td><td>${esc(sc[0]||'حريق')}</td></tr>
      <tr><td>الزمن المستهدف</td><td>${esc(d.drillTime?d.drillTime+' دقيقة':'—')}</td></tr>
      <tr><td>المشاركون</td><td>جميع العاملين والمقاولين في الموقع</td></tr>
    </table>
    <h3>خطوات التنفيذ</h3>
    <ol>
      <li>اجتماع قصير قبل التجربة لشرح السيناريو وتوزيع الأدوار.</li>
      <li>إعلان بدء التجربة وتشغيل الإنذار.</li>
      <li>إخلاء جميع الأفراد عبر مخارج الطوارئ إلى نقطة التجمع.</li>
      <li>مراجعة الحضور وتسجيل زمن الإخلاء الكلي.</li>
      <li>تقييم الأداء وتوثيق نقاط القوة والسلبيات والإجراءات التصحيحية.</li>
    </ol>
    <h3>سجل التقييم</h3>
    <table><tr><th>الملاحظة</th><th>الإجراء التصحيحي</th><th>المسؤول</th><th>تاريخ الإغلاق</th></tr>
      <tr><td>—</td><td>—</td><td>—</td><td>—</td></tr>
      <tr><td>—</td><td>—</td><td>—</td><td>—</td></tr>
    </table>

    <h2>11. المراجعة والتحديث</h2>
    <p>تُراجع هذه الخطة مرة على الأقل سنوياً، وعند تغيير الموقع أو النشاط أو المعدات أو المواد الخطرة، وبعد كل حادث أو تجربة إخلاء. تُحفظ نسخة معتمدة لدى إدارة المنشأة ونسخة لدى مسؤول السلامة.</p>
    <p style="margin-top:14px">إعداد: ${esc(d.officer||'—')} — التاريخ: ${stamp}</p>
    <p style="font-size:10.5px;color:#666">حالة التحقق: مواد قانون العمل 14/2025 مطابقة للجريدة الرسمية؛ مواد قرار 250/2026 منقولة من مصدر ثانوي ولم تتم مطابقتها على الجريدة الرسمية.</p>
  </div>`;
}
function generatePlan(){
  const d=collectEmg();
  store.set('safety_emg_form',d);
  const html=buildPlanHtml(d);
  const out=$('#emgOutput');
  out.innerHTML=`<div class="plan-actions no-print">
      <button class="btn btn-primary" id="exportPlanWord">${svg('download',16)} تصدير Word</button>
      <button class="btn btn-light" id="printPlan">${svg('print',16)} طباعة / PDF</button>
      <button class="btn btn-light" id="editPlanToggle">تعديل</button>
      <button class="btn btn-light" id="newPlan">إنشاء خطة جديدة</button>
    </div>${html}`;
  out.hidden=false; out.dataset.generated='1';
  $('#emgForm').style.display='none';
  const saved=emgFormData(); saved.planHtml=html; store.set('safety_emg_form',saved);
  window.scrollTo(0,0);
  toast('تم إنشاء الخطة — يمكنك تعديل النصوص مباشرة');
}
function savePlanHtml(){ const el=$('#planPaper'); if(!el) return; const s=emgFormData(); s.planHtml=el.innerHTML; store.set('safety_emg_form',s); }
function exportPlanWord(){
  const el=$('#planPaper'); if(!el) return;
  const header='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>خطة الطوارئ والإخلاء</title><style>body{font-family:Tahoma,Arial,sans-serif;direction:rtl;font-size:12pt;line-height:1.7}h1{text-align:center;color:#0d5c63}h2{color:#0d5c63;border-bottom:1px solid #0d5c63;padding-bottom:3px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #888;padding:5px;text-align:right}th{background:#e3f2f1}</style></head><body dir="rtl">';
  download('خطة-الطوارئ-والإخلاء.doc', header+el.innerHTML+'</body></html>','application/msword');
  toast('تم تنزيل ملف Word');
}

/* ---------- Risks ---------- */
function riskLevel(score){
  if(score<=4) return {label:'منخفض',cls:'lvl-low',color:'#15803d'};
  if(score<=9) return {label:'متوسط',cls:'lvl-med',color:'#a16207'};
  if(score<=16) return {label:'مرتفع',cls:'lvl-high',color:'#c2410c'};
  return {label:'حرج',cls:'lvl-crit',color:'#b91c1c'};
}
function renderRisks(){
  const risks=store.get('safety_risks',[]);
  // Matrix
  let cells='';
  for(let s=5;s>=1;s--){
    cells+=`<div class="mx-cell mx-head">شدة ${s}</div>`;
    for(let l=1;l<=5;l++){
      const score=l*s, lv=riskLevel(score), n=risks.filter(r=>Number(r.L)===l && Number(r.S)===s).length;
      cells+=`<div class="mx-cell ${lv.cls}" title="احتمال ${l} × شدة ${s} = ${score}"><span class="mx-count">${n||''}</span><small>${score}</small></div>`;
    }
  }
  const head='<div class="mx-cell mx-head"></div>'+[1,2,3,4,5].map(l=>`<div class="mx-cell mx-head">احتمال ${l}</div>`).join('');
  $('#riskMatrix').innerHTML=`<div class="matrix">${head}${cells}</div>`;
  $('#riskLegend').innerHTML=`<span><i style="background:#d9f2e1"></i>منخفض 1–4</span><span><i style="background:#fff1bf"></i>متوسط 5–9</span><span><i style="background:#ffe0b3"></i>مرتفع 10–16</span><span><i style="background:#ffc9c4"></i>حرج 17–25</span>`;
  $('#riskEmpty').hidden=risks.length>0;
  if(!risks.length){ $('#riskTableWrap').innerHTML=''; return; }
  const sorted=[...risks].sort((a,b)=>b.L*b.S-a.L*a.S);
  $('#riskTableWrap').innerHTML=`<table><thead><tr><th>#</th><th>النشاط</th><th>الخطر</th><th>النتيجة المحتملة</th><th>احتمال</th><th>شدة</th><th>الدرجة</th><th>المستوى</th><th>الضوابط</th><th>المسؤول</th><th></th></tr></thead><tbody>${sorted.map((r,i)=>{
    const score=r.L*r.S, lv=riskLevel(score);
    return `<tr><td>${i+1}</td><td>${esc(r.activity)}</td><td>${esc(r.hazard)}</td><td>${esc(r.consequence)}</td><td>${r.L}</td><td>${r.S}</td><td><b>${score}</b></td><td><span class="risk-score ${lv.cls}">${lv.label}</span></td><td>${esc(r.controls||'—')}</td><td>${esc(r.owner||'—')}</td><td><button class="del-btn" data-delrisk="${r.id}">حذف</button></td></tr>`;
  }).join('')}</tbody></table>`;
}
function riskForm(r){
  r=r||{activity:'',hazard:'',consequence:'',L:3,S:3,controls:'',owner:''};
  $('#modalTitle').textContent=r.id?'تعديل خطر':'إضافة خطر';
  $('#modalBody').innerHTML=`<div class="field"><span>النشاط / الموقع</span><input id="rActivity" value="${esc(r.activity)}" placeholder="مثال: أعمال السقالات — الواجهة الشمالية"></div>
    <div class="field"><span>الخطر</span><input id="rHazard" value="${esc(r.hazard)}" placeholder="مثال: سقوط عامل من ارتفاع"></div>
    <div class="field"><span>النتيجة المحتملة</span><input id="rConsequence" value="${esc(r.consequence)}" placeholder="مثال: إصابة خطيرة / وفاة"></div>
    <div class="field-row"><label class="field"><span>الاحتمال (1–5)</span><select id="rL">${[1,2,3,4,5].map(n=>`<option value="${n}" ${Number(r.L)===n?'selected':''}>${n} — ${['نادر','غير محتمل','محتمل','مرجح','شبه مؤكد'][n-1]}</option>`).join('')}</select></label>
    <label class="field"><span>الشدة (1–5)</span><select id="rS">${[1,2,3,4,5].map(n=>`<option value="${n}" ${Number(r.S)===n?'selected':''}>${n} — ${['طفيفة','بسيطة','متوسطة','شديدة','كارثية'][n-1]}</option>`).join('')}</select></label></div>
    <div class="field"><span>الضوابط الحالية / الإجراءات المطلوبة</span><textarea id="rControls" placeholder="مثال: حواجز واقية، حزام أمان، تصريح عمل...">${esc(r.controls)}</textarea></div>
    <div class="field"><span>المسؤول</span><input id="rOwner" value="${esc(r.owner)}"></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveRisk">حفظ</button><button class="btn btn-light" id="cancelRisk">إلغاء</button></div>`;
  openModal();
  $('#saveRisk').onclick=()=>{
    const activity=$('#rActivity').value.trim(), hazard=$('#rHazard').value.trim();
    if(!activity||!hazard){ toast('اكتب النشاط والخطر على الأقل'); return; }
    const list=store.get('safety_risks',[]);
    const item={id:r.id||uid(),activity,hazard,consequence:$('#rConsequence').value.trim(),L:Number($('#rL').value),S:Number($('#rS').value),controls:$('#rControls').value.trim(),owner:$('#rOwner').value.trim(),date:r.date||todayISO()};
    if(r.id){ const i=list.findIndex(x=>x.id===r.id); if(i>=0) list[i]=item; } else list.push(item);
    store.set('safety_risks',list); closeModal(); renderRisks(); toast('تم حفظ الخطر');
  };
  $('#cancelRisk').onclick=closeModal;
}
function exportRisksCSV(){
  const risks=store.get('safety_risks',[]);
  if(!risks.length){ toast('لا توجد بيانات'); return; }
  const rows=[['النشاط','الخطر','النتيجة المحتملة','الاحتمال','الشدة','الدرجة','المستوى','الضوابط','المسؤول','التاريخ']];
  risks.forEach(r=>{const s=r.L*r.S;rows.push([r.activity,r.hazard,r.consequence,r.L,r.S,s,riskLevel(s).label,r.controls,r.owner,r.date])});
  downloadCSV('سجل-المخاطر.csv',rows); toast('تم تنزيل CSV');
}

/* ---------- Incidents ---------- */
const INC_TYPES=[['fatality','وفاة'],['lta','إصابة وقت ضائع'],['medical','إصابة مسجلة (علاج طبي / عمل مقيد)'],['firstaid','إسعافات أولية'],['nearmiss','حادث وشيك']];
function incStats(){
  const inc=store.get('safety_incidents',[]);
  const hours=Number(store.get('safety_hours',0))||0;
  const rec=inc.filter(i=>['fatality','lta','medical'].includes(i.type)).length;
  const lt=inc.filter(i=>['fatality','lta'].includes(i.type)).length;
  const days=inc.reduce((s,i)=>s+(Number(i.daysLost)||0),0);
  return {inc,hours,rec,lt,days,trir:hours>0?rec*200000/hours:null,ltifr:hours>0?lt*1000000/hours:null,sev:hours>0?days*200000/hours:null};
}
function fmtRate(n){ return n==null?'—':(Math.round(n*100)/100).toLocaleString('en-US'); }
function renderIncidents(){
  const st=incStats();
  const hoursEl=$('#incHours'); if(document.activeElement!==hoursEl) hoursEl.value=st.hours||'';
  $('#incKpis').innerHTML=`
    <div class="kpi accent"><b>${fmtRate(st.trir)}</b><span>TRIR</span></div>
    <div class="kpi accent"><b>${fmtRate(st.ltifr)}</b><span>LTIFR</span></div>
    <div class="kpi"><b>${st.rec}</b><span>إصابة مسجلة</span></div>
    <div class="kpi"><b>${st.days}</b><span>أيام غياب</span></div>`;
  $('#incFormula').innerHTML = st.hours>0
    ? `<div><b>TRIR</b> = <span dir="ltr">(${st.rec} × 200,000) ÷ ${st.hours.toLocaleString('en-US')} = ${fmtRate(st.trir)}</span></div>
       <div style="margin-top:4px"><b>LTIFR</b> = <span dir="ltr">(${st.lt} × 1,000,000) ÷ ${st.hours.toLocaleString('en-US')} = ${fmtRate(st.ltifr)}</span></div>
       <div style="margin-top:4px"><b>معدل الشدة</b> = <span dir="ltr">(${st.days} × 200,000) ÷ ${st.hours.toLocaleString('en-US')} = ${fmtRate(st.sev)}</span></div>
       <div class="muted" style="margin-top:4px">الحوادث المسجلة: وفاة + وقت ضائع + علاج طبي/عمل مقيد. إصابات وقت الضائع: وفاة + وقت ضائع.</div>`
    : `<div>أدخل إجمالي ساعات العمل لحساب المعدلات. المعادلات: <code>TRIR = (N × 200,000) ÷ H</code> و<code>LTIFR = (LT × 1,000,000) ÷ H</code>.</div>`;
  $('#incEmpty').hidden=st.inc.length>0;
  if(!st.inc.length){ $('#incTableWrap').innerHTML=''; return; }
  const sorted=[...st.inc].sort((a,b)=>dateKey(b.date).localeCompare(dateKey(a.date)));
  $('#incTableWrap').innerHTML=`<table><thead><tr><th>التاريخ</th><th>النوع</th><th>الوصف</th><th>أيام الغياب</th><th>القسم</th><th></th></tr></thead><tbody>${sorted.map(i=>`<tr><td>${esc(fmtDate(i.date))}</td><td>${esc(INC_TYPES.find(t=>t[0]===i.type)?.[1]||i.type)}</td><td>${esc(i.desc)}</td><td>${Number(i.daysLost)||0}</td><td>${esc(i.dept||'—')}</td><td><button class="del-btn" data-delinc="${i.id}">حذف</button></td></tr>`).join('')}</tbody></table>`;
}
function incidentForm(){
  $('#modalTitle').textContent='إضافة حادث';
  $('#modalBody').innerHTML=`<div class="field"><span>التاريخ</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="iDate" value="${fmtDate(todayISO())}"></div>
    <div class="field"><span>النوع</span><select id="iType">${INC_TYPES.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div>
    <div class="field"><span>الوصف</span><textarea id="iDesc" placeholder="وصف مختصر للحادث"></textarea></div>
    <div class="field-row"><label class="field"><span>أيام الغياب</span><input type="number" id="iDays" min="0" value="0"></label><label class="field"><span>القسم / الموقع</span><input id="iDept"></label></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveInc">حفظ</button><button class="btn btn-light" id="cancelInc">إلغاء</button></div>`;
  openModal();
  $('#saveInc').onclick=()=>{
    const desc=$('#iDesc').value.trim();
    if(!desc){ toast('اكتب وصف الحادث'); return; }
    const list=store.get('safety_incidents',[]);
    list.push({id:uid(),date:$('#iDate').value||todayISO(),type:$('#iType').value,desc,daysLost:Number($('#iDays').value)||0,dept:$('#iDept').value.trim()});
    store.set('safety_incidents',list); closeModal(); renderIncidents(); toast('تم حفظ الحادث');
  };
  $('#cancelInc').onclick=closeModal;
}
function exportIncidentsCSV(){
  const st=incStats(); if(!st.inc.length){ toast('لا توجد بيانات'); return; }
  const rows=[['التاريخ','النوع','الوصف','أيام الغياب','القسم']];
  st.inc.forEach(i=>rows.push([i.date,INC_TYPES.find(t=>t[0]===i.type)?.[1]||i.type,i.desc,i.daysLost,i.dept]));
  rows.push([]); rows.push(['إجمالي ساعات العمل',st.hours]); rows.push(['TRIR',fmtRate(st.trir)]); rows.push(['LTIFR',fmtRate(st.ltifr)]);
  downloadCSV('سجل-الحوادث.csv',rows); toast('تم تنزيل CSV');
}


/* ---------- Permits & Inspections ---------- */
const PD = window.PERMITS_DATA || {permits:[],inspections:[]};
let permitTab='permits';
let currentPermit=null;
let permitSaveTimer=null;
function permitTypeById(id){ return [...PD.permits,...PD.inspections].find(p=>p.id===id); }
function permitDraftKey(id){ return 'safety_permit_draft_'+id; }
function permitNo(prefix){ const d=new Date(); const p=n=>String(n).padStart(2,'0'); return (prefix||'P')+'-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+Math.floor(1000+Math.random()*9000); }
function renderPermits(){
  const saved=store.get('safety_permits',[]);
  const tabs=[['permits','التصاريح',PD.permits.length],['inspections','الفحوصات',PD.inspections.length],['saved','المحفوظة',saved.length]];
  $('#permitTabs').innerHTML=tabs.map(([id,l,n])=>`<button class="chip ${permitTab===id?'active':''}" data-permit-tab="${id}">${l} <small style="opacity:.75">(${n})</small></button>`).join('');
  const form=$('#permitFormArea'); form.hidden=true; form.innerHTML='';
  $('#permitCards').hidden=false; $('#permitSaved').hidden=false;
  if(permitTab==='saved'){
    $('#permitCards').innerHTML='';
    $('#permitSaved').innerHTML = saved.length ? `<div class="section-title">التصاريح والفحوصات المحفوظة</div>`+[...saved].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt))).map(p=>{
      const t=permitTypeById(p.typeId);
      return `<div class="saved-permit"><div class="sp-main"><b>${esc(t?t.title:p.typeId)} — ${esc(p.no||'')}</b><small>${esc(p.date?fmtDate(p.date):'')} • آخر حفظ: ${esc(fmtStamp(p.updatedAt))}</small></div><div style="display:flex;gap:6px"><button class="btn btn-light" data-open-permit="${p.id}">فتح</button><button class="del-btn" data-del-permit="${p.id}">حذف</button></div></div>`;
    }).join('') : '<div class="empty">مفيش تصاريح أو فحوصات محفوظة بعد.</div>';
    return;
  }
  const list=permitTab==='permits'?PD.permits:PD.inspections;
  $('#permitSaved').innerHTML='';
  $('#permitCards').innerHTML=list.map(t=>`<button class="permit-card" data-permit-type="${t.id}">
    <span class="pc-ico">${svg(t.icon,30)}</span>
    <span><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p><span class="pc-meta">${t.kind==='medical'?'نموذج فحص طبي':(t.kind==='inspection'?'نموذج فحص':'نموذج تصريح')} • ${arCount(t.refs?t.refs.length:0,'مرجع قانوني','مراجع قانونية')}</span></span>
  </button>`).join('');
}
function permitHeader(type,d){
  const f=d.f||{};
  const v=k=>esc(f[k]||'');
  if(type.kind==='medical'){
    return `<h2>1. بيانات العامل والفحص</h2>
      <div class="pp-grid">
        <label class="pp-field">رقم النموذج<input dir="ltr" style="text-align:left" data-pf="no" value="${v('no')}"></label>
        <label class="pp-field">تاريخ الفحص<input dir="ltr" style="text-align:left" type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield data-pf="date" value="${v('date')?fmtDate(v('date')):''}"></label>
        <label class="pp-field">صلاحية الفحص (شهور)<input type="number" data-pf="validity" value="${v('validity')||12}"></label>
        <label class="pp-field">السن<input type="number" data-pf="age" value="${v('age')}"></label>
      </div>
      <div class="pp-grid">
        <label class="pp-field">المنشأة<input data-pf="facility" value="${v('facility')}"></label>
        <label class="pp-field">اسم العامل<input data-pf="employee" value="${v('employee')}"></label>
        <label class="pp-field">الرقم الوظيفي<input data-pf="employeeId" value="${v('employeeId')}"></label>
        <label class="pp-field">الوظيفة / المهمة<input data-pf="job" value="${v('job')}"></label>
        <label class="pp-field">القسم<input data-pf="department" value="${v('department')}"></label>
        <label class="pp-field">الطبيب الفاحص<input data-pf="examiner" value="${v('examiner')}"></label>
        <label class="pp-field" style="grid-column:1/-1">الجهة / العيادة<input data-pf="clinic" value="${v('clinic')}"></label>
      </div>`;
  }
  if(type.kind==='inspection'){
    return `<h2>1. بيانات المعدة والفحص</h2>
      <div class="pp-grid">
        <label class="pp-field">رقم النموذج<input dir="ltr" style="text-align:left" data-pf="no" value="${v('no')}"></label>
        <label class="pp-field">تاريخ الفحص<input dir="ltr" style="text-align:left" type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield data-pf="date" value="${v('date')?fmtDate(v('date')):''}"></label>
        <label class="pp-field">تاريخ الفحص القادم<input dir="ltr" style="text-align:left" type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield data-pf="nextDue" value="${v('nextDue')?fmtDate(v('nextDue')):''}"></label>
        <label class="pp-field">الفاحص<input data-pf="inspector" value="${v('inspector')}"></label>
      </div>
      <div class="pp-grid">
        <label class="pp-field">المنشأة<input data-pf="facility" value="${v('facility')}"></label>
        <label class="pp-field">الموقع<input data-pf="location" value="${v('location')}"></label>
        <label class="pp-field">نوع المعدة<input data-pf="equipmentType" value="${v('equipmentType')}"></label>
        <label class="pp-field">رقم / كود المعدة<input data-pf="equipmentId" value="${v('equipmentId')}"></label>
        <label class="pp-field">السعة / الحمولة<input data-pf="capacity" value="${v('capacity')}"></label>
        <label class="pp-field">المالك / المقاول<input data-pf="owner" value="${v('owner')}"></label>
      </div>`;
  }
  return `<h2>1. بيانات الموقع والتصريح</h2>
    <div class="pp-grid">
      <label class="pp-field">رقم التصريح<input dir="ltr" style="text-align:left" data-pf="no" value="${v('no')}"></label>
      <label class="pp-field">التاريخ<input dir="ltr" style="text-align:left" type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield data-pf="date" value="${v('date')?fmtDate(v('date')):''}"></label>
    </div>
    <div class="pp-grid three">
      <label class="pp-field">عدد العاملين<input type="number" data-pf="workers" value="${v('workers')}"></label>
      <label class="pp-field">من وقت<input dir="ltr" style="text-align:left" type="text" inputmode="numeric" placeholder="HH:MM" maxlength="5" data-pf="from" value="${v('from')}"></label>
      <label class="pp-field">إلى وقت<input dir="ltr" style="text-align:left" type="text" inputmode="numeric" placeholder="HH:MM" maxlength="5" data-pf="to" value="${v('to')}"></label>
    </div>
    <div class="pp-grid">
      <label class="pp-field">المنشأة<input data-pf="facility" value="${v('facility')}"></label>
      <label class="pp-field">الموقع<input data-pf="location" value="${v('location')}"></label>
      <label class="pp-field">المقاول / الجهة المنفذة<input data-pf="contractor" value="${v('contractor')}"></label>
      <label class="pp-field">المشرف المسؤول<input data-pf="supervisor" value="${v('supervisor')}"></label>
      <label class="pp-field">مسؤول التصاريح<input data-pf="issuer" value="${v('issuer')}"></label>
      <label class="pp-field">مستلم التصريح<input data-pf="receiver" value="${v('receiver')}"></label>
    </div>
    <label class="pp-field" style="margin-top:7px">وصف العمل<input data-pf="work" value="${v('work')}"></label>`;
}
function checksHtml(list, arr, attr){
  const set=new Set((arr||[]).map(Number));
  return `<div class="pp-checks"><div class="pp-legend">☐ لم يُحدد &nbsp;·&nbsp; ☑ مطابق</div>${list.map((x,i)=>`<label class="pp-check"><input type="checkbox" data-${attr}="${i}" ${set.has(i)?'checked':''}><span>${esc(x)}</span></label>`).join('')}</div>`;
}
function testsHtml(type,d){
  if(!type.tests||!type.tests.length) return '';
  const t=d.tests||{};
  return `<h2>الاختبارات والقياسات</h2>${type.tests.map(g=>`<table><tr><th>القياس</th><th>القيمة</th><th>الوقت</th><th>ملاحظات</th></tr>${g.fields.map(f=>`<tr><td>${esc(f)}</td><td><input data-ptest="${esc(g.id)}:${esc(f)}" value="${esc(t[g.id+':'+f]||'')}" style="width:100%;border:0;background:transparent"></td><td><input type="text" inputmode="numeric" placeholder="HH:MM" maxlength="5" data-ptest="${esc(g.id)}:${esc(f)}__time" value="${esc(t[g.id+':'+f+'__time']||'')}" style="border:0;background:transparent"></td><td><input data-ptest="${esc(g.id)}:${esc(f)}__note" value="${esc(t[g.id+':'+f+'__note']||'')}" style="width:100%;border:0;background:transparent"></td></tr>`).join('')}</table>`).join('')}`;
}
function rolesHtml(type,d){
  const r=d.roles||{};
  return `<h2>الأسماء والتوقيعات</h2><table><tr><th>الدور</th><th>الاسم</th><th>التوقيع</th></tr>${(type.roles||[]).map(x=>`<tr><td>${esc(x)}</td><td><input data-prole="${esc(x)}" value="${esc(r[x]||'')}" style="width:100%;border:0;background:transparent"></td><td style="height:34px"></td></tr>`).join('')}</table>`;
}
function permitFormHtml(type,d){
  const f=d.f||{};
  let html=`<div class="permit-paper" id="permitPaper">
    <h1>${esc(type.title)}</h1>`;
  html+=permitHeader(type,d);
  if(type.kind==='permit'){
    html+=`<h2>2. المخاطر المحتملة</h2>${checksHtml(type.hazards,d.h,'ph')}`;
    html+=`<h2>3. الضوابط قبل بدء العمل</h2>${checksHtml(type.pre,d.pre,'ppre')}`;
    html+=`<h2>4. الضوابط أثناء العمل</h2>${checksHtml(type.during,d.during,'pduring')}`;
    html+=testsHtml(type,d);
    html+=rolesHtml(type,d);
    html+=`<h2>5. الإغلاق بعد انتهاء العمل</h2>${checksHtml(type.close,d.close,'pclose')}`;
  } else if(type.kind==='inspection'){
    html+=`<h2>2. بنود الفحص</h2>${checksHtml(type.items,d.items,'pitem')}`;
    html+=`<h2>3. نتيجة الفحص</h2>
      <div class="pp-grid three">
        <label class="pp-field">النتيجة<select data-presult><option value="">اختر</option>${['صالح للاستخدام','صالح بملاحظات','غير صالح — خارج الخدمة'].map(x=>`<option ${d.result===x?'selected':''}>${x}</option>`).join('')}</select></label>
        <label class="pp-field">تاريخ الإصلاح / المتابعة<input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield data-pf="repairDate" value="${esc(f.repairDate?fmtDate(f.repairDate):'')}"></label>
        <label class="pp-field">المسؤول عن الإصلاح<input data-pf="repairBy" value="${esc(f.repairBy||'')}"></label>
      </div>
      <label class="pp-field">العيوب والملاحظات<textarea data-pdefects rows="3">${esc(d.defects||'')}</textarea></label>`;
    html+=rolesHtml(type,d);
  } else {
    html+=`<h2>2. العلامات الحيوية</h2>
      <div class="pp-grid three">
        <label class="pp-field">الطول (سم)<input data-pf="height" value="${esc(f.height||'')}"></label>
        <label class="pp-field">الوزن (كجم)<input data-pf="weight" value="${esc(f.weight||'')}"></label>
        <label class="pp-field">ضغط الدم<input data-pf="bp" value="${esc(f.bp||'')}"></label>
        <label class="pp-field">النبض<input data-pf="pulse" value="${esc(f.pulse||'')}"></label>
        <label class="pp-field">الحرارة<input data-pf="temp" value="${esc(f.temp||'')}"></label>
        <label class="pp-field">سكر الدم<input data-pf="sugar" value="${esc(f.sugar||'')}"></label>
        <label class="pp-field">الرؤية يمين/يسار<input data-pf="vision" value="${esc(f.vision||'')}"></label>
        <label class="pp-field">السمع<input data-pf="hearing" value="${esc(f.hearing||'')}"></label>
      </div>
      <label class="pp-field">أمراض مزمنة / أدوية / حساسية<textarea data-pf="history" rows="2">${esc(f.history||'')}</textarea></label>`;
    html+=`<h2>3. الفحص السريري</h2>${checksHtml(type.items,d.items,'pitem')}`;
    html+=`<h2>4. قرار اللياقة</h2>
      <div class="pp-grid">
        <label class="pp-field">القرار<select data-pdecision><option value="">اختر</option>${['لائق طبياً للعمل','لائق مع قيود','غير لائق مؤقتاً','غير لائق'].map(x=>`<option ${d.decision===x?'selected':''}>${x}</option>`).join('')}</select></label>
        <label class="pp-field">تاريخ الفحص القادم<input dir="ltr" style="text-align:left" type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield data-pf="nextExam" value="${esc(f.nextExam?fmtDate(f.nextExam):'')}"></label>
      </div>
      <label class="pp-field">القيود والتوصيات<textarea data-prestrictions rows="3">${esc(d.restrictions||'')}</textarea></label>
      <label class="pp-field">توصيات إضافية<textarea data-precommendations rows="2">${esc(d.recommendations||'')}</textarea></label>`;
    html+=`<h2>5. التوقيعات</h2><div class="pp-sign"><div><b>الطبيب الفاحص</b></div><div><b>مسؤول السلامة</b></div><div><b>العامل</b></div><div><b>صاحب العمل / من يفوضه</b></div></div>`;
  }
  html+=`<label class="pp-field" style="margin-top:8px">ملاحظات عامة<textarea data-pnotes rows="2">${esc(d.notes||'')}</textarea></label>`;
  html+=`<div class="pp-note">المراجع القانونية: ${[...new Set(type.refs||[])].map(id=>{const a=articleById(id);return a?esc(lawById(a.law).short+' '+a.label):'';}).filter(Boolean).join(' • ')} — اضغط على أي مرجع من المكتبة لمراجعة نصه وحالة التحقق. النموذج للاسترشاد ويجب اعتماده من مسؤول السلامة المختص.</div>`;
  html+=`</div>`;
  return html;
}
function openPermitForm(typeId, instanceId){
  const type=permitTypeById(typeId); if(!type) return;
  let data={f:{},h:[],pre:[],during:[],close:[],items:[],tests:{},roles:{},notes:''};
  let inst=null;
  if(instanceId){
    const list=store.get('safety_permits',[]); inst=list.find(x=>x.id===instanceId);
    if(inst){ data=JSON.parse(JSON.stringify(inst.data||data)); }
  } else {
    const draft=store.get(permitDraftKey(typeId),null);
    if(draft) data=JSON.parse(JSON.stringify(draft));
  }
  data.f=data.f||{};
  if(!data.f.no) data.f.no=permitNo(type.kind==='permit'?'P':(type.kind==='medical'?'MED':'INS'));
  if(!data.f.date) data.f.date=todayISO();
  if(type.kind==='permit' && !data.f.facility){ const st=store.get('safety_settings',{}); if(st.facility) data.f.facility=st.facility; if(st.address) data.f.location=st.address; if(st.officer) data.f.issuer=st.officer; }
  if(type.kind!=='permit' && !data.f.facility){ const st=store.get('safety_settings',{}); if(st.facility) data.f.facility=st.facility; }
  currentPermit={typeId,instanceId:instanceId||null,data};
  $('#permitCards').hidden=true; $('#permitSaved').hidden=true; $('#permitTabs').style.display='none';
  const area=$('#permitFormArea'); area.hidden=false;
  area.innerHTML=`<div class="permit-form-head"><div><h2>${esc(type.title)}</h2><div class="muted small">${esc(type.desc)}</div></div><button class="btn btn-light" id="backFromPermit">رجوع</button></div>
    <div class="permit-actions"><button class="btn btn-primary" id="savePermitBtn">حفظ</button><button class="btn btn-light" id="printPermitBtn">${svg('print',16)} طباعة</button><button class="btn btn-light" id="exportPermitBtn">${svg('download',16)} Word</button><button class="btn btn-light" id="newPermitBtn">نموذج جديد</button></div>
    <div class="permit-save-note" id="permitSaveNote">${instanceId?'نموذج محفوظ':'مسودة جديدة'}</div>
    ${permitFormHtml(type,data)}`;
  window.scrollTo(0,0);
}
function collectPermitForm(){
  if(!currentPermit) return null;
  const d={f:{},h:[],pre:[],during:[],close:[],items:[],tests:{},roles:{},notes:''};
  $$('#permitFormArea [data-pf]').forEach(el=>{ d.f[el.dataset.pf]=el.value; });
  const getChecked=attr=>$$('#permitFormArea [data-'+attr+']').filter(x=>x.checked).map(x=>Number(x.dataset[attr]));
  d.h=getChecked('ph'); d.pre=getChecked('ppre'); d.during=getChecked('pduring'); d.close=getChecked('pclose'); d.items=getChecked('pitem');
  $$('#permitFormArea [data-ptest]').forEach(el=>{ d.tests[el.dataset.ptest]=el.value; });
  $$('#permitFormArea [data-prole]').forEach(el=>{ d.roles[el.dataset.prole]=el.value; });
  const res=$('#permitFormArea [data-presult]'); if(res) d.result=res.value;
  const dec=$('#permitFormArea [data-pdecision]'); if(dec) d.decision=dec.value;
  const def=$('#permitFormArea [data-pdefects]'); if(def) d.defects=def.value;
  const rstr=$('#permitFormArea [data-prestrictions]'); if(rstr) d.restrictions=rstr.value;
  const rec=$('#permitFormArea [data-precommendations]'); if(rec) d.recommendations=rec.value;
  const notes=$('#permitFormArea [data-pnotes]'); if(notes) d.notes=notes.value;
  return d;
}
function autoSavePermit(){
  if(!currentPermit) return;
  clearTimeout(permitSaveTimer);
  permitSaveTimer=setTimeout(()=>{
    if(!currentPermit) return;
    const d=collectPermitForm(); currentPermit.data=d;
    store.set(permitDraftKey(currentPermit.typeId),d);
    const n=$('#permitSaveNote'); if(n) n.textContent='مسودة محفوظة تلقائياً — '+new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'});
  },500);
}
function savePermit(){
  if(!currentPermit) return;
  const d=collectPermitForm(); currentPermit.data=d;
  const list=store.get('safety_permits',[]);
  if(currentPermit.instanceId){
    const i=list.findIndex(x=>x.id===currentPermit.instanceId);
    if(i>=0) list[i]={...list[i],no:d.f.no,date:d.f.date,data:d,updatedAt:new Date().toISOString()};
  } else {
    currentPermit.instanceId=uid();
    list.push({id:currentPermit.instanceId,typeId:currentPermit.typeId,no:d.f.no,date:d.f.date,data:d,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
  }
  store.set('safety_permits',list);
  store.set(permitDraftKey(currentPermit.typeId),d);
  const n=$('#permitSaveNote'); if(n) n.textContent='تم الحفظ — '+new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'});
  toast('تم حفظ النموذج');
}
function permitPrintableHtml(){
  const el=$('#permitPaper'); if(!el) return '';
  const clone=el.cloneNode(true);
  clone.querySelectorAll('input').forEach(inp=>{
    const span=document.createElement('span');
    if(inp.type==='checkbox'){ span.textContent=(inp.checked?'☑ ':'☐ '); inp.replaceWith(span); return; }
    span.textContent=(inp.type==='date'&&inp.value)?fmtDate(inp.value):(inp.value||'');
    inp.replaceWith(span);
  });
  clone.querySelectorAll('select').forEach(sel=>{
    const span=document.createElement('span'); span.textContent=(sel.value&&sel.options[sel.selectedIndex])?sel.options[sel.selectedIndex].text:''; sel.replaceWith(span);
  });
  clone.querySelectorAll('textarea').forEach(ta=>{ const span=document.createElement('span'); span.textContent=ta.value||''; ta.replaceWith(span); });
  return clone.innerHTML;
}
function printPermitForm(){
  const paper=$('#permitPaper'); if(!paper||!currentPermit) return;
  const backup=paper.innerHTML;
  paper.innerHTML=permitPrintableHtml();
  document.body.classList.add('print-permit');
  let done=false;
  const restore=()=>{ if(done) return; done=true; document.body.classList.remove('print-permit'); paper.innerHTML=backup; window.removeEventListener('afterprint',restore); };
  window.addEventListener('afterprint',restore);
  window.print();
  setTimeout(restore,2000);
}
function exportPermitWord(){
  const el=$('#permitPaper'); if(!el||!currentPermit) return;
  const type=permitTypeById(currentPermit.typeId);
  const header='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>'+esc(type.title)+'</title><style>body{font-family:Tahoma,Arial,sans-serif;direction:rtl;font-size:11pt;line-height:1.6}h1{text-align:center;color:#0d5c63}h2{color:#0d5c63;border-bottom:1px solid #0d5c63;padding-bottom:3px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #777;padding:4px;text-align:right}th{background:#e3f2f1}input{border:0;background:transparent}</style></head><body dir="rtl">';
  download((type.title+' - '+(currentPermit.data.f.no||'')).replace(/[\\/:*?"<>|]/g,'-')+'.doc', header+permitPrintableHtml()+'</body></html>','application/msword');
  toast('تم تنزيل Word');
}
function fmtStamp(iso){
  if(!iso) return '';
  try{ const d=new Date(iso); if(isNaN(d)) return String(iso).slice(0,16).replace('T',' ');
    return d.toLocaleString('en-GB',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
  }catch(e){ return String(iso).slice(0,16).replace('T',' '); }
}
function deleteSavedPermit(id){
  if(!confirm('حذف هذا النموذج المحفوظ؟')) return;
  store.set('safety_permits',store.get('safety_permits',[]).filter(x=>x.id!==id));
  renderPermits(); toast('تم الحذف');
}


const TALK_TOPICS=[
 {id:'ppe',title:'مهمات الوقاية الشخصية',why:'أكتر إصابة بتحصل بسبب مهمة ناقصة أو مستعملة غلط، مش بسبب خطر غير معروف.',points:['راجع نوع المهمة المطلوبة لكل شغل في الموقع النهاردة.','اتأكد إن المقاس مناسب وإن العامل عارف يلبسها صح.','افحص المهمة قبل الاستخدام: تشققات، بلل، صلاحية الفلتر.','الخوذة والحزام: رباط الذقن وتاريخ الصلاحية.','ممنوع تعديل المهمة أو خلعها أثناء العمل.','اسأل: مين آخر واحد لاحظ مهمة تالفة؟'],refs:['dec250-58','dec250-57']},
 {id:'height',title:'العمل على المرتفعات',why:'السقوط من ارتفاع هو السبب الأول للوفيات في الإنشاءات، وأغلبها من أقل من ٣ متر.',points:['حدد منطقة العمل ومنع الدخول تحتها.','السقالة: قاعدة ثابتة، أرضية كاملة، حاجز وسطي وعلوي، ولوح قدم.','الحزام مربوط بنقطة تثبيت فوق مستوى الكتف.','السلالم: زاوية ٧٥ درجة وثلاث نقاط تماس.','ممنوع العمل في رياح شديدة أو مطر.','خطة الإنقاذ بعد السقوط المحتمل — مين هينزل العامل؟'],refs:['dec250-27','dec250-24','dec250-39','dec250-40']},
 {id:'electrical',title:'سلامة الكهرباء',why:'الصعقة الكهربائية بتحصل في ثانية، وأغلبها من لوحة مفتوحة أو كابل متعرّي.',points:['افصل المصدر وطبّق LOTO قبل أي شغل.','اتأكد من الفصل بالقياس مش بالافتراض.','الأدوات معزولة ومطابقة للجهد.','ممنوع العمل لوحدك على لوحة حية.','الأرضي والحماية التفاضلية شغالين.','التبليغ عن أي كابل أو لوحة تالفة فوراً.'],refs:['dec250-48','dec250-28','dec250-61']},
 {id:'manual',title:'المناولة اليدوية والوضعيات',why:'إصابات الظهر بتبعد العامل أسابيع، وأسبابها رفع غلط متكرر مش حادثة واحدة.',points:['قرّب الحمل من الجسم واثني الركبتين.','ممنوع اللف بالجسم أثناء الرفع — لف بالقدم.','قسّم الحمل أو استخدم عربة/ونش.','حدد وزن الحمل قبل ما تحاول.','راحة وفرد للظهر كل فترة.','بلّغ عن أي ألم مبكر.'],refs:['dec250-58']},
 {id:'housekeeping',title:'ترتيب ونظافة الموقع',why:'الانزلاق والتعثر أرخص حادثة تتجنبها وأكثرها إهمالاً.',points:['ممرات فاضية ومحددة بعرض كافي.','الكابلات مرفوعة أو مغطاة.','مخلفات البناء في مكان مخصص أول بأول.','تسريب الزيت يتنضف فوراً ومتغطاش بالرمل وتسيبه.','إضاءة كافية في الممرات والسلالم.','كل واحد مسؤول عن متره.'],refs:['dec250-4']},
 {id:'hotwork',title:'الأعمال الساخنة',why:'شرارة واحدة في مكان فيه مواد قابلة للاشتعال = حريق كامل في دقايق.',points:['تصريح عمل ساخن معتمد قبل البدء.','إزالة المواد القابلة للاشتعال ١١ متر أو تغطيتها.','مراقب حريق ومطفأة مناسبة طول العمل.','فحص الموقع بعد انتهاء العمل ٦٠ دقيقة.','تأكد من إغلاق الأسطوانات والخراطيم.','ممنوع اللحام على خزان غير مغسول ومختبر.'],refs:['dec250-30','dec250-3']},
 {id:'confined',title:'دخول الأماكن المغلقة',why:'الغازات السامة تنزل العامل في ثواني من غير ما يصرخ، والمنقذ بيموت وراه كتير.',points:['تصريح دخول + قياس غازات قبل الدخول وأثناءه.','تهوية مستمرة مش مرة واحدة.','مراقب على الفتحة طول الوقت ووسيلة اتصال.','حزام إنقاذ وحبال وثلاثية سحب جاهزة.','خطة إنقاذ — ممنوع الدخول بدونها.','الأكسجين بين ١٩.٥٪ و٢٣.٥٪.'],refs:['dec250-59','dec250-6']},
 {id:'excavation',title:'الحفر والخنادق',why:'انهيار حفرة ممكن يحصل في لحظة وبدفن عامل تحت متر تراب.',points:['تصريح حفر وفحص الخدمات المدفونة قبل البدء.','دعامات أو ميل آمن حسب نوع التربة.','منع الدخول بالعربيات قريب من الحافة.','سلّم للخروج كل ٧.٥ متر.','مراقبة المياه والغازات في الحفر العميقة.','شخص مراقب فوق الحفرة.'],refs:['dec250-22']},
 {id:'lifting',title:'الرفع والمناولة الميكانيكية',why:'الحمل اللي بيتأرجح مش بيسأل مين واقف تحته.',points:['خطة رفع للحمل الثقيل + حساب الحمولة.','فحص الأحزمة والسلاسل قبل الاستخدام.','منع الوقوف تحت الحمل نهائياً.','إشارات موحدة ومشغل واحد للإشارة.','الأرض مستوية والأوتاد ممدودة.','الرياح: أوقف الرفع فوق الحد المسموح.'],refs:['dec250-32','dec250-33','dec250-34','dec250-37']},
 {id:'chemicals',title:'المواد الكيميائية وأوراق بياناتها',why:'اللي مش عارف المادة اللي بيشتغل بيها مش هياخد احتياطه.',points:['SDS متاح في مكان العمل ومقروء.','التخزين حسب التوافق — ممنوع خلط.','مهمات الوقاية حسب SDS مش حسب العادة.','عين غسول ودش طوارئ قريبين وشغالين.','تسريب: احتواء وتبليغ مش تنضيف بالسلك.','التخلص من المخلفات بطريقة معتمدة.'],refs:['dec250-4','dec250-6']},
 {id:'fire',title:'الوقاية من الحريق والإخلاء',why:'أول دقيقتين بيحددوا إذا كان حريق صغير أو كارثة.',points:['مصادر الاشتعال الثلاثة: وقود، أكسجين، شرارة.','المطفأة المناسبة لكل نوع حريق ومكانها معروف.','ممرات الإخلاء ونقاط التجمع خالية وواضحة.','مين بيعمل إيه وقت الإخلاء — أدوار محددة.','تجربة إخلاء دورية وتسجيلها.','ممنوع إشعال نار مكشوفة بدون تصريح.'],refs:['dec250-3','dec250-6']},
 {id:'driving',title:'المعدات المتحركة والقيادة داخل الموقع',why:'المعدة الثقيلة مش شايفة اللي وراها، والسرعة داخل الموقع بتقتل.',points:['مسارات محددة للمشاة والمعدات منفصلة.','سرعة محددة داخل الموقع (١٠ كم/س أو أقل).','إشارة صوتية وإضاءة عند الرجوع.','مراقب إشارة للمعدات الكبيرة عند الرجوع.','ممنوع استخدام الموبايل أثناء القيادة.','تأكد من رؤية السائق قبل ما تعدي قدامه.'],refs:['dec250-28']}
];
let talkTab='topics', openTalk=null;
let fieldTab='obs';
let ctrTab='ctr';
let envTab='waste';
function talkById(id){ return TALK_TOPICS.find(t=>t.id===id); }
function talkRefs(ids){ return [...new Set(ids||[])].map(id=>{const a=articleById(id); return a?lawById(a.law).short+' '+a.label:'';}).filter(Boolean).join(' • '); }
function renderTalks(){
  const saved=store.get('safety_talks',[]);
  $('#talkTabs').innerHTML=[['topics','الموضوعات',TALK_TOPICS.length],['saved','المحفوظة',saved.length]].map(([id,l,n])=>`<button class="chip ${talkTab===id?'active':''}" data-talk-tab="${id}">${l} <small style="opacity:.75">(${n})</small></button>`).join('');
  $('#talkFormArea').hidden=true; $('#talkFormArea').innerHTML='';
  if(talkTab==='saved'){
    $('#talkTopics').hidden=true; $('#talkSaved').hidden=false;
    $('#talkSaved').innerHTML = saved.length ? `<div class="section-title">محاضر الاجتماعات المحفوظة</div>`+[...saved].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt))).map(m=>{
      const tp=talkById(m.topicId);
      return `<div class="saved-permit"><div class="sp-main"><b>${esc(tp?tp.title:m.topicId)} — ${esc(m.f&&m.f.site||'')}</b><small>${esc(m.f&&m.f.date?fmtDate(m.f.date):'')} • حضور: ${(m.attendees||[]).length} • آخر حفظ: ${esc(fmtStamp(m.updatedAt))}</small></div><div style="display:flex;gap:6px"><button class="btn btn-light" data-open-talk="${m.id}">فتح</button><button class="del-btn" data-del-talk="${m.id}">حذف</button></div></div>`;
    }).join('') : '<div class="empty">مفيش محاضر محفوظة بعد.</div>';
    return;
  }
  $('#talkSaved').hidden=true; $('#talkTopics').hidden=false;
  $('#talkTopics').innerHTML=TALK_TOPICS.map(t=>`<button class="permit-card" data-talk-open="${t.id}"><span class="pc-ico">${svg('check',30)}</span><span><h3>${esc(t.title)}</h3><p>${esc(t.why)}</p><span class="pc-meta">موضوع جاهز • ${arCount(t.points.length,'نقطة حوار','نقاط حوار')} • ${arCount((t.refs||[]).length,'مرجع قانوني','مراجع قانونية')}</span></span></button>`).join('');
}
function talkAttRow(a){ a=a||{}; return `<tr class="talk-att-row"><td><input data-att-name value="${esc(a.name||'')}" style="width:100%;border:0;background:transparent"></td><td><input data-att-role value="${esc(a.role||'')}" style="width:100%;border:0;background:transparent"></td><td style="height:34px"></td></tr>`; }
function openTalkForm(id, instanceId){
  const tp=talkById(id); if(!tp) return;
  let data={f:{},points:[],attendees:[],notes:'',next:''};
  if(instanceId){ const m=store.get('safety_talks',[]).find(x=>x.id===instanceId); if(m) data=JSON.parse(JSON.stringify(m)); }
  data.f=data.f||{}; if(!data.f.date) data.f.date=todayISO();
  if(!data.f.site){ const st=store.get('safety_settings',{}); if(st.facility) data.f.site=st.facility; if(st.officer) data.f.presenter=st.officer; }
  openTalk={topicId:id,instanceId:instanceId||null,data};
  $('#talkTopics').hidden=true; $('#talkSaved').hidden=true; $('#talkTabs').style.display='none';
  const area=$('#talkFormArea'); area.hidden=false;
  const att=data.attendees&&data.attendees.length?data.attendees:Array.from({length:6},()=>({}));
  area.innerHTML=`<div class="permit-form-head"><div><h2>${esc(tp.title)}</h2><div class="muted small">محضر اجتماع سلامة — املأ الحضور ووقّع بعد الشرح</div></div><button class="btn btn-light" id="backFromTalk">رجوع</button></div>
  <div class="permit-actions"><button class="btn btn-primary" id="saveTalkBtn">حفظ</button><button class="btn btn-light" id="printTalkBtn">${svg('print',16)} طباعة</button><button class="btn btn-light" id="exportTalkBtn">${svg('download',16)} Word</button><button class="btn btn-light" id="newTalkBtn">نموذج جديد</button></div>
  <div class="permit-paper" id="talkPaper">
    <h1>محضر اجتماع سلامة — ${esc(tp.title)}</h1>
    <h2>1. بيانات الاجتماع</h2>
    <div class="pp-grid">
      <label class="pp-field">التاريخ<input dir="ltr" style="text-align:left" type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield data-tf="date" value="${data.f.date?fmtDate(data.f.date):''}"></label>
      <label class="pp-field">الموقع / المشروع<input data-tf="site" value="${esc(data.f.site||'')}"></label>
      <label class="pp-field">مقدّم الاجتماع<input data-tf="presenter" value="${esc(data.f.presenter||'')}"></label>
      <label class="pp-field">المدة (دقيقة)<input data-tf="duration" value="${esc(data.f.duration||'15')}"></label>
    </div>
    <h2>2. أهمية الموضوع</h2>
    <p class="talk-why">${esc(tp.why)}</p>
    <h2>3. نقاط الحوار</h2>
    <div class="pp-checks"><div class="pp-legend">☐ لم يُشرح &nbsp;·&nbsp; ☑ تم شرحه</div>${tp.points.map((p,i)=>`<label class="pp-check"><input type="checkbox" data-tp="${i}" ${(data.points||[]).includes(i)?'checked':''}><span>${esc(p)}</span></label>`).join('')}</div>
    <h2>4. الحضور والتوقيعات</h2>
    <table class="talk-att"><thead><tr><th>الاسم</th><th>الوظيفة / الشركة</th><th>التوقيع</th></tr></thead><tbody>${att.map(talkAttRow).join('')}</tbody></table>
    <button class="btn btn-light no-print" id="addAttRow" style="margin-top:6px">+ إضافة صف</button>
    <h2>5. ملاحظات ومهام متابعة</h2>
    <label class="pp-field">ملاحظات<textarea data-tf="notes" rows="3">${esc(data.notes||'')}</textarea></label>
    <label class="pp-field">موضوع الاجتماع القادم<input data-tf="next" value="${esc(data.next||'')}"></label>
    <div class="pp-note">المراجع القانونية: ${talkRefs(tp.refs)||'—'} — راجع نص المادة من المكتبة. المحضر للاسترشاد ويُعتمد من مسؤول السلامة.</div>
  </div>`;
  window.scrollTo(0,0);
}
function collectTalk(){
  if(!openTalk) return null;
  const d={topicId:openTalk.topicId,f:{},points:[],attendees:[],notes:'',next:''};
  $$('#talkFormArea [data-tf]').forEach(el=>d.f[el.dataset.tf]=el.value);
  $$('#talkFormArea [data-tp]:checked').forEach(el=>d.points.push(Number(el.dataset.tp)));
  $$('#talkFormArea .talk-att-row').forEach(r=>{ const n=(r.querySelector('[data-att-name]').value||'').trim(); const ro=(r.querySelector('[data-att-role]').value||'').trim(); if(n||ro) d.attendees.push({name:n,role:ro}); });
  d.notes=d.f.notes||''; d.next=d.f.next||'';
  return d;
}
function saveTalk(){
  const d=collectTalk(); if(!d) return;
  const list=store.get('safety_talks',[]);
  if(openTalk.instanceId){ const i=list.findIndex(x=>x.id===openTalk.instanceId); if(i>=0) list[i]={...list[i],topicId:d.topicId,f:d.f,points:d.points,attendees:d.attendees,notes:d.notes,next:d.next,updatedAt:new Date().toISOString()}; }
  else { const id='talk-'+Date.now(); list.push({id,topicId:d.topicId,f:d.f,points:d.points,attendees:d.attendees,notes:d.notes,next:d.next,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}); openTalk.instanceId=id; }
  store.set('safety_talks',list); toast('تم حفظ المحضر');
}
function talkPrintableHtml(){
  const el=$('#talkPaper'); if(!el) return '';
  const clone=el.cloneNode(true);
  clone.querySelectorAll('input').forEach(inp=>{ const sp=document.createElement('span'); if(inp.type==='checkbox'){ sp.textContent=inp.checked?'☑ ':'☐ '; inp.replaceWith(sp); return; } sp.textContent=(inp.type==='date'&&inp.value)?fmtDate(inp.value):(inp.value||''); inp.replaceWith(sp); });
  clone.querySelectorAll('select').forEach(sel=>{ const sp=document.createElement('span'); sp.textContent=sel.value?sel.options[sel.selectedIndex].text:''; sel.replaceWith(sp); });
  clone.querySelectorAll('textarea').forEach(ta=>{ const sp=document.createElement('span'); sp.textContent=ta.value||''; ta.replaceWith(sp); });
  return clone.innerHTML;
}
function printTalk(){
  const paper=$('#talkPaper'); if(!paper) return;
  const backup=paper.innerHTML; paper.innerHTML=talkPrintableHtml();
  document.body.classList.add('print-talk');
  let done=false; const restore=()=>{ if(done) return; done=true; document.body.classList.remove('print-talk'); paper.innerHTML=backup; window.removeEventListener('afterprint',restore); };
  window.addEventListener('afterprint',restore); window.print(); setTimeout(restore,2000);
}
function exportTalkWord(){
  const tp=talkById(openTalk.topicId); if(!tp) return;
  const header='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>'+esc(tp.title)+'</title><style>body{font-family:Tahoma,Arial,sans-serif;direction:rtl;font-size:11pt;line-height:1.6}h1{text-align:center;color:#0d5c63}h2{color:#0d5c63;border-bottom:1px solid #0d5c63;padding-bottom:3px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #777;padding:4px;text-align:right}th{background:#e3f2f1}input{border:0;background:transparent}</style></head><body dir="rtl">';
  download(('محضر اجتماع - '+tp.title+' - '+(openTalk.data.f.date||'')).replace(/[\\/:*?"<>|]/g,'-')+'.doc', header+talkPrintableHtml()+'</body></html>','application/msword');
  toast('تم تنزيل Word');
}
function deleteTalk(id){ if(!confirm('حذف هذا المحضر؟')) return; store.set('safety_talks',store.get('safety_talks',[]).filter(x=>x.id!==id)); renderTalks(); toast('تم الحذف'); }
document.addEventListener('click', e=>{
  const t=e.target;
  const sp=t.closest('[data-sector]'); if(sp){ setSector(sp.dataset.sector); return; }
  const tab=t.closest('[data-talk-tab]'); if(tab){ talkTab=tab.dataset.talkTab; renderTalks(); return; }
  const op=t.closest('[data-talk-open]'); if(op){ openTalkForm(op.dataset.talkOpen); return; }
  if(t.closest('#backFromTalk')){ openTalk=null; $('#talkTabs').style.display=''; renderTalks(); return; }
  if(t.closest('#saveTalkBtn')){ saveTalk(); return; }
  if(t.closest('#printTalkBtn')){ printTalk(); return; }
  if(t.closest('#exportTalkBtn')){ exportTalkWord(); return; }
  if(t.closest('#newTalkBtn')){ const id=openTalk.topicId; openTalk=null; openTalkForm(id); return; }
  if(t.closest('#addAttRow')){ const tb=$('#talkPaper .talk-att tbody'); if(tb) tb.insertAdjacentHTML('beforeend',talkAttRow({})); return; }
  const ot=t.closest('[data-open-talk]'); if(ot){ const m=store.get('safety_talks',[]).find(x=>x.id===ot.dataset.openTalk); if(m) openTalkForm(m.topicId,m.id); return; }
  const dt=t.closest('[data-del-talk]'); if(dt){ deleteTalk(dt.dataset.delTalk); return; }
});


/* ---------- سجل التدريب ---------- */
function trnStatus(t){
  if(!t.expiry) return {k:'none',l:'بدون انتهاء'};
  const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(t.expiry).trim());
  const d=m?new Date(Number(m[3]),Number(m[2])-1,Number(m[1])):new Date(t.expiry); if(isNaN(d)) return {k:'none',l:'—'};
  const days=Math.ceil((d-new Date())/86400000);
  if(days<0) return {k:'exp',l:'منتهية'};
  if(days<=30) return {k:'soon',l:'تنتهي خلال '+days+' يوم'};
  return {k:'ok',l:'سارية'};
}
function renderTraining(){
  const list=store.get('safety_training',[]);
  const st=list.map(t=>({t,s:trnStatus(t)}));
  const exp=st.filter(x=>x.s.k==='exp').length, soon=st.filter(x=>x.s.k==='soon').length;
  $('#trnStats').innerHTML=`<div class="kpi"><b>${list.length}</b><span>سجل تدريب</span></div><div class="kpi"><b>${exp}</b><span>منتهية</span></div><div class="kpi"><b>${soon}</b><span>تنتهي خلال ٣٠ يوم</span></div>`;
  $('#trnEmpty').hidden=list.length>0;
  if(!list.length){ $('#trnTableWrap').innerHTML=''; return; }
  const sorted=[...st].sort((a,b)=>String(dateKey(a.t.expiry)||'99999999').localeCompare(String(dateKey(b.t.expiry)||'99999999')));
  $('#trnTableWrap').innerHTML=`<table><thead><tr><th>العامل</th><th>الدورة</th><th>تنتهي</th><th></th></tr></thead><tbody>${sorted.map(({t,s})=>`<tr><td>${esc(t.employee||'')}${t.job?'<br><small class="muted">'+esc(t.job)+'</small>':''}</td><td>${esc(t.course||'')}${t.provider?'<br><small class="muted">'+esc(t.provider)+'</small>':''}${t.cert?'<br><small class="muted">شهادة: '+esc(t.cert)+'</small>':''}</td><td>${esc(t.expiry?fmtDate(t.expiry):'—')}<br><span class="trn-badge ${s.k}">${esc(s.l)}</span></td><td><button class="del-btn" data-deltrn="${t.id}">حذف</button></td></tr>`).join('')}</tbody></table>`;
}
function trainingForm(){
  $('#modalTitle').textContent='إضافة سجل تدريب';
  $('#modalBody').innerHTML=`<div class="field-row"><label class="field"><span>اسم العامل</span><input id="tEmp"></label><label class="field"><span>الوظيفة</span><input id="tJob"></label></div>
    <div class="field"><span>الدورة / التدريب</span><input id="tCourse" placeholder="مثال: العمل على المرتفعات"></div>
    <div class="field"><span>الجهة المدرِّبة</span><input id="tProvider" placeholder="مثال: مركز تدريب معتمد"></div>
    <div class="field-row"><label class="field"><span>تاريخ التدريب</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="tDate" value="${fmtDate(todayISO())}"></label><label class="field"><span>تاريخ الانتهاء</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="tExpiry"></label></div>
    <div class="field-row"><label class="field"><span>رقم الشهادة</span><input id="tCert"></label><label class="field"><span>النتيجة</span><select id="tResult"><option>ناجح</option><option>راسب</option><option>حضور فقط</option></select></label></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveTrn">حفظ</button><button class="btn btn-light" id="cancelTrn">إلغاء</button></div>`;
  openModal();
  $('#saveTrn').onclick=()=>{
    const emp=$('#tEmp').value.trim(), course=$('#tCourse').value.trim();
    if(!emp||!course){ toast('اكتب اسم العامل والدورة'); return; }
    const list=store.get('safety_training',[]);
    list.push({id:uid(),employee:emp,job:$('#tJob').value.trim(),course,provider:$('#tProvider').value.trim(),date:$('#tDate').value,expiry:$('#tExpiry').value,cert:$('#tCert').value.trim(),result:$('#tResult').value});
    store.set('safety_training',list); closeModal(); renderTraining(); toast('تم حفظ سجل التدريب');
  };
  $('#cancelTrn').onclick=closeModal;
}
function exportTrainingCSV(){
  const list=store.get('safety_training',[]); if(!list.length){ toast('لا توجد بيانات'); return; }
  const rows=[['العامل','الوظيفة','الدورة','الجهة','التاريخ','تنتهي','الشهادة','النتيجة','الحالة']];
  list.forEach(t=>{ const s=trnStatus(t); rows.push([t.employee,t.job,t.course,t.provider,t.date,t.expiry,t.cert,t.result,s.l]); });
  downloadCSV('سجل-التدريب.csv',rows); toast('تم تنزيل CSV');
}
function printTraining(){ document.body.classList.add('print-training'); window.print(); setTimeout(()=>document.body.classList.remove('print-training'),800); }
document.addEventListener('click', e=>{
  const t=e.target;
  if(t.closest('#addTrnBtn')){ trainingForm(); return; }
  if(t.closest('#exportTrnBtn')){ exportTrainingCSV(); return; }
  if(t.closest('#printTrnBtn')){ printTraining(); return; }
  const d=t.closest('[data-deltrn]'); if(d){ if(confirm('حذف سجل التدريب؟')){ store.set('safety_training',store.get('safety_training',[]).filter(x=>x.id!==d.dataset.deltrn)); renderTraining(); toast('تم الحذف'); } return; }
});


/* ---------- سجل مهمات الوقاية PPE ---------- */
const PPE_ITEMS=['خوذة','نظارة واقية','واقي سمع','كمامة أتربة','كمامة فلتر','قفازات عمل','قفازات كهرباء','حذاء سلامة','سترة عاكسة','حزام أمان','بدلة عمل','واقي وجه','حبل إنقاذ'];
function ppeStatus(p){
  if(!p.replaceDue) return {k:'none',l:'بدون استبدال'};
  const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(p.replaceDue).trim());
  const d=m?new Date(Number(m[3]),Number(m[2])-1,Number(m[1])):new Date(p.replaceDue); if(isNaN(d)) return {k:'none',l:'—'};
  const days=Math.ceil((d-new Date())/86400000);
  if(days<0) return {k:'exp',l:'مستحق الاستبدال'};
  if(days<=30) return {k:'soon',l:'خلال '+days+' يوم'};
  return {k:'ok',l:'سليم'};
}
function renderPpe(){
  const list=store.get('safety_ppe',[]);
  const st=list.map(p=>({p,s:ppeStatus(p)}));
  const exp=st.filter(x=>x.s.k==='exp').length, soon=st.filter(x=>x.s.k==='soon').length;
  $('#ppeStats').innerHTML=`<div class="kpi"><b>${list.length}</b><span>عملية صرف</span></div><div class="kpi"><b>${exp}</b><span>مستحق الاستبدال</span></div><div class="kpi"><b>${soon}</b><span>خلال ٣٠ يوم</span></div>`;
  $('#ppeEmpty').hidden=list.length>0;
  if(!list.length){ $('#ppeTableWrap').innerHTML=''; return; }
  const sorted=[...st].sort((a,b)=>String(dateKey(a.p.replaceDue)||'99999999').localeCompare(String(dateKey(b.p.replaceDue)||'99999999')));
  $('#ppeTableWrap').innerHTML=`<table><thead><tr><th>العامل</th><th>المهمة</th><th>الاستبدال</th><th></th></tr></thead><tbody>${sorted.map(({p,s})=>`<tr><td>${esc(p.employee||'')}${p.job?'<br><small class="muted">'+esc(p.job)+'</small>':''}</td><td>${esc(p.item||'')}${p.size?' • مقاس '+esc(p.size):''}${p.qty?' • عدد '+esc(p.qty):''}<br><small class="muted">صرف: ${esc(fmtDate(p.issueDate))}</small></td><td>${esc(p.replaceDue?fmtDate(p.replaceDue):'—')}<br><span class="trn-badge ${s.k}">${esc(s.l)}</span></td><td><button class="del-btn" data-delppe="${p.id}">حذف</button></td></tr>`).join('')}</tbody></table>`;
}
function ppeForm(){
  $('#modalTitle').textContent='إضافة صرف مهمات وقاية';
  $('#modalBody').innerHTML=`<div class="field-row"><label class="field"><span>اسم العامل</span><input id="pEmp"></label><label class="field"><span>الوظيفة</span><input id="pJob"></label></div>
    <div class="field"><span>المهمة</span><select id="pItem">${PPE_ITEMS.map(x=>`<option>${x}</option>`).join('')}</select></div>
    <div class="field-row"><label class="field"><span>المقاس</span><input id="pSize"></label><label class="field"><span>الكمية</span><input type="number" id="pQty" min="1" value="1"></label></div>
    <div class="field-row"><label class="field"><span>تاريخ الصرف</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="pIssue" value="${fmtDate(todayISO())}"></label><label class="field"><span>تاريخ الاستبدال</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="pReplace"></label></div>
    <div class="field"><span>ملاحظات</span><input id="pNote" placeholder="مثال: بدل تالف — تسليم قديم"></div>
    <div class="form-actions"><button class="btn btn-primary" id="savePpe">حفظ</button><button class="btn btn-light" id="cancelPpe">إلغاء</button></div>`;
  openModal();
  $('#savePpe').onclick=()=>{
    const emp=$('#pEmp').value.trim(); if(!emp){ toast('اكتب اسم العامل'); return; }
    const list=store.get('safety_ppe',[]);
    list.push({id:uid(),employee:emp,job:$('#pJob').value.trim(),item:$('#pItem').value,size:$('#pSize').value.trim(),qty:Number($('#pQty').value)||1,issueDate:$('#pIssue').value,replaceDue:$('#pReplace').value,note:$('#pNote').value.trim()});
    store.set('safety_ppe',list); closeModal(); renderPpe(); toast('تم حفظ الصرف');
  };
  $('#cancelPpe').onclick=closeModal;
}
function exportPpeCSV(){
  const list=store.get('safety_ppe',[]); if(!list.length){ toast('لا توجد بيانات'); return; }
  const rows=[['العامل','الوظيفة','المهمة','المقاس','الكمية','تاريخ الصرف','الاستبدال','الحالة','ملاحظات']];
  list.forEach(p=>{ const s=ppeStatus(p); rows.push([p.employee,p.job,p.item,p.size,p.qty,p.issueDate,p.replaceDue,s.l,p.note]); });
  downloadCSV('سجل-مهمات-الوقاية.csv',rows); toast('تم تنزيل CSV');
}
function printPpe(){ document.body.classList.add('print-ppe'); window.print(); setTimeout(()=>document.body.classList.remove('print-ppe'),800); }
document.addEventListener('click', e=>{
  const t=e.target;
  if(t.closest('#addPpeBtn')){ ppeForm(); return; }
  if(t.closest('#exportPpeBtn')){ exportPpeCSV(); return; }
  if(t.closest('#printPpeBtn')){ printPpe(); return; }
  const d=t.closest('[data-delppe]'); if(d){ if(confirm('حذف عملية الصرف؟')){ store.set('safety_ppe',store.get('safety_ppe',[]).filter(x=>x.id!==d.dataset.delppe)); renderPpe(); toast('تم الحذف'); } return; }
});


/* ---------- الملاحظات والإجراءات التصحيحية ---------- */
const OBS_TYPES=[['unsafe_act','تصرف غير آمن'],['unsafe_cond','وضع غير آمن'],['near_miss','حادث وشيك'],['positive','ملاحظة إيجابية']];
const ACT_STATUS=[['open','مفتوح'],['progress','جاري'],['closed','مغلق']];
function actStatus(a){
  if(a.status==='closed') return {k:'ok',l:'مغلق'};
  const dk=dateKey(a.due); const today=dateKey(fmtDate(todayISO()));
  if(dk && dk<today) return {k:'exp',l:'متأخر'};
  return a.status==='progress'?{k:'soon',l:'جاري'}:{k:'none',l:'مفتوح'};
}
function renderField(){
  const obs=store.get('safety_obs',[]), acts=store.get('safety_actions',[]);
  const open=acts.filter(a=>a.status!=='closed').length;
  const late=acts.filter(a=>actStatus(a).k==='exp').length;
  const month=(fmtDate(todayISO())||'').slice(3);
  const obsMonth=obs.filter(o=>String(o.date||'').slice(3)===month).length;
  $('#fieldStats').innerHTML=`<div class="kpi"><b>${open}</b><span>إجراء مفتوح</span></div><div class="kpi"><b>${late}</b><span>متأخر</span></div><div class="kpi"><b>${obsMonth}</b><span>ملاحظة هذا الشهر</span></div>`;
  const tabs=[['obs','الملاحظات',obs.length],['acts','الإجراءات',acts.length]];
  $('#fieldTabs').innerHTML=tabs.map(([id,l,n])=>`<button class="chip ${fieldTab===id?'active':''}" data-field-tab="${id}">${l} <small style="opacity:.75">(${n})</small></button>`).join('');
  if(fieldTab==='acts'){
    $('#fieldObs').hidden=true; $('#fieldActs').hidden=false;
    const sorted=[...acts].sort((a,b)=>String(dateKey(a.due)||'99999999').localeCompare(String(dateKey(b.due)||'99999999')));
    $('#fieldActs').innerHTML=acts.length?`<div class="table-wrap"><table><thead><tr><th>الإجراء</th><th>الحالة</th><th></th></tr></thead><tbody>${sorted.map(a=>{const s=actStatus(a);return `<tr><td>${esc(a.title)}<br><small class="muted">${esc(a.owner||'بدون مسؤول')} • استحقاق ${esc(a.due?fmtDate(a.due):'—')}${a.source?' • '+esc(a.source):''}</small></td><td><span class="trn-badge ${s.k}">${esc(s.l)}</span></td><td><div style="display:flex;gap:4px"><button class="btn btn-light" data-act-next="${a.id}">${a.status==='closed'?'فتح':(a.status==='open'?'بدء':'إغلاق')}</button><button class="del-btn" data-delact="${a.id}">حذف</button></div></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="empty">مفيش إجراءات بعد. أي ملاحظة أو حادث ممكن يولّد إجراء.</div>';
    return;
  }
  $('#fieldActs').hidden=true; $('#fieldObs').hidden=false;
  const os=[...obs].sort((a,b)=>dateKey(b.date).localeCompare(dateKey(a.date)));
  $('#fieldObs').innerHTML=obs.length?`<div class="table-wrap"><table><thead><tr><th>الملاحظة</th><th></th></tr></thead><tbody>${os.map(o=>`<tr><td>${esc(o.desc)}<br><small class="muted">${esc(fmtDate(o.date))} • ${esc((OBS_TYPES.find(t=>t[0]===o.type)||[])[1]||o.type)}${o.loc?' • '+esc(o.loc):''}${o.reporter?' • '+esc(o.reporter):''}${o.actionId?' • له إجراء تصحيحي':''}</small></td><td><button class="del-btn" data-delobs="${o.id}">حذف</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">مفيش ملاحظات مسجلة. سجّل أول ملاحظة من الميدان.</div>';
}
function obsForm(){
  $('#modalTitle').textContent='تسجيل ملاحظة ميدانية';
  $('#modalBody').innerHTML=`<div class="field-row"><label class="field"><span>التاريخ</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="oDate" value="${fmtDate(todayISO())}"></label><label class="field"><span>النوع</span><select id="oType">${OBS_TYPES.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label></div>
    <div class="field"><span>الوصف</span><textarea id="oDesc" placeholder="إيه اللي شفته؟ مكانه فين؟"></textarea></div>
    <div class="field-row"><label class="field"><span>الموقع / القسم</span><input id="oLoc"></label><label class="field"><span>مين بلّغ</span><input id="oRep"></label></div>
    <label class="field" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="oMakeAct" checked style="width:auto"> <span>إنشاء إجراء تصحيحي فوراً</span></label>
    <div class="field-row"><label class="field"><span>المسؤول عن الإجراء</span><input id="oOwner"></label><label class="field"><span>الاستحقاق</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="oDue"></label></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveObs">حفظ</button><button class="btn btn-light" id="cancelObs">إلغاء</button></div>`;
  openModal();
  $('#saveObs').onclick=()=>{
    const desc=$('#oDesc').value.trim(); if(!desc){ toast('اكتب وصف الملاحظة'); return; }
    const obs=store.get('safety_obs',[]);
    const id=uid(); const rec={id,sector:getSector(),date:$('#oDate').value,type:$('#oType').value,desc,loc:$('#oLoc').value.trim(),reporter:$('#oRep').value.trim()};
    if($('#oMakeAct').checked){
      const acts=store.get('safety_actions',[]); const aid=uid();
      acts.push({id:aid,title:desc.slice(0,90),source:'ملاحظة ميدانية',owner:$('#oOwner').value.trim(),due:$('#oDue').value,status:'open',notes:''});
      store.set('safety_actions',acts); rec.actionId=aid;
    }
    obs.push(rec); store.set('safety_obs',obs); closeModal(); renderField(); toast('تم حفظ الملاحظة');
  };
  $('#cancelObs').onclick=closeModal;
}
function actionForm(){
  $('#modalTitle').textContent='إجراء تصحيحي جديد';
  $('#modalBody').innerHTML=`<div class="field"><span>الإجراء المطلوب</span><input id="aTitle" placeholder="مثال: تركيب حاجز حول فتحة الحفر"></div>
    <div class="field-row"><label class="field"><span>المسؤول</span><input id="aOwner"></label><label class="field"><span>الاستحقاق</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="aDue"></label></div>
    <div class="field-row"><label class="field"><span>المصدر</span><select id="aSource"><option>ملاحظة ميدانية</option><option>حادث</option><option>تدقيق</option><option>تفتيش</option><option>أخرى</option></select></label><label class="field"><span>الأولوية</span><select id="aPrio"><option>عادية</option><option>عالية</option><option>عاجلة</option></select></label></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveAct">حفظ</button><button class="btn btn-light" id="cancelAct">إلغاء</button></div>`;
  openModal();
  $('#saveAct').onclick=()=>{
    const title=$('#aTitle').value.trim(); if(!title){ toast('اكتب الإجراء'); return; }
    const acts=store.get('safety_actions',[]);
    acts.push({id:uid(),title,source:$('#aSource').value,owner:$('#aOwner').value.trim(),due:$('#aDue').value,status:'open',prio:$('#aPrio').value});
    store.set('safety_actions',acts); closeModal(); renderField(); toast('تم حفظ الإجراء');
  };
  $('#cancelAct').onclick=closeModal;
}
function exportFieldCSV(){
  const obs=store.get('safety_obs',[]), acts=store.get('safety_actions',[]);
  if(!obs.length&&!acts.length){ toast('لا توجد بيانات'); return; }
  const rows=[['النوع','التاريخ','الوصف','الموقع','المُبلِّغ'],...obs.map(o=>['ملاحظة',o.date,o.desc,o.loc,o.reporter]),[],['الإجراء','المسؤول','الاستحقاق','الحالة','المصدر'],...acts.map(a=>[a.title,a.owner,a.due,actStatus(a).l,a.source])];
  downloadCSV('الملاحظات-والإجراءات.csv',rows); toast('تم تنزيل CSV');
}
function printField(){ document.body.classList.add('print-field'); window.print(); setTimeout(()=>document.body.classList.remove('print-field'),800); }
document.addEventListener('click', e=>{
  const t=e.target;
  const tb=t.closest('[data-field-tab]'); if(tb){ fieldTab=tb.dataset.fieldTab; renderField(); return; }
  if(t.closest('#addObsBtn')){ obsForm(); return; }
  if(t.closest('#addActBtn')){ actionForm(); return; }
  if(t.closest('#exportFieldBtn')){ exportFieldCSV(); return; }
  if(t.closest('#printFieldBtn')){ printField(); return; }
  const an=t.closest('[data-act-next]'); if(an){ const list=store.get('safety_actions',[]); const a=list.find(x=>x.id===an.dataset.actNext); if(a){ a.status=a.status==='closed'?'open':(a.status==='open'?'progress':'closed'); if(a.status==='closed') a.closedAt=new Date().toISOString(); store.set('safety_actions',list); renderField(); toast('تم تحديث الحالة'); } return; }
  const da=t.closest('[data-delact]'); if(da){ if(confirm('حذف الإجراء؟')){ store.set('safety_actions',store.get('safety_actions',[]).filter(x=>x.id!==da.dataset.delact)); renderField(); } return; }
  const dob=t.closest('[data-delobs]'); if(dob){ if(confirm('حذف الملاحظة؟')){ store.set('safety_obs',store.get('safety_obs',[]).filter(x=>x.id!==dob.dataset.delobs)); renderField(); } return; }
});


/* ---------- التدقيقات والتفتيش بدرجة ---------- */
const AUDIT_TEMPLATES={
 'عام':[['الممرات والمخارج خالية ومحددة',3],['معدات الوقاية الشخصية مستخدمة ومناسبة',3],['ترتيب ونظافة الموقع',2],['لافتات التحذير والمناطق المحظورة',2],['الإسعافات الأولية متاحة ومكتملة',2],['معدات الإطفاء موجودة وصالحة',3],['تصاريح العمل معتمدة ومعلقة',3],['الكهرباء: لوحات مغلقة وكابلات سليمة',3]],
 'حفر':[['الحفر مسور أو مغطى بإحكام',4],['سلالم خروج كل ٧.٥ متر',3],['دعامات أو ميل آمن حسب التربة',4],['منع المعدات قريب من الحافة',2],['فحص الخدمات المدفونة قبل الحفر',3],['مراقب فوق الحفرة',2],['تصريف المياه',2]],
 'مرتفعات':[['سقالة بقاعدة ثابتة وأرضية كاملة',4],['حواجز علوية ووسطية ولوح قدم',4],['حزام أمان مربوط فوق الكتف',4],['سلالم بزاوية ٧٥ درجة',2],['منع العمل في رياح شديدة',2],['خطة إنقاذ بعد السقوط',2]],
 'رفع':[['خطة رفع وحساب حمولة',4],['فحص أحزمة وسلاسل',3],['منع الوقوف تحت الحمل',4],['إشارات موحدة ومشغل واحد',2],['أرض مستوية وأوتاد',2],['حد الرياح',2]],
 'كهرباء':[['فصل المصدر وتطبيق LOTO',4],['التحقق بالقياس لا بالافتراض',3],['أدوات معزولة مناسبة للجهد',3],['منع العمل منفرداً على لوحة حية',3],['الأرضي والحماية التفاضلية',2],['كابلات ولوحات سليمة',2]],
 'أعمال ساخنة':[['تصريح عمل ساخن معتمد',4],['إزالة أو تغطية المواد القابلة للاشتعال',4],['مراقب حريق ومطفأة',4],['فحص الموقع ٦٠ دقيقة بعد العمل',3],['أسطوانات وخراطيم سليمة',2]],
 'أماكن مغلقة':[['تصريح دخول وقياس غازات',4],['تهوية مستمرة',3],['مراقب على الفتحة واتصال',3],['حزام إنقاذ وثلاثية سحب',3],['خطة إنقاذ',3],['الأكسجين ١٩.٥–٢٣.٥٪',2]],
 'إطفاء':[['طفايات صالحة وفي مكانها',4],['تاريخ الفحص والضغط',3],['إنذار ولوحة تحكم تعمل',3],['مخارج الإخلاء مفتوحة',4],['نقطة تجمع واضحة',2],['تجربة إخلاء موثقة',2]],
 'نظافة الموقع':[['ممرات خالية',3],['كابلات مرفوعة أو مغطاة',2],['مخلفات في مكان مخصص',2],['تسريبات منظفة',2],['إضاءة كافية',2]],
 'مطبخ ومطاعم':[['أسطح وأدوات نظيفة ومعقمة',4],['فصل اللحوم النيئة عن المطبوخة',4],['تبريد أقل من ٥ درجات',4],['مطفأة حريق مطبخ (K) موجودة',4],['شفاط وتنظيف الشحوم',3],['مهمات وقاية وأحذية مانعة للانزلاق',3]],
 'مسبح وسلامة مائية':[['منقذ حاضر ومؤهل',4],['عمق المياه معلن',3],['حواجز وبوابات أطفال',3],['كيميائية المياه مضبوطة ومسجلة',4],['أرضيات غير زلقة ومصارف',2],['إسعاف وإنقاذ متاح',3]],
 'حراسة الآلات':[['حواجز وأغطية مثبتة',4],['مفاتيح توقف طوارئ تعمل',4],['LOTO مطبق',4],['ممنوع الملابس الفضفاضة',2],['صيانة دورية موثقة',2],['تدريب المشغل موثق',3]],
 'مناولة مواد':[['رافعات شوكية بفحص ساري',4],['مسارات منفصلة للمشاة',3],['أحمال مثبتة ولا تتجاوز القدرة',4],['إشارات صوتية وإضاءة',2],['تخزين آمن على أرفف',3]]
};
const AUDIT_SECTORS={
 'عام':['مواقع','مصانع','فنادق'],'حفر':['مواقع'],'مرتفعات':['مواقع','مصانع'],'رفع':['مواقع','مصانع'],
 'كهرباء':['مواقع','مصانع','فنادق'],'أعمال ساخنة':['مواقع','مصانع'],'أماكن مغلقة':['مواقع','مصانع'],
 'إطفاء':['مواقع','مصانع','فنادق'],'نظافة الموقع':['مواقع','مصانع','فنادق'],
 'مطبخ ومطاعم':['فنادق'],'مسبح وسلامة مائية':['فنادق'],'حراسة الآلات':['مصانع'],'مناولة مواد':['مصانع','مواقع']
};
function auditTypesForSector(){ const sec=getSector(); return Object.keys(AUDIT_TEMPLATES).filter(t=>(AUDIT_SECTORS[t]||['مواقع','مصانع','فنادق']).includes(sec)); }
function auditItems(a){ return (AUDIT_TEMPLATES[a.type]||AUDIT_TEMPLATES['عام']).map(x=>x[0]); }
function auditWeights(a){ return (AUDIT_TEMPLATES[a.type]||AUDIT_TEMPLATES['عام']).map(x=>x[1]); }
function auditScore(a){
  const w=auditWeights(a); let got=0, max=0, fail=0;
  (a.results||[]).forEach((r,i)=>{ if(r==='pass'||r==='fail'){ max+=w[i]||1; if(r==='pass') got+=w[i]||1; else fail++; } });
  return {app:null,fail,tot:max,score:max?Math.round(got*100/max):0};
}
function renderAudits(){
  const list=store.get('safety_audits',[]);
  const avg=list.length?Math.round(list.reduce((s,a)=>s+auditScore(a).score,0)/list.length):0;
  const fails=list.reduce((s,a)=>s+auditScore(a).fail,0);
  $('#audStats').innerHTML=`<div class="kpi"><b>${list.length}</b><span>تدقيق</span></div><div class="kpi"><b>${avg}%</b><span>متوسط الالتزام</span></div><div class="kpi"><b>${fails}</b><span>ملاحظات عدم مطابقة</span></div>`;
  $('#audEmpty').hidden=list.length>0;
  if(!list.length){ $('#audTableWrap').innerHTML=''; return; }
  const sorted=[...list].sort((a,b)=>dateKey(b.date).localeCompare(dateKey(a.date)));
  $('#audTableWrap').innerHTML=`<div class="table-wrap"><table><thead><tr><th>التدقيق</th><th>الدرجة</th><th></th></tr></thead><tbody>${sorted.map(a=>{const s=auditScore(a);return `<tr><td>${esc(a.title)}<br><small class="muted">${esc(fmtDate(a.date))} • ${esc(a.area||'—')} • ${esc(a.auditor||'—')}</small></td><td><b>${s.score}%</b><br><small class="muted">${s.fail} عدم مطابقة</small></td><td><div style="display:flex;gap:4px"><button class="btn btn-light" data-open-audit="${a.id}">فتح</button><button class="del-btn" data-delaudit="${a.id}">حذف</button></div></td></tr>`;}).join('')}</tbody></table></div>`;
}
function auditForm(){
  $('#modalTitle').textContent='تدقيق جديد';
  $('#modalBody').innerHTML=`<div class="field"><span>نوع التفتيش</span><select id="auType">${auditTypesForSector().map(t=>`<option>${t}</option>`).join('')}</select></div>
    <div class="field"><span>عنوان التفتيش</span><input id="auTitle" placeholder="مثال: تفتيش أسبوعي — قطاع B"></div>
    <div class="field-row"><label class="field"><span>التاريخ</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="auDate" value="${fmtDate(todayISO())}"></label><label class="field"><span>الموقع / القطاع</span><input id="auArea"></label></div>
    <div class="field"><span>المدقق</span><input id="auAuditor"></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveAudit">حفظ وبدء البنود</button><button class="btn btn-light" id="cancelAudit">إلغاء</button></div>`;
  openModal();
  $('#saveAudit').onclick=()=>{
    const title=$('#auTitle').value.trim(); if(!title){ toast('اكتب عنوان التدقيق'); return; }
    const list=store.get('safety_audits',[]);
    const rec={id:uid(),sector:getSector(),type:$('#auType').value,title,date:$('#auDate').value,area:$('#auArea').value.trim(),auditor:$('#auAuditor').value.trim(),results:auditItems({type:$('#auType').value}).map(()=>'')};
    list.push(rec); store.set('safety_audits',list); closeModal(); openAudit(rec.id);
  };
  $('#cancelAudit').onclick=closeModal;
}
function openAudit(id){
  const list=store.get('safety_audits',[]); const a=list.find(x=>x.id===id); if(!a) return;
  $('#audListWrap').hidden=true; $('#audFormArea').hidden=false;
  const s=auditScore(a);
  $('#audFormArea').innerHTML=`<div class="permit-form-head"><div><h2>${esc(a.title)}</h2><div class="muted small">${esc(fmtDate(a.date))} • ${esc(a.area||'')} • ${esc(a.auditor||'')}</div></div><button class="btn btn-light" id="backFromAudit">رجوع</button></div>
    <div class="kpi-grid"><div class="kpi"><b id="audLiveScore">${s.score}%</b><span>الالتزام</span></div><div class="kpi"><b id="audLiveFail">${s.fail}</b><span>عدم مطابقة</span></div></div>
    <div class="permit-paper" id="auditPaper">
      <h1>تقرير تدقيق — ${esc(a.title)}</h1>
      <div class="pp-grid"><label class="pp-field">التاريخ<input data-af="date" value="${esc(fmtDate(a.date))}" readonly></label><label class="pp-field">الموقع<input data-af="area" value="${esc(a.area||'')}"></label><label class="pp-field">المدقق<input data-af="auditor" value="${esc(a.auditor||'')}"></label></div>
      <h2>بنود التفتيش</h2>
      <div class="pp-checks">${auditItems(a).map((it,i)=>`<div class="audit-item"><span>${i+1}. ${esc(it)}</span><span class="audit-opts">${[['pass','مطابق'],['fail','غير مطابق'],['na','لا ينطبق']].map(([v,l])=>`<label><input type="radio" name="ai${i}" value="${v}" data-ai="${i}" ${a.results[i]===v?'checked':''}> ${l}</label>`).join('')}</span></div>`).join('')}</div>
      <div class="pp-note">الدرجة = عدد البنود المطابقة ÷ (المطابقة + غير المطابقة). «لا ينطبق» لا تُحسب.</div>
    </div>
    <div class="permit-actions"><button class="btn btn-primary" id="saveAuditBtn">حفظ</button><button class="btn btn-light" id="printAuditBtn">طباعة</button><button class="btn btn-light" id="exportAuditBtn">Word</button></div>`;
  $('#backFromAudit').onclick=()=>{ $('#audFormArea').hidden=true; $('#audListWrap').hidden=false; renderAudits(); };
  const collect=()=>{ const r=auditItems(a).map(()=>''); $$('#audFormArea [data-ai]').forEach(el=>{ if(el.checked) r[Number(el.dataset.ai)]=el.value; }); return r; };
  const refresh=()=>{ const sc=auditScore({type:a.type,results:collect()}); $('#audLiveScore').textContent=sc.score+'%'; $('#audLiveFail').textContent=sc.fail; };
  $$('#audFormArea [data-ai]').forEach(el=>el.addEventListener('change',refresh));
  $('#saveAuditBtn').onclick=()=>{
    const all=store.get('safety_audits',[]); const i=all.findIndex(x=>x.id===id); if(i<0) return;
    all[i]={...all[i],results:collect(),area:$('[data-af="area"]').value.trim(),auditor:$('[data-af="auditor"]').value.trim()};
    store.set('safety_audits',all);
    const fails=collect().map((v,k)=>v==='fail'?k:-1).filter(k=>k>=0);
    if(fails.length){
      const acts=store.get('safety_actions',[]);
      fails.forEach(k=>acts.push({id:uid(),title:'عدم مطابقة: '+auditItems(all[i])[k],source:'تفتيش: '+all[i].title,owner:'',due:'',status:'open'}));
      store.set('safety_actions',acts); toast('تم الحفظ + '+fails.length+' إجراء — حدد المسؤول من قسم الإجراءات');
    } else toast('تم حفظ التدقيق');
  };
  $('#printAuditBtn').onclick=()=>{ document.body.classList.add('print-audit'); window.print(); setTimeout(()=>document.body.classList.remove('print-audit'),800); };
  $('#exportAuditBtn').onclick=()=>{
    const rows=[['البند','النتيجة']]; auditItems(all[i]).forEach((it,i)=>rows.push([it,({pass:'مطابق',fail:'غير مطابق',na:'لا ينطبق'})[collect()[i]]||'لم يُقيَّم']));
    rows.push([],['الدرجة',auditScore({type:a.type,results:collect()}).score+'%']);
    downloadCSV('تدقيق-'+all[i].title.replace(/[\\/:*?"<>|]/g,'-')+'.csv',rows); toast('تم تنزيل CSV');
  };
}
document.addEventListener('click', e=>{
  const t=e.target;
  if(t.closest('#addAuditBtn')){ auditForm(); return; }
  const o=t.closest('[data-open-audit]'); if(o){ openAudit(o.dataset.openAudit); return; }
  const d=t.closest('[data-delaudit]'); if(d){ if(confirm('حذف التدقيق؟')){ store.set('safety_audits',store.get('safety_audits',[]).filter(x=>x.id!==d.dataset.delaudit)); renderAudits(); } return; }
});


/* ---------- امتحانات السلامة ---------- */
const EXAM_BANK={
'مهمات الوقاية الشخصية':[
 ['إيه آخر خط دفاع في هرمية التحكم بالمخاطر؟',['الضوابط الهندسية','مهمات الوقاية الشخصية','الإجراءات الإدارية'],1,'المهمة هي آخر خط لأنها لا تزيل الخطر.'],
 ['الخوذة تتغير لو إيه؟',['اتخسرت أو اتشقت','كل سنة بالضبط','لما يتغير اللون'],0,'أي تلف في القشرة أو الحزام يلغي صلاحيتها.'],
 ['حزام الأمان بيتثبت فين؟',['أي حاجة ثابتة','نقطة تثبيت معتمدة فوق مستوى الكتف','السقالة نفسها'],1,'نقطة التثبيت لازم معتمدة وتتحمل الحمل.'],
 ['الكمامة الورقية تنفع ضد؟',['الأتربة','الغازات السامة','نقص الأكسجين'],0,'الفلتر الورقي للأتربة فقط.'],
 ['القفازات الكهربائية لازم تكون؟',['جلد عادي','مطابقة للجهد ومعزولة ومفحوصة','أي قفاز سميك'],1,'فئة العزل لازم تناسب الجهد.'],
 ['مهمة تالفة تعمل إيه؟',['تستخدمها بحرص','تسلمها وتطلب بدل','تصلحها بنفسك'],1,'التالف يُستبدل ولا يُستخدم.'],
 ['نظارة الأمان لازم تكون؟',['شفافة بس','مطابقة للمعيار ومقاس مناسب','أي نظارة'],1,'لازم تحمي من الخطر المحدد.'],
 ['حماية السمع بتستخدم لما الصوت يعدي؟',['٨٥ ديسيبل','٥٠ ديسيبل','١٢٠ ديسيبل'],0,'٨٥ ديسيبل على ٨ ساعات هو حد البدء.'],
 ['حذاء السلامة لازم يكون؟',['عادي','مقاوم للانزلاق ومطابق','رياضي'],1,'حسب طبيعة الأرض والمخاطر.'],
 ['مين مسؤول إن المهمة مناسبة؟',['العامل','صاحب العمل والمسؤول','المورد'],1,'التوفير والملاءمة مسؤولية صاحب العمل.']],
'العمل على المرتفعات':[
 ['من ارتفاع كام يبدأ اعتبار العمل على ارتفاع؟',['متر','مترين أو أكثر','عشرة متر'],1,'من مترين وأكثر تحتاج حماية من السقوط.'],
 ['زاوية السلم المثالية؟',['٤٥ درجة','٧٥ درجة (نسبة ١:٤)','٩٠ درجة'],1,'قاعدة ١:٤.'],
 ['الحزام يتثبت فين؟',['فوق مستوى الكتف','عند القدم','على الحزام نفسه'],0,'لتقليل مسافة السقوط.'],
 ['السقالة تحتاج إيه؟',['أرضية كاملة وحواجز','لوح خشب واحد','حبال'],0,'أرضية كاملة + حاجز علوي ووسطي ولوح قدم.'],
 ['ممنوع العمل على ارتفاع في؟',['رياح شديدة أو مطر','النهار','الصيف'],0,'الظروف الجوية توقف العمل.'],
 ['السلالم تُستخدم كـ؟',['منصة عمل دائمة','وسيلة وصول فقط','سقالة'],1,'الوصول فقط وبثلاث نقاط تماس.'],
 ['بعد السقوط المحتمل لازم؟',['خطة إنقاذ','سحب العامل بالحبل فوراً','تركه'],0,'خطة الإنقاذ جزء من التصريح.'],
 ['فتحات الأرضيات تُغطى بـ؟',['خشب خفيف','غطاء مثبت يتحمل الحمل ومسور','كرتون'],1,'تغطية كاملة ومثبتة.'],
 ['الحبال والأحزمة تُفحص؟',['قبل كل استخدام','سنوياً','عند الشراء'],0,'فحص بصري قبل كل استخدام.'],
 ['ممنوع الوقوف على؟',['الحاجز العلوي','الأرضية','المنصة'],0,'الحاجز ليس للوقوف.']],
'سلامة الكهرباء':[
 ['قبل أي عمل كهربائي لازم؟',['فصل المصدر والتحقق بالقياس','إبلاغ زميل','لبس قفاز'],0,'افصل، تحقق، أقفل، لوّح.'],
 ['LOTO معناها؟',['قفل ووسم','فصل وتوصيل','فحص وتشغيل'],0,'Lockout/Tagout.'],
 ['التحقق من الفصل بيكون بـ؟',['الافتراض','جهاز قياس مناسب','النظر'],1,'القياس هو الإثبات.'],
 ['ممنوع العمل منفرداً على؟',['لوحة حية','لوحة مفصولة','كابل أرضي'],0,'اللوحات الحية تحتاج مراقب.'],
 ['الأدوات لازم تكون؟',['معزولة ومناسبة للجهد','معدنية','أي أداة'],0,'فئة العزل حسب الجهد.'],
 ['الكابل المتعري يتعامل معاه بـ؟',['فصل المصدر وتبليغ','لمسه','تغطيته بقماش'],0,'لا تلمس.'],
 ['الحماية التفاضلية تحمي من؟',['تسرب التيار','الحرارة','الصوت'],0,'RCD/ELCB.'],
 ['الأرضي وظيفته؟',['تسريب التيار للأرض','زيادة الجهد','تقليل الأمبير'],0,'مسار آمن للتيار.'],
 ['قبل إعادة التغذية لازم؟',['تأكد من خلو المكان وإبلاغ الجميع','تشغيل فوري','إزالة اللافتات فقط'],0,'تنسيق كامل.'],
 ['المعدة الكهربائية التالفة؟',['تستخدم بحرص','تُعزل عن الخدمة وتُوسم','تصلح لاحقاً'],1,'وسم «خارج الخدمة».']],
'المناولة اليدوية':[
 ['الرفع الصحيح يبدأ بـ؟',['ثني الركبتين وتقريب الحمل','اللف بالجسم','الرفع بسرعة'],0,'الظهر مستقيم والحمل قريب.'],
 ['ممنوع اللف بالجسم أثناء؟',['الرفع','المشي','الجلوس'],0,'لف بالقدمين.'],
 ['الحمل الثقيل يُرفع بـ؟',['الظهر','معدة مساعدة أو شخصين','الذراعين'],1,'قلل الحمل الفردي.'],
 ['علامة الحمل الزائد؟',['ألم في الظهر','عرق','عطش'],0,'ألم مبكر يستدعي توقف.'],
 ['أقصى وزن رفع فردي آمن تقريباً؟',['٢٥ كجم','١٠٠ كجم','٥ كجم'],0,'حسب OSHA ~٢٥ كجم.'],
 ['الرفع المتكرر يحتاج؟',['فترات راحة وتمارين','تجاهل','سرعة أكبر'],0,'لتقليل الإجهاد التراكمي.'],
 ['الحمل بعيد عن الجسم يزيد؟',['الحمل على العمود الفقري','السرعة','التوازن'],0,'العزم يزيد.'],
 ['استخدام العربة أفضل من؟',['الرفع اليدوي','المشي','الجلوس'],0,'ميكانيكي أفضل.'],
 ['القفازات المناسبة تمنع؟',['الانزلاق والجروح','الحرارة دائماً','الضوضاء'],0,'حسب الخطر.'],
 ['لو الحمل غير واضح الوزن؟',['تخمين','قياس أو سؤال','رفعه بسرعة'],1,'اعرف الوزن أولاً.']],
'ترتيب ونظافة الموقع':[
 ['الممرات لازم تكون؟',['خالية ومحددة','مغلقة','ضيقة'],0,'ممرات آمنة.'],
 ['الكابلات المكشوفة؟',['ترفع أو تغطى','تُترك','تُلف حول الأعمدة'],0,'تمنع التعثر.'],
 ['تسريب زيت يتنضف بـ؟',['مادة ماصة والتخلص الصحيح','الماء فقط','تركه'],0,'تنظيف فوري.'],
 ['المخلفات تُوضع؟',['في مكان مخصص','في الممر','عند المخارج'],0,'إدارة مخلفات.'],
 ['الإضاءة الكافية تمنع؟',['التعثر والأخطاء','الحرارة','الصوت'],0,'الرؤية الواضحة.'],
 ['معدات الوقاية من الانزلاق؟',['أحذية مانعة للانزلاق','صندل','حذاء رياضي'],0,'حسب الأرض.'],
 ['ترتيب الموقع مسؤولية؟',['كل العاملين','عامل النظافة فقط','المدير فقط'],0,'مسؤولية جماعية.'],
 ['قبل نهاية الوردية؟',['تنظيف وترتيب','ترك الأدوات','إغلاق الأنوار فقط'],0,'5S.'],
 ['المواد الكيميائية تُخزن؟',['حسب التوافق','مع الطعام','في الممر'],0,'فصل غير المتوافق.'],
 ['الممر المسدود يعني؟',['خطر تعثر وإعاقة إخلاء','مساحة إضافية','توفير وقت'],0,'مخالفة.']],
'الأعمال الساخنة':[
 ['قبل اللحام لازم؟',['تصريح عمل ساخن','إبلاغ فقط','لا شيء'],0,'PTW.'],
 ['مسافة إزالة المواد القابلة للاشتعال؟',['٣ متر','١١ متر','٣٠ متر'],1,'~٣٥ قدم.'],
 ['مراقب الحريق يستمر؟',['أثناء العمل فقط','٦٠ دقيقة بعد الانتهاء','ساعة قبل'],1,'فحص ما بعد العمل.'],
 ['ممنوع اللحام على خزان؟',['مغسول ومختبر','غير مغسول أو غير مختبر','فارغ'],1,'خطر انفجار.'],
 ['طفاية مناسبة للحام؟',['ماء','بودرة/CO₂','رمل فقط'],1,'حسب نوع الحريق.'],
 ['الأسطوانات تُخزن؟',['أفقية','رأسية ومثبتة','في الشمس'],1,'مثبتة وبعيدة عن الحرارة.'],
 ['الشرر يتطاير لـ؟',['مكان محدد','أماكن مخفية عبر الفتحات','لا يتطاير'],1,'افحص الفتحات.'],
 ['تصريح العمل الساخن ينتهي؟',['بنهاية الوقت المحدد','بنهاية الوردية','لا ينتهي'],0,'صلاحية محددة.'],
 ['قبل البدء لازم فحص؟',['المعدة والخراطيم','الطقس فقط','الملابس'],0,'تسريب وشرر.'],
 ['العمل في مكان مغلق مع لحام يحتاج؟',['تهوية وقياس','لحام فقط','لا شيء'],0,'خطر تراكم.']],
'الأماكن المغلقة':[
 ['قبل الدخول لازم؟',['تصريح وقياس غازات','تهوية فقط','كاميرا'],0,'تصريح + قياس.'],
 ['نسبة الأكسجين الآمنة؟',['١٩.٥–٢٣.٥٪','١٥–١٨٪','٢٥–٣٠٪'],0,'النطاق القياسي.'],
 ['المراقب على الفتحة؟',['يدخل مع العامل','يبقى بره واتصال مستمر','يمشي'],1,'attendant.'],
 ['التهوية لازم تكون؟',['مستمرة','مرة واحدة','قبل الدخول فقط'],0,'استمرار التهوية.'],
 ['ممنوع الدخول بدون؟',['خطة إنقاذ','خوذة فقط','حبل فقط'],0,'إنقاذ.'],
 ['أول علامة نقص أكسجين؟',['دوخة وصداع','ألم في القدم','عطش'],0,'أعراض مبكرة.'],
 ['الإنقاذ بدون تدريب؟',['ممنوع','مسموح','بسرعة'],0,'المنقذ غير المدرب يموت.'],
 ['LEL معناها؟',['الحد الأدنى للانفجار','الحد الأعلى','نسبة الأكسجين'],0,'Lower Explosive Limit.'],
 ['CO خطر لأنه؟',['بلا لون أو رائحة','أزرق','ثقيل'],0,'قاتل صامت.'],
 ['بعد انتهاء العمل؟',['إغلاق التصريح وإحصاء الأشخاص','إغلاق الباب','لا شيء'],0,'close-out.']],
'الحفر والخنادق':[
 ['قبل الحفر لازم؟',['فحص الخدمات المدفونة','حفر فوراً','إبلاغ فقط'],0,'كابلات ومواسير.'],
 ['دعامات الحفر حسب؟',['نوع التربة والعمق','لون التربة','الطقس'],0,'تصنيف التربة.'],
 ['سلّم الخروج كل؟',['٧.٥ متر','٢٠ متر','٥٠ متر'],0,'قاعدة ٢٥ قدم.'],
 ['المعدات الثقيلة قريب من الحافة؟',['ممنوعة أو بمسافة آمنة','مسموحة','فوق الحفرة'],0,'حمل زائد.'],
 ['الحفرة العميقة تحتاج؟',['قياس غازات','ماء','ظل'],0,'غازات أخف/أثقل.'],
 ['مراقب فوق الحفرة؟',['مطلوب','غير مطلوب','اختياري'],0,'شخص خارج الحفر.'],
 ['المخلفات على الحافة؟',['ممنوعة','مسموحة','بعد الوردية'],0,'سقوط مواد.'],
 ['الحفر ليلاً يحتاج؟',['إضاءة تحذيرية','لا شيء','صوت'],0,'حواجز وإضاءة.'],
 ['انهيار الجوانب سببه؟',['إزالة الدعامات أو حمل زائد','الظل','الرطوبة فقط'],0,'ضغط التربة.'],
 ['قبل دخول حفرة بعد المطر؟',['فحص الاستقرار','دخول مباشر','تجاهل'],0,'خطر انهيار.']],
'الرفع والمناولة':[
 ['SWL معناها؟',['الحمل الآمن المسموح','الوزن الأقصى','سرعة الرفع'],0,'Safe Working Load.'],
 ['ممنوع الوقوف؟',['تحت الحمل','بجانب الرافعة','أمامها'],0,'خطر سقوط الحمل.'],
 ['زاوية الحبل تؤثر على؟',['قدرة التحمل','اللون','الصوت'],0,'كلما زادت الزاوية قلّت القدرة.'],
 ['فحص الأحزمة؟',['قبل كل استخدام','سنوياً','عند الشراء'],0,'قطع/تآكل/وسم.'],
 ['إشارات الرفع؟',['موحدة وشخص واحد','أي شخص','بالصوت فقط'],0,'إشارة واحدة.'],
 ['الأرض تحت الأوتاد؟',['مستوية وصلبة','رملية','مائلة'],0,'استقرار.'],
 ['الرياح تؤثر على؟',['الأحمال الطويلة والرافعات','اللون','الوقت'],0,'حد الرياح.'],
 ['الحمل غير المتوازن؟',['يُعاد ترتيبه','يُرفع','يُترك'],0,'توازن.'],
 ['الرافعة تحتاج؟',['فحص دوري وشهادة','لا شيء','غسيل'],0,'معاينة.'],
 ['قبل الرفع لازم؟',['خطة رفع وتواصل','سرعة','صمت'],0,'plan.']],
'المواد الكيميائية':[
 ['SDS معناها؟',['ورقة بيانات السلامة','شهادة','تصريح'],0,'16 قسم.'],
 ['قبل استخدام مادة؟',['اقرأ SDS والملصق','اشمها','جربها'],0,'المعرفة أولاً.'],
 ['تخزين المواد؟',['حسب التوافق','أبجدي','حسب اللون'],0,'فصل غير المتوافق.'],
 ['تسريب كيميائي؟',['احتواء وتبليغ','ماء','تجاهل'],0,'لا تلمس.'],
 ['معدات الوقاية حسب؟',['SDS','الراحة','الطقس'],0,'SDS يحدد.'],
 ['دش الطوارئ لازم؟',['قريب وشغال','بعيد','مغلق'],0,'وصول سريع.'],
 ['خلط مواد تنظيف؟',['ممنوع','مسموح','بكميات صغيرة'],0,'غازات سامة.'],
 ['التخلص من المخلفات؟',['طريقة معتمدة','المجرى','الزبالة العادية'],0,'بيئياً.'],
 ['الملصق التالف؟',['يعاد وسمه','يُستخدم','يُخفى'],0,'تعريف المادة.'],
 ['الحمل الحراري؟',['بعيد عن الحرارة','في الشمس','جنب اللهب'],0,'تخزين آمن.']],
'الحريق والإخلاء':[
 ['مثلث الحريق؟',['وقود/أكسجين/حرارة','ماء/رمل/هواء','دخان/لهب/ضوء'],0,'ثلاثة عناصر.'],
 ['طفاية الماء ممنوعة على؟',['كهرباء وزيوت','خشب','ورق'],0,'صعقة/انتشار.'],
 ['PASS تعني؟',['اسحب/صوّب/اضغط/امسح','ادفع/اجري','اقفل/افتح'],0,'طريقة الاستخدام.'],
 ['مخارج الإخلاء؟',['مفتوحة وواضحة','مقفولة','مخزنة'],0,'ممنوع الإغلاق.'],
 ['نقطة التجمع؟',['مكان آمن معروف','داخل المبنى','عند البوابة'],0,'إحصاء.'],
 ['تجربة الإخلاء؟',['دورية وموثقة','مرة واحدة','لا تلزم'],0,'تدريب.'],
 ['الدخان يقتل بـ؟',['الاختناق والحروق','الصوت','الضوء'],0,'أغلب الوفيات دخان.'],
 ['الحريق الصغير؟',['طفاية مناسبة','ماء دائماً','انتظر'],0,'حسب النوع.'],
 ['ممنوع إشعال نار؟',['بدون تصريح','في الشتاء','في الصباح'],0,'تصريح.'],
 ['بعد الإخلاء؟',['إحصاء وتبليغ','عودة فورية','تصوير'],0,'السلامة أولاً.']],
'المعدات المتحركة':[
 ['السرعة داخل الموقع؟',['محددة ومنخفضة','حسب السائق','عالية'],0,'حد معلن.'],
 ['الرجوع بالمعدة؟',['بمراقب وإشارة','بسرعة','بدون صوت'],0,'نقطة عمياء.'],
 ['مسارات المشاة والمعدات؟',['منفصلة','مشتركة','غير محددة'],0,'فصل.'],
 ['قبل الاقتراب من معدة؟',['تأكد أن السائق شايفك','اقفز أمامها','اركض'],0,'تواصل بصري.'],
 ['الهاتف أثناء القيادة؟',['ممنوع','مسموح','في الطوارئ فقط'],0,'تشتيت.'],
 ['المعدة المهتزة أو المعطلة؟',['توقف وتُبلّغ','تكمل','تسرع'],0,'فحص.'],
 ['حزام الأمان في المعدة؟',['مطلوب','اختياري','ممنوع'],0,'انقلاب.'],
 ['الأحمال على المعدة؟',['حسب القدرة','حسب الراحة','بلا حد'],0,'لا تتجاوز.'],
 ['الإنذار الخلفي؟',['لازم يشتغل','اختياري','ممنوع'],0,'تنبيه.'],
 ['الوقود والتزود؟',['إجراءات سلامة','بدون إطفاء','بلا قيود'],0,'خطر حريق.']]
};
const EXAM_SECTORS={'مهمات الوقاية الشخصية':['مواقع','مصانع','فنادق'],'العمل على المرتفعات':['مواقع','مصانع'],'سلامة الكهرباء':['مواقع','مصانع','فنادق'],'المناولة اليدوية':['مواقع','مصانع','فنادق'],'ترتيب ونظافة الموقع':['مواقع','مصانع','فنادق'],'الأعمال الساخنة':['مواقع','مصانع'],'الأماكن المغلقة':['مواقع','مصانع'],'الحفر والخنادق':['مواقع'],'الرفع والمناولة':['مواقع','مصانع'],'المواد الكيميائية':['مصانع','فنادق','مواقع'],'الحريق والإخلاء':['مواقع','مصانع','فنادق'],'المعدات المتحركة':['مواقع','مصانع']};
function examTopicsForSector(){ const sec=getSector(); return Object.keys(EXAM_BANK).filter(t=>(EXAM_SECTORS[t]||['مواقع','مصانع','فنادق']).includes(sec)); }
const EXAM_TOPICS=Object.keys(EXAM_BANK);
if(window.EXTRA_EXAMS){ Object.keys(window.EXTRA_EXAMS).forEach(k=>{ EXAM_BANK[k]=window.EXTRA_EXAMS[k]; if(window.EXTRA_EXAM_SECTORS&&window.EXTRA_EXAM_SECTORS[k]) EXAM_SECTORS[k]=window.EXTRA_EXAM_SECTORS[k]; }); }
window.EXAM_BANK=EXAM_BANK;
let examState=null, examTimer=null;


function examShuffle(a){ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function renderExams(){
  const recs=store.get('safety_exams',[]);
  const pass=recs.filter(r=>r.pass).length;
  $('#examStats').innerHTML=`<div class="kpi"><b>${recs.length}</b><span>امتحان</span></div><div class="kpi"><b>${recs.length?Math.round(pass*100/recs.length):0}%</b><span>نسبة النجاح</span></div><div class="kpi"><b>${EXAM_TOPICS.length}</b><span>موضوع</span></div>`;
  $('#examTopics').innerHTML=examTopicsForSector().map(t=>`<button class="permit-card" data-exam-topic="${esc(t)}"><span class="pc-ico">${svg('check',30)}</span><span><h3>${esc(t)}</h3><p>١٠ أسئلة من ${EXAM_BANK[t].length} — نجاح من ٧٠٪</p><span class="pc-meta">١٠ أسئلة • ١٥ دقيقة • نجاح ٧٠٪</span></span></button>`).join('');
  $('#examHistory').innerHTML=recs.length?`<div class="section-title">نتائج سابقة</div><div class="table-wrap"><table><thead><tr><th>الاسم</th><th>الموضوع</th><th>الدرجة</th><th></th></tr></thead><tbody>${[...recs].sort((a,b)=>String(b.at).localeCompare(String(a.at))).map(r=>`<tr><td>${esc(r.name)}<br><small class="muted">${esc(fmtDate(r.date))}</small></td><td>${esc(r.topic)}</td><td><span class="trn-badge ${r.pass?'ok':'exp'}">${r.score}% ${r.pass?'ناجح':'راسب'}</span></td><td><button class="btn btn-light" data-exam-cert="${r.id}">شهادة</button></td></tr>`).join('')}</tbody></table></div>`:'';
}
function startExam(topic){
  let all;
  if(topic==='مختلط'){ all=[]; Object.keys(EXAM_BANK).forEach(k=>EXAM_BANK[k].forEach(q=>all.push(q))); }
  else all=EXAM_BANK[topic];
  if(!all||!all.length) return;
  examState={topic, qs:examShuffle(all).slice(0,10), answers:[], ends:Date.now()+15*60*1000, done:false};
  $('#examListWrap').hidden=true; $('#examFormArea').hidden=false;
  $('#examFormArea').innerHTML=`<div class="permit-form-head"><div><h2>${esc(topic)}</h2><div class="muted small">١٠ أسئلة • المؤقت ١٥ دقيقة • النجاح ٧٠٪</div></div><button class="btn btn-light" id="examBack">رجوع</button></div>
    <div class="exam-timer" id="examTimer">15:00</div>
    <div class="field"><span>اسم المتقدم</span><input id="examName" placeholder="الاسم كما في الشهادة"></div>
    <div class="permit-paper" id="examPaper">${examState.qs.map((q,qi)=>`<div class="exam-q"><b>${qi+1}. ${esc(q[0])}</b>${q[1].map((o,oi)=>`<label class="exam-opt"><input type="radio" name="q${qi}" value="${oi}" data-eq="${qi}"> ${esc(o)}</label>`).join('')}</div>`).join('')}</div>
    <div class="permit-actions"><button class="btn btn-primary" id="examSubmit">تسليم</button></div>
    <div id="examResult"></div>`;
  $('#examBack').onclick=()=>{ clearInterval(examTimer); examState=null; $('#examFormArea').hidden=true; $('#examListWrap').hidden=false; renderExams(); };
  $$('#examFormArea [data-eq]').forEach(el=>el.addEventListener('change',()=>{ examState.answers[Number(el.dataset.eq)]=Number(el.value); }));
  clearInterval(examTimer);
  examTimer=setInterval(()=>{
    if(!examState||examState.done){ clearInterval(examTimer); return; }
    const left=Math.max(0,Math.floor((examState.ends-Date.now())/1000));
    const m=String(Math.floor(left/60)).padStart(2,'0'), sec=String(left%60).padStart(2,'0');
    const el=$('#examTimer'); if(el) el.textContent=m+':'+sec;
    if(left<=0){ submitExam(); }
  },1000);
}
function submitExam(){
  if(!examState||examState.done) return;
  const name=($('#examName').value||'').trim();
  if(!name){ toast('اكتب اسم المتقدم'); return; }
  examState.done=true; clearInterval(examTimer);
  let correct=0; const wrong=[];
  examState.qs.forEach((q,i)=>{ const a=examState.answers[i]; if(a===q[2]) correct++; else wrong.push({q, a}); });
  const score=Math.round(correct*100/examState.qs.length), pass=score>=70;
  const rec={id:uid(),name,topic:examState.topic,date:fmtDate(todayISO()),score,pass,at:new Date().toISOString()};
  const recs=store.get('safety_exams',[]); recs.push(rec); store.set('safety_exams',recs);
  if(pass){
    const trn=store.get('safety_training',[]);
    trn.push({id:uid(),employee:name,job:'',course:'امتحان: '+examState.topic,provider:'اختبار داخلي',date:rec.date,expiry:'',cert:'',result:'ناجح'});
    store.set('safety_training',trn);
  }
  $('#examResult').innerHTML=`<div class="exam-result ${pass?'ok':'fail'}"><b>${score}% — ${pass?'ناجح':'راسب'}</b><div>${correct} صح من ${examState.qs.length}${pass?' • اتسجل في سجل التدريب':''}</div></div>`+
   (wrong.length?`<div class="section-title">الإجابات الغلط</div>${wrong.map(w=>`<div class="exam-wrong"><b>${esc(w.q[0])}</b><div>الصح: ${esc(w.q[1][w.q[2]])}</div><small>${esc(w.q[3])}</small></div>`).join('')}`:'')+
   `<div class="permit-actions"><button class="btn btn-primary" id="examCertBtn">طباعة شهادة</button><button class="btn btn-light" id="examAgainBtn">إعادة</button></div>`;
  $('#examCertBtn').onclick=()=>printExamCert(rec);
  $('#examAgainBtn').onclick=()=>startExam(rec.topic);
  $('#examSubmit').disabled=true;
}
function printExamCert(rec){
  const st=store.get('safety_settings',{});
  const w=window.open('','_blank');
  if(!w){ toast('المتصفح منع النافذة'); return; }
  w.document.write(`<html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>شهادة — ${esc(rec.name)}</title><style>body{font-family:Tahoma,Arial;padding:40px;text-align:center;border:8px solid #0d5c63;margin:20px}h1{color:#0d5c63}table{margin:20px auto;border-collapse:collapse}td{padding:6px 14px;border-bottom:1px solid #ccc}</style></head><body><h1>شهادة اجتياز امتحان سلامة</h1><p>${esc(st.facility||'')}</p><h2>${esc(rec.name)}</h2><p>اجتاز امتحان <b>${esc(rec.topic)}</b> بدرجة <b>${rec.score}%</b></p><table><tr><td>التاريخ</td><td>${esc(rec.date)}</td></tr><tr><td>المشروع</td><td>${esc(st.facility||'—')}</td></tr></table><p style="margin-top:40px">مسؤول السلامة: ____________________</p></body></html>`);
  w.document.close(); w.print();
}
document.addEventListener('click', e=>{
  const t=e.target;
  const tp=t.closest('[data-exam-topic]'); if(tp){ startExam(tp.dataset.examTopic); return; }
  if(t.closest('#examMixedBtn')){ startExam('مختلط'); return; }
  if(t.closest('#examSubmit')){ submitExam(); return; }
  const c=t.closest('[data-exam-cert]'); if(c){ const r=store.get('safety_exams',[]).find(x=>x.id===c.dataset.examCert); if(r) printExamCert(r); return; }
});


/* ---------- سجل الأصول والمعدات ---------- */
function assetStatus(a){
  if(!a.nextDue) return {k:'none',l:'بدون جدول'};
  const dk=dateKey(a.nextDue), today=dateKey(fmtDate(todayISO()));
  if(dk && dk<today) return {k:'exp',l:'متأخر'};
  if(dk && dk<=dateKey(fmtDate(new Date(Date.now()+30*86400000).toISOString().slice(0,10)))) return {k:'soon',l:'قريب'};
  return {k:'ok',l:'سليم'};
}
function addDays(dateStr,days){
  const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(dateStr||'').trim());
  const d=m?new Date(Number(m[3]),Number(m[2])-1,Number(m[1])):new Date(dateStr);
  if(isNaN(d)) return '';
  d.setDate(d.getDate()+Number(days||0));
  const p=n=>String(n).padStart(2,'0');
  return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear();
}
function renderAssets(){
  const list=store.get('safety_assets',[]);
  const st=list.map(a=>({a,s:assetStatus(a)}));
  const exp=st.filter(x=>x.s.k==='exp').length, soon=st.filter(x=>x.s.k==='soon').length;
  $('#assetStats').innerHTML=`<div class="kpi"><b>${list.length}</b><span>أصل/معدة</span></div><div class="kpi"><b>${exp}</b><span>فحص متأخر</span></div><div class="kpi"><b>${soon}</b><span>خلال ٣٠ يوم</span></div>`;
  $('#assetEmpty').hidden=list.length>0;
  if(!list.length){ $('#assetTableWrap').innerHTML=''; return; }
  const sorted=[...st].sort((a,b)=>String(dateKey(a.a.nextDue)||'99999999').localeCompare(String(dateKey(b.a.nextDue)||'99999999')));
  $('#assetTableWrap').innerHTML=`<table><thead><tr><th>الأصل</th><th>الفحص القادم</th><th></th></tr></thead><tbody>${sorted.map(({a,s})=>`<tr><td>${esc(a.name)}<br><small class="muted">${esc(a.type||'—')}${a.code?' • '+esc(a.code):''}${a.loc?' • '+esc(a.loc):''}</small></td><td>${esc(a.nextDue||'—')}<br><span class="trn-badge ${s.k}">${esc(s.l)}</span><br><small class="muted">${a.interval?'كل '+esc(a.interval)+' يوم':''}</small></td><td><button class="del-btn" data-delasset="${a.id}">حذف</button></td></tr>`).join('')}</tbody></table>`;
}
function assetForm(){
  $('#modalTitle').textContent='إضافة أصل / معدة';
  $('#modalBody').innerHTML=`<div class="field"><span>اسم الأصل</span><input id="asName" placeholder="مثال: رافعة برجية ٥٠ طن"></div>
    <div class="field-row"><label class="field"><span>النوع</span><input id="asType" placeholder="معدة ثقيلة / سقالة / طفاية"></label><label class="field"><span>الكود</span><input id="asCode"></label></div>
    <div class="field-row"><label class="field"><span>الموقع</span><input id="asLoc"></label><label class="field"><span>المسؤول</span><input id="asOwner"></label></div>
    <div class="field-row"><label class="field"><span>آخر فحص</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="asLast" value="${fmtDate(todayISO())}"></label><label class="field"><span>كل كام يوم</span><input type="number" id="asInterval" min="1" value="30"></label></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveAsset">حفظ</button><button class="btn btn-light" id="cancelAsset">إلغاء</button></div>`;
  openModal();
  $('#saveAsset').onclick=()=>{
    const name=$('#asName').value.trim(); if(!name){ toast('اكتب اسم الأصل'); return; }
    const last=$('#asLast').value, interval=Number($('#asInterval').value)||30;
    const list=store.get('safety_assets',[]);
    list.push({id:uid(),name,type:$('#asType').value.trim(),code:$('#asCode').value.trim(),loc:$('#asLoc').value.trim(),owner:$('#asOwner').value.trim(),last,interval,nextDue:addDays(last,interval)});
    store.set('safety_assets',list); closeModal(); renderAssets(); toast('تم حفظ الأصل');
  };
  $('#cancelAsset').onclick=closeModal;
}
function exportAssetsCSV(){
  const list=store.get('safety_assets',[]); if(!list.length){ toast('لا توجد بيانات'); return; }
  const rows=[['الأصل','النوع','الكود','الموقع','المسؤول','آخر فحص','كل (يوم)','الفحص القادم','الحالة']];
  list.forEach(a=>rows.push([a.name,a.type,a.code,a.loc,a.owner,a.last,a.interval,a.nextDue,assetStatus(a).l]));
  downloadCSV('سجل-الأصول.csv',rows); toast('تم تنزيل CSV');
}
function printAssets(){ document.body.classList.add('print-asset'); window.print(); setTimeout(()=>document.body.classList.remove('print-asset'),800); }
document.addEventListener('click', e=>{
  const t=e.target;
  if(t.closest('#addAssetBtn')){ assetForm(); return; }
  if(t.closest('#exportAssetBtn')){ exportAssetsCSV(); return; }
  if(t.closest('#printAssetBtn')){ printAssets(); return; }
  const d=t.closest('[data-delasset]'); if(d){ if(confirm('حذف الأصل؟')){ store.set('safety_assets',store.get('safety_assets',[]).filter(x=>x.id!==d.dataset.delasset)); renderAssets(); } return; }
});


/* ---------- سجل المواد الكيميائية ---------- */
function chemStatus(c){ if(!c.sds) return {k:'exp',l:'SDS ناقص'}; if(c.qty&&Number(c.qty)>Number(c.max||0)&&Number(c.max)>0) return {k:'soon',l:'تجاوز الحد'}; return {k:'ok',l:'مكتمل'}; }
function renderChems(){
  const list=store.get('safety_chems',[]);
  const miss=list.filter(c=>!c.sds).length, haz=list.filter(c=>c.hazard).length;
  $('#chemStats').innerHTML=`<div class="kpi"><b>${list.length}</b><span>مادة</span></div><div class="kpi"><b>${miss}</b><span>SDS ناقص</span></div><div class="kpi"><b>${haz}</b><span>خطرة</span></div>`;
  $('#chemEmpty').hidden=list.length>0;
  if(!list.length){ $('#chemTableWrap').innerHTML=''; return; }
  const sorted=[...list].sort((a,b)=>String(a.name).localeCompare(String(b.name)));
  $('#chemTableWrap').innerHTML=`<table><thead><tr><th>المادة</th><th>SDS</th><th></th></tr></thead><tbody>${sorted.map(c=>{const s=chemStatus(c);return `<tr><td>${esc(c.name)}<br><small class="muted">${c.cas?'CAS '+esc(c.cas)+' • ':''}${esc(c.qty||'')} ${esc(c.unit||'')}${c.loc?' • '+esc(c.loc):''}${c.hazard?' • '+esc(c.hazard):''}</small></td><td><span class="trn-badge ${s.k}">${esc(s.l)}</span></td><td><button class="del-btn" data-delchem="${c.id}">حذف</button></td></tr>`;}).join('')}</tbody></table>`;
}
function chemForm(){
  $('#modalTitle').textContent='إضافة مادة كيميائية';
  $('#modalBody').innerHTML=`<div class="field"><span>اسم المادة</span><input id="chName" placeholder="مثال: أسيتون"></div>
    <div class="field-row"><label class="field"><span>CAS</span><input id="chCas" dir="ltr"></label><label class="field"><span>التصنيف / الخطر</span><input id="chHazard" placeholder="قابل للاشتعال / سام"></label></div>
    <div class="field-row"><label class="field"><span>الكمية</span><input id="chQty" inputmode="decimal"></label><label class="field"><span>الوحدة</span><input id="chUnit" placeholder="لتر / كجم"></label></div>
    <div class="field-row"><label class="field"><span>الموقع / التخزين</span><input id="chLoc"></label><label class="field"><span>الحد الأقصى المسموح</span><input id="chMax" inputmode="decimal"></label></div>
    <label class="field" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="chSds" checked style="width:auto"> <span>SDS متاح في موقع العمل</span></label>
    <div class="form-actions"><button class="btn btn-primary" id="saveChem">حفظ</button><button class="btn btn-light" id="cancelChem">إلغاء</button></div>`;
  openModal();
  $('#saveChem').onclick=()=>{
    const name=$('#chName').value.trim(); if(!name){ toast('اكتب اسم المادة'); return; }
    const list=store.get('safety_chems',[]);
    list.push({id:uid(),name,cas:$('#chCas').value.trim(),hazard:$('#chHazard').value.trim(),qty:$('#chQty').value.trim(),unit:$('#chUnit').value.trim(),loc:$('#chLoc').value.trim(),max:$('#chMax').value.trim(),sds:$('#chSds').checked});
    store.set('safety_chems',list); closeModal(); renderChems(); toast('تم حفظ المادة');
  };
  $('#cancelChem').onclick=closeModal;
}
function exportChemsCSV(){
  const list=store.get('safety_chems',[]); if(!list.length){ toast('لا توجد بيانات'); return; }
  const rows=[['المادة','CAS','الخطر','الكمية','الوحدة','الموقع','الحد الأقصى','SDS','الحالة']];
  list.forEach(c=>rows.push([c.name,c.cas,c.hazard,c.qty,c.unit,c.loc,c.max,c.sds?'متاح':'ناقص',chemStatus(c).l]));
  downloadCSV('سجل-المواد-الكيميائية.csv',rows); toast('تم تنزيل CSV');
}
function printChems(){ document.body.classList.add('print-chem'); window.print(); setTimeout(()=>document.body.classList.remove('print-chem'),800); }
document.addEventListener('click', e=>{
  const t=e.target;
  if(t.closest('#addChemBtn')){ chemForm(); return; }
  if(t.closest('#exportChemBtn')){ exportChemsCSV(); return; }
  if(t.closest('#printChemBtn')){ printChems(); return; }
  const d=t.closest('[data-delchem]'); if(d){ if(confirm('حذف المادة؟')){ store.set('safety_chems',store.get('safety_chems',[]).filter(x=>x.id!==d.dataset.delchem)); renderChems(); } return; }
});


/* ---------- فحص معدات الإطفاء والإسعافات ---------- */
const FIRE_TYPES=['طفاية حريق','إنذار حريق','نقطة إسعافات أولية','دش طوارئ','إضاءة طوارئ','خرطوم حريق'];
function fireStatus(f){
  if(f.result==='خارج الخدمة') return {k:'exp',l:'خارج الخدمة'};
  if(f.result==='يحتاج صيانة') return {k:'soon',l:'يحتاج صيانة'};
  const dk=dateKey(f.nextDue), today=dateKey(fmtDate(todayISO()));
  if(dk && dk<today) return {k:'exp',l:'فحص متأخر'};
  return {k:'ok',l:'سليم'};
}
function renderFire(){
  const list=store.get('safety_fire',[]);
  const st=list.map(f=>({f,s:fireStatus(f)}));
  const exp=st.filter(x=>x.s.k==='exp').length, soon=st.filter(x=>x.s.k==='soon').length;
  $('#fireStats').innerHTML=`<div class="kpi"><b>${list.length}</b><span>نقطة</span></div><div class="kpi"><b>${exp}</b><span>خارج الخدمة/متأخر</span></div><div class="kpi"><b>${soon}</b><span>تحتاج صيانة</span></div>`;
  $('#fireEmpty').hidden=list.length>0;
  if(!list.length){ $('#fireTableWrap').innerHTML=''; return; }
  const sorted=[...st].sort((a,b)=>String(dateKey(a.f.nextDue)||'99999999').localeCompare(String(dateKey(b.f.nextDue)||'99999999')));
  $('#fireTableWrap').innerHTML=`<table><thead><tr><th>النقطة</th><th>الفحص القادم</th><th></th></tr></thead><tbody>${sorted.map(({f,s})=>`<tr><td>${esc(f.type)}${f.code?' — '+esc(f.code):''}<br><small class="muted">${esc(f.loc||'—')}${f.last?' • آخر فحص '+esc(fmtDateLong(f.last)):''}${f.interval?' • كل '+esc(f.interval)+' يوم':''}</small></td><td>${esc(f.nextDue?fmtDateLong(f.nextDue):'—')}<br><span class="trn-badge ${s.k}">${esc(s.l)}</span></td><td><button class="del-btn" data-delfire="${f.id}">حذف</button></td></tr>`).join('')}</tbody></table>`;
}
function fireForm(){
  $('#modalTitle').textContent='فحص نقطة إطفاء / إسعاف';
  $('#modalBody').innerHTML=`<div class="field"><span>النوع</span><select id="fiType">${FIRE_TYPES.map(t=>`<option>${t}</option>`).join('')}</select></div>
    <div class="field-row"><label class="field"><span>الكود / الرقم</span><input id="fiCode"></label><label class="field"><span>الموقع</span><input id="fiLoc"></label></div>
    <div class="field-row"><label class="field"><span>تاريخ الفحص</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="fiLast" value="${fmtDate(todayISO())}"></label><label class="field"><span>كل كام يوم</span><input type="number" id="fiInterval" min="1" value="30"></label></div>
    <div class="field"><span>النتيجة</span><select id="fiResult"><option>سليم</option><option>يحتاج صيانة</option><option>خارج الخدمة</option></select></div>
    <div class="field"><span>ملاحظات</span><input id="fiNote" placeholder="الضغط، السيل، التاريخ، المحتوى الناقص"></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveFire">حفظ</button><button class="btn btn-light" id="cancelFire">إلغاء</button></div>`;
  openModal();
  const rec={ 'طفاية حريق':30,'إنذار حريق':30,'نقطة إسعافات أولية':30,'دش طوارئ':90,'إضاءة طوارئ':30,'خرطوم حريق':90 };
  $('#fiType').onchange=()=>{ const v=rec[$('#fiType').value]; if(v) $('#fiInterval').value=v; };
  $('#saveFire').onclick=()=>{
    const last=$('#fiLast').value, interval=Number($('#fiInterval').value)||30;
    const list=store.get('safety_fire',[]);
    list.push({id:uid(),type:$('#fiType').value,code:$('#fiCode').value.trim(),loc:$('#fiLoc').value.trim(),last,interval,result:$('#fiResult').value,note:$('#fiNote').value.trim(),nextDue:addDays(last,interval)});
    store.set('safety_fire',list); closeModal(); renderFire(); toast('تم حفظ الفحص');
  };
  $('#cancelFire').onclick=closeModal;
}
function exportFireCSV(){
  const list=store.get('safety_fire',[]); if(!list.length){ toast('لا توجد بيانات'); return; }
  const rows=[['النوع','الكود','الموقع','آخر فحص','كل (يوم)','الفحص القادم','النتيجة','ملاحظات']];
  list.forEach(f=>rows.push([f.type,f.code,f.loc,f.last,f.interval,f.nextDue,f.result,f.note]));
  downloadCSV('فحص-الإطفاء-والإسعاف.csv',rows); toast('تم تنزيل CSV');
}
function printFire(){ document.body.classList.add('print-fire'); window.print(); setTimeout(()=>document.body.classList.remove('print-fire'),800); }
document.addEventListener('click', e=>{
  const t=e.target;
  if(t.closest('#addFireBtn')){ fireForm(); return; }
  if(t.closest('#exportFireBtn')){ exportFireCSV(); return; }
  if(t.closest('#printFireBtn')){ printFire(); return; }
  const d=t.closest('[data-delfire]'); if(d){ if(confirm('حذف النقطة؟')){ store.set('safety_fire',store.get('safety_fire',[]).filter(x=>x.id!==d.dataset.delfire)); renderFire(); } return; }
});


/* ---------- JSA / تحليل مخاطر المهمة ---------- */
function jsaRisk(s,l){ const v=(Number(s)||1)*(Number(l)||1); return v>=15?{k:'exp',l:'عالي'}:v>=8?{k:'soon',l:'متوسط'}:{k:'ok',l:'منخفض'}; }
function renderJsa(){
  const list=store.get('safety_jsa',[]);
  $('#jsaStats').innerHTML=`<div class="kpi"><b>${list.length}</b><span>تحليل</span></div><div class="kpi"><b>${list.reduce((n,j)=>n+(j.steps||[]).length,0)}</b><span>خطوة</span></div><div class="kpi"><b>${list.reduce((n,j)=>n+(j.steps||[]).filter(x=>jsaRisk(x.s,x.l).k==='exp').length,0)}</b><span>خطر عالي</span></div>`;
  $('#jsaEmpty').hidden=list.length>0;
  $('#jsaTableWrap').innerHTML=list.length?`<div class="table-wrap"><table><thead><tr><th>التحليل</th><th></th></tr></thead><tbody>${[...list].sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(j=>`<tr><td>${esc(j.title)}<br><small class="muted">${esc(fmtDate(j.date))}${j.area?' • '+esc(j.area):''} • ${(j.steps||[]).length} خطوة</small></td><td><div style="display:flex;gap:4px"><button class="btn btn-light" data-open-jsa="${j.id}">فتح</button><button class="del-btn" data-deljsa="${j.id}">حذف</button></div></td></tr>`).join('')}</tbody></table></div>`:'';
}
function jsaRow(st){ st=st||{}; const r=jsaRisk(st.s,st.l); return `<tr class="jsa-row"><td><input data-js="step" value="${esc(st.step||'')}"></td><td><input data-js="hazard" value="${esc(st.hazard||'')}"></td><td><input data-js="control" value="${esc(st.control||'')}"></td><td><input type="number" min="1" max="5" data-js="s" value="${esc(st.s||3)}" style="width:52px"></td><td><input type="number" min="1" max="5" data-js="l" value="${esc(st.l||3)}" style="width:52px"></td><td><span class="trn-badge ${r.k}">${r.l}</span></td></tr>`; }
function jsaForm(){
  $('#modalTitle').textContent='تحليل مخاطر مهمة (JSA)';
  $('#modalBody').innerHTML=`<div class="field"><span>عنوان المهمة</span><input id="jsaTitle" placeholder="مثال: تركيب مواسير على ارتفاع"></div>
    <div class="field-row"><label class="field"><span>التاريخ</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="jsaDate" value="${fmtDate(todayISO())}"></label><label class="field"><span>الموقع</span><input id="jsaArea"></label></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveJsa">حفظ وبدء الخطوات</button><button class="btn btn-light" id="cancelJsa">إلغاء</button></div>`;
  openModal();
  $('#saveJsa').onclick=()=>{
    const title=$('#jsaTitle').value.trim(); if(!title){ toast('اكتب عنوان المهمة'); return; }
    const list=store.get('safety_jsa',[]); const rec={id:uid(),title,date:$('#jsaDate').value,area:$('#jsaArea').value.trim(),steps:[{step:'',hazard:'',control:'',s:3,l:3}]};
    list.push(rec); store.set('safety_jsa',list); closeModal(); openJsa(rec.id);
  };
  $('#cancelJsa').onclick=closeModal;
}
function openJsa(id){
  const list=store.get('safety_jsa',[]); const j=list.find(x=>x.id===id); if(!j) return;
  $('#jsaListWrap').hidden=true; $('#jsaFormArea').hidden=false;
  $('#jsaFormArea').innerHTML=`<div class="permit-form-head"><div><h2>${esc(j.title)}</h2><div class="muted small">${esc(fmtDate(j.date))}${j.area?' • '+esc(j.area):''}</div></div><button class="btn btn-light" id="backFromJsa">رجوع</button></div>
    <div class="permit-paper" id="jsaPaper"><h1>تحليل مخاطر المهمة — ${esc(j.title)}</h1>
      <div class="pp-grid"><label class="pp-field">التاريخ<input data-jf="date" value="${esc(fmtDate(j.date))}" readonly></label><label class="pp-field">الموقع<input data-jf="area" value="${esc(j.area||'')}"></label></div>
      <h2>الخطوات والمخاطر والضوابط</h2>
      <table class="jsa-table"><thead><tr><th>الخطوة</th><th>الخطر</th><th>الضابط</th><th>شدة</th><th>احتمال</th><th>التقييم</th></tr></thead><tbody>${(j.steps||[]).map(jsaRow).join('')}</tbody></table>
      <button class="btn btn-light no-print" id="addJsaRow">+ خطوة</button>
      <div class="pp-note">التقييم = الشدة × الاحتمال (١–٥). ١٥+ عالي، ٨–١٤ متوسط، أقل من ٨ منخفض.</div>
    </div>
    <div class="permit-actions"><button class="btn btn-primary" id="saveJsaBtn">حفظ</button><button class="btn btn-light" id="printJsaBtn">طباعة</button></div>`;
  $('#backFromJsa').onclick=()=>{ $('#jsaFormArea').hidden=true; $('#jsaListWrap').hidden=false; renderJsa(); };
  const refresh=()=>{ $$('#jsaFormArea .jsa-row').forEach(r=>{ const s=r.querySelector('[data-js="s"]').value, l=r.querySelector('[data-js="l"]').value; const b=r.querySelector('.trn-badge'); const rr=jsaRisk(s,l); b.className='trn-badge '+rr.k; b.textContent=rr.l; }); };
  $$('#jsaFormArea [data-js="s"],#jsaFormArea [data-js="l"]').forEach(el=>el.addEventListener('input',refresh));
  $('#addJsaRow').onclick=()=>{ $('#jsaPaper tbody').insertAdjacentHTML('beforeend',jsaRow({})); $$('#jsaFormArea [data-js="s"],#jsaFormArea [data-js="l"]').forEach(el=>el.addEventListener('input',refresh)); };
  $('#saveJsaBtn').onclick=()=>{
    const all=store.get('safety_jsa',[]); const i=all.findIndex(x=>x.id===id); if(i<0) return;
    const steps=[...$$('#jsaFormArea .jsa-row')].map(r=>({step:r.querySelector('[data-js="step"]').value.trim(),hazard:r.querySelector('[data-js="hazard"]').value.trim(),control:r.querySelector('[data-js="control"]').value.trim(),s:Number(r.querySelector('[data-js="s"]').value)||1,l:Number(r.querySelector('[data-js="l"]').value)||1})).filter(x=>x.step||x.hazard);
    all[i]={...all[i],area:$('[data-jf="area"]').value.trim(),steps}; store.set('safety_jsa',all); toast('تم حفظ التحليل');
  };
  $('#printJsaBtn').onclick=()=>{ document.body.classList.add('print-jsa'); window.print(); setTimeout(()=>document.body.classList.remove('print-jsa'),800); };
}
document.addEventListener('click', e=>{
  const t=e.target;
  if(t.closest('#addJsaBtn')){ jsaForm(); return; }
  const o=t.closest('[data-open-jsa]'); if(o){ openJsa(o.dataset.openJsa); return; }
  const d=t.closest('[data-deljsa]'); if(d){ if(confirm('حذف التحليل؟')){ store.set('safety_jsa',store.get('safety_jsa',[]).filter(x=>x.id!==d.dataset.deljsa)); renderJsa(); } return; }
});


/* ---------- الشهادات المهنية ---------- */
const CERTS=[
 {id:'nebosh-igc',name:'NEBOSH IGC',full:'NEBOSH International General Certificate in Occupational Health and Safety',who:'مسؤولو السلامة والمشرفون اللي عايزين مؤهل دولي معترف به.',format:'تقييم رقمي قائم على سيناريو (GIC1) — ٢٤ ساعة للوصول والتسليم من ١١ صباحاً بتوقيت UK.',pass:'غير متحقق من صفحة NEBOSH',duration:'حسب مركز التدريب',link:'https://www.nebosh.org.uk/qualifications/nebosh-international-general-certificate-in-occupational-health-and-safety/',verified:'مُتحقق: وحدات GIC1/GIC2، ٢٤ ساعة، متاح بالعربية، SCQF Level 6 (١١ نقطة).',qs:[
  ['إيه أول خطوة في هرمية التحكم؟',['الإزالة','مهمات الوقاية','التدريب'],0,'الإزالة هي الأعلى.'],
  ['تقييم المخاطر بيعتمد على؟',['الاحتمال × الشدة','اللون','عدد العمال'],0,'حاصل الضرب.'],
  ['مين مسؤول عن السلامة في القانون البريطاني؟',['صاحب العمل والعاملين','العامل فقط','المفتش'],0,'مسؤولية مشتركة.'],
  ['التحقيق في الحادث يهدف لـ؟',['معرفة الأسباب الجذرية','تحديد شخص يتحمل اللوم','تقرير للشرطة'],0,'Root cause.'],
  ['مؤشر رائد (leading) مثال؟',['عدد الملاحظات الميدانية','عدد الإصابات','أيام الغياب'],0,'استباقي.'],
  ['ISO 45001 بتركز على؟',['نظام إدارة السلامة','قائمة معدات','شهادات فردية'],0,'نظام إدارة.']
 ]},
 {id:'nebosh-gen',name:'NEBOSH General Certificate',full:'NEBOSH General Certificate in Occupational Health and Safety (UK)',who:'للمشتغلين في المملكة المتحدة أو الشركات اللي بتطلب المؤهل البريطاني.',format:'وحدتان (GC1/GC2) — تفاصيل التقييم الحالية غير متحققة من الموقع.',pass:'غير متحقق',duration:'غير متحقق',link:'https://www.nebosh.org.uk/qualifications/',verified:'غير متحقق — راجع صفحة NEBOSH قبل الاعتماد عليه.',qs:[
  ['الفرق بين الخطر والمخاطرة؟',['الخطر مصدر الضرر والمخاطرة احتمال حدوثه','نفس المعنى','المخاطرة مصدر الضرر'],0,'Hazard vs risk.'],
  ['أفضل ترتيب للتحكم؟',['إزالة، هندسي، إداري، PPE','PPE أولاً','إداري فقط'],0,'Hierarchy.'],
  ['تقييم المخاطر لازم يكون؟',['مكتوب ومسجل','شفهي','اختياري'],0,'Record.'],
  ['RIDDOR بتبلغ عن؟',['إصابات وأمراض معينة','كل حادث بسيط','الحريق فقط'],0,'Reporting.'],
  ['المراجعة الدورية للنظام؟',['لازمة','مرة واحدة','اختيارية'],0,'PDCA.'],
  ['المقصود بـ reasonably practicable؟',['ممكن عملياً ومتناسب مع الخطر','أرخص حل','أسرع حل'],0,'ALARP.']
 ]},
 {id:'iosh-ms',name:'IOSH Managing Safely',full:'IOSH Managing Safely',who:'المديرون والمشرفون (مش متخصصين سلامة) — ٣ أيام.',format:'٣٠ سؤال اختياري في ٤٥ دقيقة + مشروع تقييم مخاطر خلال أسبوعين.',pass:'٣٦/٦٠ في الاختبار و٢٣/٣٨ في المشروع (بحسب مزودي التدريب المعتمدين — غير متحقق من IOSH مباشرة).',duration:'٣ أيام تدريب',link:'https://iosh.com/health-and-safety-professionals/training-and-skills/managing-safely/',verified:'الأرقام من مزودي تدريب معتمدين (Astutis/TSW) — مش من صفحة IOSH نفسها.',qs:[
  ['مين اللي بيعمل تقييم المخاطر؟',['شخص مدرب ومختص','أي عامل','المورد'],0,'كفاءة.'],
  ['أول حاجة في تقييم المخاطر؟',['تحديد الخطر','شراء PPE','كتابة التقرير'],0,'Identify.'],
  ['مشروع IOSH بيغطي كم خطر؟',['٤ مخاطر','١٠','١'],0,'أربعة.'],
  ['التحكم الأفضل؟',['إزالة الخطر','لافتة','تدريب'],0,'Eliminate.'],
  ['مؤشر متأخر (lagging)؟',['عدد الإصابات','عدد التدريبات','عدد الملاحظات'],0,'بعد الحدث.'],
  ['متى يتجدد شهادة IOSH MS؟',['لا تنتهي صلاحيتها','كل سنة','كل ٣ سنين'],0,'لا انتهاء.']
 ]},
 {id:'osha-30',name:'OSHA 30-Hour',full:'OSHA Outreach Training Program — 30-Hour',who:'العاملون والمشرفون في مواقع البناء أو الصناعة الأمريكية.',format:'٣٠ ساعة تدريب (١٠ ساعات إلزامية + اختيارية حسب القطاع)، بطاقة إتمام من مدرب معتمد.',pass:'لا يوجد نجاح/رسوب — حضور وإتمام',duration:'٣٠ ساعة',link:'https://www.osha.gov/training/outreach',verified:'مُتحقق: OSHA بتقول إن البطاقة تصدر من المدرب المعتمد ومفيش سجلات عند OSHA.',qs:[
  ['OSHA 30 ساعة بتغطي؟',['مخاطر عامة + مواضيع قطاعية','الحريق فقط','الإسعاف فقط'],0,'أساسيات.'],
  ['مين بيصدر البطاقة؟',['مدرب معتمد','OSHA مباشرة','صاحب العمل'],0,'Trainer.'],
  ['صلاحية البطاقة؟',['لا تنتهي لكن التدريب المحدث مستحسن','سنة واحدة','٥ سنوات إلزامي'],0,'No expiry.'],
  ['OSHA 10 ساعات مناسبة لـ؟',['مدخلين/عاملين','المديرين فقط','المفتشين'],0,'Entry.'],
  ['أهم مبدأ في سقالات OSHA؟',['حماية من السقوط','اللون','السرعة'],0,'Fall protection.'],
  ['المواقع لازم يكون فيها؟',['شخص مسؤول عن السلامة','مفتش دائم','طبيب'],0,'Competent person.']
 ]},
 {id:'iso-45001',name:'ISO 45001',full:'ISO 45001:2018 — Occupational health and safety management systems (ومعها Lead Auditor)',who:'مسؤولو أنظمة الإدارة والمراجعون الداخليون والخارجيون.',format:'المعيار نفسه نظام إدارة؛ كورس Lead Auditor عادة ٥ أيام + امتحان من جهة معتمدة (مثل CQI/IRCA) — التفاصيل حسب المزود.',pass:'حسب جهة الاعتماد',duration:'٥ أيام للـLead Auditor (حسب المزود)',link:'https://www.iso.org/standard/63787.html',verified:'مُتحقق: الإصدار الحالي 2018. تفاصيل كورس الـLead Auditor غير متحققة.',qs:[
  ['ISO 45001 إصدار؟',['2018','2015','2021'],0,'2018.'],
  ['النظام بيعتمد على دورة؟',['Plan-Do-Check-Act','خطي','عشوائي'],0,'PDCA.'],
  ['أهم عنصر؟',['مشاركة العاملين والتشاور','شراء معدات','شهادة فردية'],0,'Participation.'],
  ['المراجعة الداخلية بيعملها؟',['مراجع مؤهل مستقل عن النشاط','العامل نفسه','المورد'],0,'Independence.'],
  ['عدم المطابقة بتتعامل إزاي؟',['إجراء تصحيحي وتحليل سبب','تجاهل','حذف السجل'],0,'CAPA.'],
  ['الهدف من النظام؟',['منع الإصابات والأمراض','زيادة الإنتاج فقط','تجميل الملف'],0,'Prevent harm.']
 ]}
];


const CERT_SCENARIOS={
'nebosh-igc':{title:'ورقة تدريب — نمط 2026 (من إنتاجنا)',context:'موقع إنشاءات: حفر بعمق ٤ م بجوار طريق، وسقالة واجهة ارتفاع ١٢ م، ومقاول كهرباء يعمل على لوحة مؤقتة. زارك مفتش وسأل عن تقييم المخاطر وتصاريح العمل.',tasks:[
 ['اكتب تقييم مخاطر مختصر للحفر (خطرين + ضوابط).','الخطر: انهيار جوانب الحفر → دعامات/ميل آمن، منع الأحمال قرب الحافة، فحص يومي. الخطر: سقوط شخص → حواجز وسلالم خروج كل ٧.٥ م.'],
 ['إيه التصاريح المطلوبة قبل بدء العمل؟','تصريح حفر، تصريح عمل على مرتفعات للسقالة، تصريح عمل كهربائي/LOTO للوحة، وتصريح دخول لو حفر عميق.'],
 ['إزاي تقيس إن النظام شغال؟','مؤشرات استباقية (ملاحظات، تدقيقات، إغلاق إجراءات) + متأخرة (TRIR/LTIFR)، ومراجعة أسبوعية.']]},
'nebosh-gen':{title:'ورقة تدريب — نمط 2025 (من إنتاجنا)',context:'مصنع أغذية: خط تعبئة، رافعة شوكية تتحرك بين خطوط الإنتاج، ومخزن مواد كيميائية تنظيف.',tasks:[
 ['حدد المخاطر الرئيسية في حركة الرافعة.','اصطدام بالمشاة، تحميل غير متزن، رؤية محجوبة عند الرجوع → مسارات منفصلة، إشارة صوتية، مراقب، سرعة محددة.'],
 ['إزاي تتحكم في المواد الكيميائية؟','SDS، فصل غير المتوافق، كميات محدودة، PPE، عين غسول، تدريب، سجل.'],
 ['مؤشر أداء مناسب لخط التعبئة؟','معدل الحوادث لكل ١٠٠ عامل أو عدد الملاحظات المغلقة في الوقت المحدد.']]},
'iosh-ms':{title:'ورقة تدريب — نمط 2026 (من إنتاجنا)',context:'فندق ٥ نجوم: مطبخ رئيسي، مسبح، وورشة صيانة. مطلوب منك تقييم مخاطر كمشرف.',tasks:[
 ['اختر ٤ مخاطر في المطبخ وقيّمها.','انزلاق أرضية مبللة، حروق من الزيوت، اختناق من غاز، جروح من سكاكين — مع درجة احتمال×شدة لكل واحد.'],
 ['إيه الضوابط اللي تقترحها؟','أرضيات غير زلقة ومصارف، تدريب على الزيوت، شفاط وفحص غاز، حواجز سكاكين وتخزين آمن.'],
 ['مين صاحب كل إجراء وامتى؟','مدير المطبخ/Purchasing بمواعيد أسبوعية، ومراجعة بعد شهر.']]},
'osha-30':{title:'ورقة تدريب — نمط 2026 (من إنتاجنا)',context:'موقع بناء أمريكي: سقالة، حفر، ورافعة. OSHA بتفتش الموقع.',tasks:[
 ['إيه متطلبات حماية السقوط على السقالة؟','حواجز علوية ووسطية، لوح قدم، نقاط تثبيت، تدريب، فحص يومي بواسطة شخص مختص.'],
 ['إمتى تحتاج تصريح دخول مكان مغلق؟','أي دخول لخزان/بئر/نفق فيه خطر غازات أو نقص أكسجين — قياس وتهوية ومراقب وخطة إنقاذ.'],
 ['إزاي تسجل الحادث؟','سجل ٣٠٠/٣٠١ حسب الحالة، تحقيق سبب جذري، وإجراء تصحيحي بموعد.']]},
'iso-45001':{title:'ورقة تدريب — نمط 2026 (من إنتاجنا)',context:'شركة مقاولات تريد شهادة ISO 45001. عندها سياسة قديمة وسجلات متفرقة.',tasks:[
 ['إيه أول خطوة في بناء النظام؟','تحليل السياق والأطراف المعنية وتحديد نطاق النظام، ثم سياسة والتزام الإدارة.'],
 ['إزاي تعالج عدم المطابقة المتكررة في PPE؟','تحليل سبب جذري، إجراء تصحيحي، التحقق من الفعالية، وتحديث تقييم المخاطر.'],
 ['إيه اللي المراجع الخارجي هيسأل عليه؟','أدلة التشغيل: تقييمات مخاطر، تدريب، CAPA، مراجعة إدارة، وقياس أداء.']]}
};
const PROVIDERS=[
 {name:'المعهد القومي للسلامة والصحة المهنية (NIOSH Egypt)',offers:'دورات وتأهيل في السلامة والصحة المهنية',accred:'جهة حكومية — غير متحقق من قائمة الدورات الحالية',link:'https://niosh.gov.eg/'},
 {name:'SLS Training Academy',offers:'NEBOSH General تحضير + دورات سلامة أونلاين',accred:'غير متحقق — راجع شهادة المزود',link:'https://www.sls-academy.com/showCategoryCourses/26/occupational-safety-health-courses'},
 {name:'Bassam Academy',offers:'برنامج OSHA/NEBOSH تحضير + سلامة النفط والغاز',accred:'غير متحقق',link:'https://bassam-academy.com/en/training-courses/occupational-health-safety-program'},
 {name:'Blue Ocean Academy',offers:'دورات HSE في مصر بأسعار بالجنيه',accred:'غير متحقق',link:'https://www.blueoceanacademy.com/hse-and-compliance-courses-egypt/'},
 {name:'SAFECO (سيفكو)',offers:'دورات OSHA متقدمة وسلامة عامة — الإسكندرية والقاهرة وأسوان',accred:'غير متحقق',link:'https://safeco-eg.com/safety-training-egypt'},
 {name:'SGS Egypt',offers:'تدريب أنظمة إدارة · ISO 45001',accred:'جهة اعتماد دولية — غير متحقق من الدورات المتاحة',link:'https://www.sgs.com/en-eg'},
 {name:'Excellence Center',offers:'دورات سلامة وتأهيل',accred:'غير متحقق — لم يتم التأكد من الموقع',link:''}
];
let certOpen=null;
function renderCerts(){
  $('#certCards').innerHTML=CERTS.map(c=>`<button class="permit-card" data-cert-open="${c.id}"><span class="pc-ico">${svg('check',30)}</span><span><h3>${esc(c.name)}</h3><p>${esc(c.full)}</p><span class="pc-meta">${esc(c.duration)} • ${c.qs.length} سؤال تدريبي</span></span></button>`).join('');
  const pd=$('#providerList');
  if(pd) pd.innerHTML=`<div class="section-title">مراكز التدريب</div><div class="table-wrap"><table><thead><tr><th>المركز</th><th>بيقدم</th><th>الاعتماد</th></tr></thead><tbody>${PROVIDERS.map(p=>`<tr><td>${p.link?`<a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.name)}</a>`:esc(p.name)}</td><td>${esc(p.offers)}</td><td><small class="muted">${esc(p.accred)}</small></td></tr>`).join('')}</tbody></table></div><div class="pp-note">الأسعار غير معلنة على المواقع اللي اتفحصت — اسأل المركز مباشرة. التمييز بين اعتماد دولي وشهادة حضور محلية لازم يتأكد من المركز نفسه.</div>`;
}
function openCert(id){
  const c=CERTS.find(x=>x.id===id); if(!c) return;
  certOpen=c;
  $('#certListWrap').hidden=true; $('#certDetail').hidden=false;
  $('#certDetail').innerHTML=`<div class="permit-form-head"><div><h2>${esc(c.name)}</h2><div class="muted small">${esc(c.full)}</div></div><button class="btn btn-light" id="certBack">رجوع</button></div>
    <div class="card"><div class="cert-row"><b>لمين</b><span>${esc(c.who)}</span></div><div class="cert-row"><b>شكل التقييم</b><span>${esc(c.format)}</span></div><div class="cert-row"><b>النجاح</b><span>${esc(c.pass)}</span></div><div class="cert-row"><b>المدة</b><span>${esc(c.duration)}</span></div><div class="cert-row"><b>حالة المعلومة</b><span>${esc(c.verified)}</span></div><div class="cert-row"><b>المصدر</b><span><a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.link)}</a></span></div></div>
    <div class="section-title">امتحان تدريبي — ${c.qs.length} أسئلة</div>
    <div id="certQuiz">${c.qs.map((q,i)=>`<div class="exam-q"><b>${i+1}. ${esc(q[0])}</b>${q[1].map((o,oi)=>`<label class="exam-opt"><input type="radio" name="cq${i}" value="${oi}" data-cq="${i}"> ${esc(o)}</label>`).join('')}</div>`).join('')}</div>
    <div class="permit-actions"><button class="btn btn-primary" id="certSubmit">تصحيح</button></div>
    <div id="certResult"></div>
    <div class="section-title">ورقة بنمط الامتحان — من إنتاجنا (ليست ورقة رسمية)</div>
    ${(CERT_SCENARIOS[c.id]?`<div class="card"><b>${esc(CERT_SCENARIOS[c.id].title)}</b><p>${esc(CERT_SCENARIOS[c.id].context)}</p>${CERT_SCENARIOS[c.id].tasks.map((t,i)=>`<div class="exam-wrong"><b>${i+1}. ${esc(t[0])}</b><div>إجابة نموذجية: ${esc(t[1])}</div></div>`).join('')}</div>`:'<div class="card">ورقة تدريبية على شكل الامتحان — قيد الإعداد.</div>')}
    <div class="pp-note">لينك أوراق العينة الرسمية إن نشرتها الجهة: ${esc(c.sample||'راجع صفحة الجهة — لا نعيد نشر أوراق محمية')}</div>`;
  $('#certBack').onclick=()=>{ $('#certDetail').hidden=true; $('#certListWrap').hidden=false; };
  $('#certSubmit').onclick=()=>{
    let ok=0; c.qs.forEach((q,i)=>{ const el=document.querySelector(`[data-cq="${i}"]:checked`); if(el&&Number(el.value)===q[2]) ok++; });
    const score=Math.round(ok*100/c.qs.length);
    $('#certResult').innerHTML=`<div class="exam-result ${score>=70?'ok':'fail'}"><b>${score}% — ${ok}/${c.qs.length}</b><div>${score>=70?'ممتاز، جاهز للمراجعة النهائية':'راجع الموضوعات اللي غلطت فيها'}</div></div>`;
  };
}
document.addEventListener('click', e=>{
  const t=e.target;
  const o=t.closest('[data-cert-open]'); if(o){ openCert(o.dataset.certOpen); return; }
});


/* ---------- لوحة المؤشرات وتقرير الإدارة ---------- */
function dashData(){
  const inc=store.get('safety_incidents',[]), hours=store.get('safety_hours',0);
  const rec=inc.filter(i=>['fatality','lwdc','medical'].includes(i.type)).length;
  const lt=inc.filter(i=>['fatality','lwdc'].includes(i.type)).length;
  const trir=hours?rec*200000/hours:0, ltifr=hours?lt*1000000/hours:0;
  const obs=store.get('safety_obs',[]), acts=store.get('safety_actions',[]);
  const open=acts.filter(a=>a.status!=='closed').length, late=acts.filter(a=>actStatus(a).k==='exp').length;
  const audits=store.get('safety_audits',[]);
  const avg=audits.length?Math.round(audits.reduce((n,a)=>n+auditScore(a).score,0)/audits.length):0;
  const trn=store.get('safety_training',[]);
  const valid=trn.filter(t=>trnStatus(t).k==='ok'||trnStatus(t).k==='none').length;
  const trnPct=trn.length?Math.round(valid*100/trn.length):0;
  const ppe=store.get('safety_ppe',[]), ppeDue=ppe.filter(p=>ppeStatus(p).k==='exp').length;
  const assets=store.get('safety_assets',[]), assetDue=assets.filter(a=>assetStatus(a).k==='exp').length;
  const fire=store.get('safety_fire',[]), fireDue=fire.filter(f=>fireStatus(f).k!=='ok').length;
  const chems=store.get('safety_chems',[]), sdsMiss=chems.filter(c=>!c.sds).length;
  return {inc:inc.length,rec,lt,trir,ltifr,hours,obs:obs.length,open,late,audits:audits.length,avg,trn:trn.length,trnPct,ppe:ppe.length,ppeDue,assets:assets.length,assetDue,fire:fire.length,fireDue,chems:chems.length,sdsMiss};
}
function renderDash(){
  const d=dashData();
  const card=(v,l,cls)=>`<div class="kpi ${cls||''}"><b>${v}</b><span>${l}</span></div>`;
  $('#dashGrid').innerHTML=[
    card(fmtRate(d.trir),'TRIR'),card(fmtRate(d.ltifr),'LTIFR'),card(d.inc,'حوادث'),
    card(d.open,'إجراء مفتوح'),card(d.late,'إجراء متأخر',d.late?'bad':''),
    card(d.obs,'ملاحظة ميدانية'),card(d.avg+'%','متوسط التدقيق'),card(d.audits,'تدقيق'),
    card(d.trnPct+'%','تدريب ساري'),card(d.ppeDue,'PPE مستحق'),card(d.assetDue,'فحص معدة متأخر'),
    card(d.fireDue,'إطفاء/إسعاف'),card(d.sdsMiss,'SDS ناقص')
  ].join('');
  $('#dashTable').innerHTML=`<div class="table-wrap"><table><tbody>
    <tr><td>ساعات العمل المسجلة</td><td>${d.hours?d.hours.toLocaleString('en-US'):'—'}</td></tr>
    <tr><td>إصابات مسجلة (TRIR)</td><td>${d.rec}</td></tr>
    <tr><td>إصابات وقت ضائع (LTIFR)</td><td>${d.lt}</td></tr>
    <tr><td>نسبة التدريب الساري</td><td>${d.trnPct}% من ${d.trn}</td></tr>
    <tr><td>إجراءات مفتوحة / متأخرة</td><td>${d.open} / ${d.late}</td></tr>
    <tr><td>أصول / متأخرة</td><td>${d.assets} / ${d.assetDue}</td></tr>
  </tbody></table></div>`;
}
function printDash(){
  const d=dashData(), st=store.get('safety_settings',{});
  $('#dashPrintHead').innerHTML=`<div class="dash-print-head"><b>${esc(st.facility||'')}</b><span>${esc(getSector())} • ${esc(fmtDate(todayISO()))}</span></div>`;
  document.body.classList.add('print-dash'); window.print(); setTimeout(()=>document.body.classList.remove('print-dash'),800);
}
document.addEventListener('click', e=>{
  const t=e.target;
  if(t.closest('#printDashBtn')){ printDash(); return; }
});


/* ---------- المقاولون والعمالة ---------- */
const WORK_TAGS=['مرتفعات','أماكن مغلقة','كهرباء','رفع','أعمال ساخنة','حفر'];
function docExpired(d){ const dk=dateKey(d), today=dateKey(fmtDate(todayISO())); return dk && dk<today; }
function ctrStatus(c){
  if(c.status==='موقوف') return {k:'exp',l:'موقوف'};
  if(docExpired(c.insuranceDue)||docExpired(c.licenseDue)||!c.hsePlan) return {k:'soon',l:'مستندات ناقصة'};
  return {k:'ok',l:'معتمد'};
}
function workerStatus(w){
  const dk=dateKey(w.validUntil), today=dateKey(fmtDate(todayISO()));
  if(dk && dk<today) return {k:'exp',l:'induction منتهي'};
  return {k:'ok',l:'ساري'};
}
function printCtr(){ const a=$('#ctrList'),b=$('#wkList'); a.hidden=false; b.hidden=false; document.body.classList.add('print-ctr'); window.print(); setTimeout(()=>{ document.body.classList.remove('print-ctr'); renderContractors(); },800); }
function renderContractors(){
  const ct=store.get('safety_contractors',[]), wk=store.get('safety_workers',[]);
  const bad=ct.filter(c=>ctrStatus(c).k!=='ok').length, wexp=wk.filter(w=>workerStatus(w).k==='exp').length;
  $('#ctrStats').innerHTML=`<div class="kpi"><b>${ct.length}</b><span>مقاول</span></div><div class="kpi"><b>${bad}</b><span>مستندات ناقصة</span></div><div class="kpi"><b>${wk.length}</b><span>عامل</span></div><div class="kpi"><b>${wexp}</b><span>induction منتهي</span></div>`;
  $('#ctrTabs').innerHTML=[['ctr','المقاولون',ct.length],['wk','العمالة',wk.length]].map(([id,l,n])=>`<button class="chip ${ctrTab===id?'active':''}" data-ctr-tab="${id}">${l} <small style="opacity:.75">(${n})</small></button>`).join('');
  if(ctrTab==='wk'){
    $('#ctrList').hidden=true; $('#wkList').hidden=false;
    $('#wkList').innerHTML=wk.length?`<div class="table-wrap"><table><thead><tr><th>العامل</th><th></th></tr></thead><tbody>${[...wk].sort((a,b)=>String(dateKey(a.validUntil)).localeCompare(String(dateKey(b.validUntil)))).map(w=>{const s=workerStatus(w);return `<tr><td>${esc(w.name)}<br><small class="muted">${esc(w.company||'')} • induction ${esc(fmtDateLong(w.inductionDate))} • ساري حتى ${esc(fmtDateLong(w.validUntil))}<br>مصرح: ${esc((w.allowed||[]).join('، ')||'—')} • كل ٣٦٥ يوم</small></td><td><span class="trn-badge ${s.k}">${esc(s.l)}</span><br><button class="del-btn" data-delwk="${w.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="empty">مفيش عمالة مسجلة.</div>';
    return;
  }
  $('#wkList').hidden=true; $('#ctrList').hidden=false;
  $('#ctrList').innerHTML=ct.length?`<div class="table-wrap"><table><thead><tr><th>المقاول</th><th></th></tr></thead><tbody>${ct.map(c=>{const s=ctrStatus(c);return `<tr><td>${esc(c.name)}<br><small class="muted">${esc(c.scope||'')}${c.contact?' • '+esc(c.contact):''}<br>تأمين: ${esc(fmtDateLong(c.insuranceDue))} • ترخيص: ${esc(fmtDateLong(c.licenseDue))} • HSE plan: ${c.hsePlan?'نعم':'لا'}</small></td><td><span class="trn-badge ${s.k}">${esc(s.l)}</span><br><button class="del-btn" data-delctr="${c.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="empty">مفيش مقاولين مسجلين.</div>';
}
function ctrForm(){
  $('#modalTitle').textContent='إضافة مقاول';
  $('#modalBody').innerHTML=`<div class="field"><span>اسم الشركة</span><input id="ctName"></div>
    <div class="field"><span>نطاق العمل</span><input id="ctScope"></div>
    <div class="field-row"><label class="field"><span>جهة الاتصال</span><input id="ctContact"></label><label class="field"><span>الحالة</span><select id="ctStatus"><option>معتمد</option><option>مشروط</option><option>موقوف</option></select></label></div>
    <div class="field-row"><label class="field"><span>انتهاء التأمين</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="ctIns"></label><label class="field"><span>انتهاء الترخيص</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="ctLic"></label></div>
    <label class="field" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="ctHse" checked style="width:auto"> <span>خطة سلامة (HSE plan) مقدمة</span></label>
    <div class="form-actions"><button class="btn btn-primary" id="saveCtr">حفظ</button><button class="btn btn-light" id="cancelCtr">إلغاء</button></div>`;
  openModal();
  $('#saveCtr').onclick=()=>{
    const name=$('#ctName').value.trim(); if(!name){ toast('اكتب اسم المقاول'); return; }
    const list=store.get('safety_contractors',[]);
    list.push({id:uid(),name,scope:$('#ctScope').value.trim(),contact:$('#ctContact').value.trim(),status:$('#ctStatus').value,insuranceDue:$('#ctIns').value,licenseDue:$('#ctLic').value,hsePlan:$('#ctHse').checked});
    store.set('safety_contractors',list); closeModal(); renderContractors(); toast('تم حفظ المقاول');
  };
  $('#cancelCtr').onclick=closeModal;
}
function workerForm(){
  $('#modalTitle').textContent='تسجيل عامل / induction';
  $('#modalBody').innerHTML=`<div class="field-row"><label class="field"><span>اسم العامل</span><input id="wkName"></label><label class="field"><span>الشركة</span><input id="wkCompany"></label></div>
    <div class="field-row"><label class="field"><span>تاريخ induction</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="wkDate" value="${fmtDate(todayISO())}"></label><label class="field"><span>ساري حتى</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="wkValid" value="${fmtDate(addDays(fmtDate(todayISO()),365))}"></label></div>
    <div class="field"><span>مصرح له بـ</span><div class="pp-checks">${WORK_TAGS.map((t,i)=>`<label class="pp-check"><input type="checkbox" data-wk-tag="${i}"><span>${t}</span></label>`).join('')}</div></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveWk">حفظ</button><button class="btn btn-light" id="cancelWk">إلغاء</button></div>`;
  openModal();
  $('#saveWk').onclick=()=>{
    const name=$('#wkName').value.trim(); if(!name){ toast('اكتب اسم العامل'); return; }
    const allowed=$$('#modalBody [data-wk-tag]:checked').map(el=>WORK_TAGS[Number(el.dataset.wkTag)]);
    const list=store.get('safety_workers',[]);
    list.push({id:uid(),name,company:$('#wkCompany').value.trim(),inductionDate:$('#wkDate').value,validUntil:$('#wkValid').value,allowed});
    store.set('safety_workers',list); closeModal(); renderContractors(); toast('تم تسجيل العامل');
  };
  $('#cancelWk').onclick=closeModal;
}
document.addEventListener('click', e=>{
  const t=e.target;
  const tb=t.closest('[data-ctr-tab]'); if(tb){ ctrTab=tb.dataset.ctrTab; renderContractors(); return; }
  if(t.closest('#addCtrBtn')){ ctrForm(); return; }
  if(t.closest('#addWkBtn')){ workerForm(); return; }
  if(t.closest('#printCtrBtn')){ printCtr(); return; }
  const dc=t.closest('[data-delctr]'); if(dc){ if(confirm('حذف المقاول؟')){ store.set('safety_contractors',store.get('safety_contractors',[]).filter(x=>x.id!==dc.dataset.delctr)); renderContractors(); } return; }
  const dw=t.closest('[data-delwk]'); if(dw){ if(confirm('حذف العامل؟')){ store.set('safety_workers',store.get('safety_workers',[]).filter(x=>x.id!==dw.dataset.delwk)); renderContractors(); } return; }
});


/* ---------- البيئة والمخلفات ---------- */
const WASTE_TYPES=['عامة','خطرة','طبية','إلكترونية','قابلة للتدوير','كيميائية'];
const ASPECTS=[['انبعاث غبار','تلوث هواء'],['تسريب زيت','تلوث تربة ومياه'],['ضوضاء','إزعاج وإجهاد'],['مخلفات بناء','إشغال مساحة وتلوث'],['غسيل معدات','تلوث مياه'],['انبعاث عوادم','تلوث هواء']];
function wasteSig(r){ const s=(Number(r.likelihood)||0)*(Number(r.severity)||0); return s; }
function permitBadge(){
  const p=store.get('safety_envpermit',null);
  if(!p||!p.expiry) return '<div class="kpi"><b>—</b><span>التصريح البيئي غير مسجل</span></div>';
  const dk=dateKey(p.expiry), today=dateKey(fmtDate(todayISO()));
  const bad = dk && dk<today;
  return `<div class="kpi"><b style="font-size:16px">${esc(p.no||'بدون رقم')}</b><span>تصريح بيئي — ${bad?'منتهي':'ساري'} حتى ${esc(fmtDateLong(p.expiry))}</span></div>`;
}
function renderEnv(){
  const wl=store.get('safety_waste',[]), ar=store.get('safety_aspects',[]), mo=store.get('safety_envmon',[]);
  const haz=wl.filter(w=>w.type==='خطرة'||w.type==='كيميائية').length;
  const tot=wl.reduce((a,w)=>a+(Number(w.qty)||0),0);
  const sig=ar.filter(a=>wasteSig(a)>=6).length;
  const exc=mo.filter(m=>Number(m.limit)>0&&Number(m.value)>Number(m.limit)).length;
  $('#envStats').innerHTML=`<div class="kpi"><b>${wl.length}</b><span>سجل مخلفات</span></div><div class="kpi"><b>${haz}</b><span>خطرة / كيميائية</span></div><div class="kpi"><b>${tot}</b><span>إجمالي الكمية</span></div><div class="kpi"><b>${sig}</b><span>جانب بيئي جوهري</span></div><div class="kpi"><b>${exc}</b><span>قراءة تجاوزت الحد</span></div>${permitBadge()}`;
  $('#envTabs').innerHTML=[['waste','سجل المخلفات',wl.length],['asp','الجوانب البيئية',ar.length],['mon','قراءات الرصد',mo.length]].map(([id,l,n])=>`<button class="chip ${envTab===id?'active':''}" data-env-tab="${id}">${l} <small style="opacity:.75">(${n})</small></button>`).join('');
  if(envTab==='mon'){
    $('#wasteList').hidden=true; $('#aspList').hidden=true; $('#monList').hidden=false;
    $('#monList').innerHTML=mo.length?`<div class="table-wrap"><table><thead><tr><th>القراءة</th><th></th></tr></thead><tbody>${[...mo].sort((a,b)=>String(dateKey(b.date)).localeCompare(String(dateKey(a.date)))).map(m=>{const over=Number(m.limit)>0&&Number(m.value)>Number(m.limit);return `<tr><td>${esc(m.kind||'')}<br><small class="muted">${esc(fmtDateLong(m.date))} • القيمة: ${esc(String(m.value||''))} ${esc(m.unit||'')} • الحد: ${esc(String(m.limit||'—'))} ${esc(m.unit||'')}${m.note?'<br>'+esc(m.note):''}</small></td><td><span class="trn-badge ${over?'exp':'ok'}">${over?'تجاوز الحد':'داخل الحد'}</span><br><button class="del-btn" data-delmon="${m.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="empty">مفيش قراءات رصد مسجلة.</div>';
    return;
  }
  $('#monList').hidden=true;
  if(envTab==='asp'){
    $('#wasteList').hidden=true; $('#aspList').hidden=false;
    $('#aspList').innerHTML=ar.length?`<div class="table-wrap"><table><thead><tr><th>الجانب / الأثر</th><th></th></tr></thead><tbody>${[...ar].sort((a,b)=>wasteSig(b)-wasteSig(a)).map(a=>{const sc=wasteSig(a);const k=sc>=6?'exp':(sc>=3?'soon':'ok');return `<tr><td>${esc(a.aspect)}<br><small class="muted">أثر: ${esc(a.impact||'')} • احتمال ${esc(String(a.likelihood||'-'))} × شدة ${esc(String(a.severity||'-'))}${a.controls?'<br>ضوابط: '+esc(a.controls):''}</small></td><td><span class="trn-badge ${k}">${sc>=6?'جوهري':'غير جوهري'} ${sc}</span><br><button class="del-btn" data-delasp="${a.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="empty">مفيش جوانب مسجلة.</div>';
    return;
  }
  $('#aspList').hidden=true; $('#wasteList').hidden=false;
  $('#wasteList').innerHTML=wl.length?`<div class="table-wrap"><table><thead><tr><th>المخلف</th><th></th></tr></thead><tbody>${[...wl].sort((a,b)=>String(dateKey(b.date)).localeCompare(String(dateKey(a.date)))).map(w=>{const k=(w.type==='خطرة'||w.type==='كيميائية')?'exp':'ok';return `<tr><td>${esc(w.type)} — ${esc(w.area||'')}<br><small class="muted">${esc(fmtDateLong(w.date))} • الكمية: ${esc(String(w.qty||''))} ${esc(w.unit||'')}<br>${esc(w.route||'')}${w.contractor?' • '+esc(w.contractor):''}${w.manifest?' • إذن: '+esc(w.manifest):''}</small></td><td><span class="trn-badge ${k}">${esc(w.type)}</span><br><button class="del-btn" data-delwaste="${w.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="empty">مفيش مخلفات مسجلة.</div>';
}
function wasteForm(){
  $('#modalTitle').textContent='تسجيل مخلفات';
  $('#modalBody').innerHTML=`<div class="field-row"><label class="field"><span>النوع</span><select id="wType">${WASTE_TYPES.map(t=>`<option>${t}</option>`).join('')}</select></label><label class="field"><span>الموقع / المنطقة</span><input id="wArea"></label></div>
    <div class="field-row"><label class="field"><span>التاريخ</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="wDate" value="${fmtDate(todayISO())}"></label><label class="field"><span>الكمية</span><input id="wQty" inputmode="decimal"></label></div>
    <div class="field-row"><label class="field"><span>الوحدة</span><select id="wUnit"><option>كجم</option><option>طن</option><option>م³</option><option>لتر</option><option>عدد</option></select></label><label class="field"><span>مسار التخلص</span><select id="wRoute"><option>مقاول تخلص معتمد</option><option>إعادة تدوير</option><option>مكب مرخص</option><option>محطة معالجة</option><option>مخزن مؤقت</option></select></label></div>
    <div class="field-row"><label class="field"><span>المقاول / الجهة</span><input id="wCtr"></label><label class="field"><span>رقم الإذن / البيان</span><input id="wMan"></label></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveWaste">حفظ</button><button class="btn btn-light" id="cancelWaste">إلغاء</button></div>`;
  openModal();
  $('#saveWaste').onclick=()=>{ const list=store.get('safety_waste',[]); list.push({id:uid(),type:$('#wType').value,area:$('#wArea').value.trim(),date:$('#wDate').value,qty:$('#wQty').value,unit:$('#wUnit').value,route:$('#wRoute').value,contractor:$('#wCtr').value.trim(),manifest:$('#wMan').value.trim()}); store.set('safety_waste',list); closeModal(); renderEnv(); toast('تم تسجيل المخلف'); };
  $('#cancelWaste').onclick=closeModal;
}
function aspectForm(){
  $('#modalTitle').textContent='إضافة جانب بيئي';
  $('#modalBody').innerHTML=`<div class="field"><span>الجانب البيئي</span><input id="aAspect" list="aspList0"><datalist id="aspList0">${ASPECTS.map(a=>`<option>${a[0]}</option>`).join('')}</datalist></div>
    <div class="field"><span>الأثر</span><input id="aImpact" list="aspList1"><datalist id="aspList1">${ASPECTS.map(a=>`<option>${a[1]}</option>`).join('')}</datalist></div>
    <div class="field-row"><label class="field"><span>الاحتمال (١-٣)</span><select id="aLik"><option>1</option><option>2</option><option selected>3</option></select></label><label class="field"><span>الشدة (١-٣)</span><select id="aSev"><option>1</option><option>2</option><option selected>3</option></select></label></div>
    <div class="field"><span>الضوابط</span><input id="aCtrl"></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveAsp">حفظ</button><button class="btn btn-light" id="cancelAsp">إلغاء</button></div>`;
  openModal();
  $('#saveAsp').onclick=()=>{ const aspect=$('#aAspect').value.trim(); if(!aspect){ toast('اكتب الجانب'); return; } const list=store.get('safety_aspects',[]); list.push({id:uid(),aspect,impact:$('#aImpact').value.trim(),likelihood:$('#aLik').value,severity:$('#aSev').value,controls:$('#aCtrl').value.trim()}); store.set('safety_aspects',list); closeModal(); renderEnv(); toast('تم حفظ الجانب'); };
  $('#cancelAsp').onclick=closeModal;
}
function permitForm(){
  const p=store.get('safety_envpermit',null)||{};
  $('#modalTitle').textContent='التصريح البيئي';
  $('#modalBody').innerHTML=`<div class="field"><span>رقم التصريح</span><input id="pNo" value="${esc(p.no||'')}"></div>
    <div class="field"><span>تاريخ الانتهاء</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="pExp" value="${esc(p.expiry||'')}"></div>
    <div class="form-actions"><button class="btn btn-primary" id="savePermit">حفظ</button><button class="btn btn-light" id="cancelPermit">إلغاء</button></div>`;
  openModal();
  $('#savePermit').onclick=()=>{ store.set('safety_envpermit',{no:$('#pNo').value.trim(),expiry:$('#pExp').value}); closeModal(); renderEnv(); toast('تم حفظ التصريح'); };
  $('#cancelPermit').onclick=closeModal;
}
function monForm(){
  $('#modalTitle').textContent='قراءة رصد بيئي';
  $('#modalBody').innerHTML=`<div class="field-row"><label class="field"><span>نوع القراءة</span><select id="mKind"><option>ضوضاء</option><option>غبار / جسيمات</option><option>انبعاث عوادم</option><option>جودة مياه صرف</option><option>مياه شرب</option><option>هواء داخلي</option></select></label><label class="field"><span>التاريخ</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="mDate" value="${fmtDate(todayISO())}"></label></div>
    <div class="field-row"><label class="field"><span>القيمة</span><input id="mVal" inputmode="decimal"></label><label class="field"><span>الوحدة</span><input id="mUnit" placeholder="dB / mg/m³ / ppm"></label></div>
    <div class="field-row"><label class="field"><span>الحد المسموح</span><input id="mLimit" inputmode="decimal"></label><label class="field"><span>ملاحظة</span><input id="mNote"></label></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveMon">حفظ</button><button class="btn btn-light" id="cancelMon">إلغاء</button></div>`;
  openModal();
  $('#saveMon').onclick=()=>{ const list=store.get('safety_envmon',[]); list.push({id:uid(),kind:$('#mKind').value,date:$('#mDate').value,value:$('#mVal').value,unit:$('#mUnit').value.trim(),limit:$('#mLimit').value,note:$('#mNote').value.trim()}); store.set('safety_envmon',list); closeModal(); renderEnv(); toast('تم تسجيل القراءة'); };
  $('#cancelMon').onclick=closeModal;
}
function printEnv(){ const a=$('#wasteList'),b=$('#aspList'),c=$('#monList'); a.hidden=false; b.hidden=false; c.hidden=false; document.body.classList.add('print-env'); window.print(); setTimeout(()=>{ document.body.classList.remove('print-env'); renderEnv(); },800); }
document.addEventListener('click', e=>{
  const t=e.target;
  const tb=t.closest('[data-env-tab]'); if(tb){ envTab=tb.dataset.envTab; renderEnv(); return; }
  if(t.closest('#addWasteBtn')){ wasteForm(); return; }
  if(t.closest('#addAspBtn')){ aspectForm(); return; }
  if(t.closest('#printEnvBtn')){ printEnv(); return; }
  if(t.closest('#permitBtn')){ permitForm(); return; }
  if(t.closest('#addMonBtn')){ monForm(); return; }
  const d3=t.closest('[data-delmon]'); if(d3){ if(confirm('حذف القراءة؟')){ store.set('safety_envmon',store.get('safety_envmon',[]).filter(x=>x.id!==d3.dataset.delmon)); renderEnv(); } return; }
  const d1=t.closest('[data-delwaste]'); if(d1){ if(confirm('حذف السجل؟')){ store.set('safety_waste',store.get('safety_waste',[]).filter(x=>x.id!==d1.dataset.delwaste)); renderEnv(); } return; }
  const d2=t.closest('[data-delasp]'); if(d2){ if(confirm('حذف الجانب؟')){ store.set('safety_aspects',store.get('safety_aspects',[]).filter(x=>x.id!==d2.dataset.delasp)); renderEnv(); } return; }
});


/* ---------- إدارة التغيير ---------- */
const MOC_TYPES=['معدات','عملية','مواد','تنظيمي','أفراد'];
function mocStatus(c){
  if(c.status==='مغلق') return {k:'ok',l:'مغلق'};
  if(c.status==='مرفوض') return {k:'exp',l:'مرفوض'};
  return {k:'soon',l:'مفتوح'};
}
function renderMoc(){
  const list=store.get('safety_moc',[]);
  const open=list.filter(c=>mocStatus(c).k==='soon').length;
  const closed=list.filter(c=>mocStatus(c).k==='ok').length;
  $('#mocStats').innerHTML=`<div class="kpi"><b>${list.length}</b><span>طلب تغيير</span></div><div class="kpi"><b>${open}</b><span>مفتوح</span></div><div class="kpi"><b>${closed}</b><span>مغلق</span></div>`;
  $('#mocList').innerHTML=list.length?`<div class="table-wrap"><table><thead><tr><th>التغيير</th><th></th></tr></thead><tbody>${[...list].sort((a,b)=>String(dateKey(b.date)).localeCompare(String(dateKey(a.date)))).map(c=>{const s=mocStatus(c);return `<tr><td><b>${esc(c.title)}</b><br><small class="muted">${esc(c.type)} • ${esc(fmtDateLong(c.date))}${c.approver?' • اعتماد: '+esc(c.approver):''}<br>${esc(c.impact||'')}${c.conditions?'<br>شروط: '+esc(c.conditions):''}${c.closedDate?'<br>إغلاق: '+esc(fmtDateLong(c.closedDate)):''}</small></td><td><span class="trn-badge ${s.k}">${esc(s.l)}</span><br><button class="del-btn" data-delmoc="${c.id}">حذف</button></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="empty">مفيش طلبات تغيير.</div>';
}
function mocForm(){
  $('#modalTitle').textContent='طلب تغيير (MOC)';
  $('#modalBody').innerHTML=`<div class="field"><span>التغيير المطلوب</span><input id="moTitle"></div>
    <div class="field-row"><label class="field"><span>النوع</span><select id="moType">${MOC_TYPES.map(t=>`<option>${t}</option>`).join('')}</select></label><label class="field"><span>التاريخ</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="moDate" value="${fmtDate(todayISO())}"></label></div>
    <div class="field"><span>تقييم الأثر (مخاطر / سلامة / بيئة / جودة)</span><input id="moImpact"></div>
    <div class="field-row"><label class="field"><span>المعتمد</span><input id="moAppr"></label><label class="field"><span>الحالة</span><select id="moStatus"><option>مفتوح</option><option>مغلق</option><option>مرفوض</option></select></label></div>
    <div class="field"><span>الشروط المرتبطة</span><input id="moCond"></div>
    <div class="field-row"><label class="field"><span>تاريخ الإغلاق</span><input type="text" inputmode="numeric" placeholder="يوم/شهر/سنة" maxlength="10" data-dfield id="moClose"></label><label class="field"><span>التحقق من الإغلاق</span><input id="moVerify"></label></div>
    <div class="form-actions"><button class="btn btn-primary" id="saveMoc">حفظ</button><button class="btn btn-light" id="cancelMoc">إلغاء</button></div>`;
  openModal();
  $('#saveMoc').onclick=()=>{ const title=$('#moTitle').value.trim(); if(!title){ toast('اكتب التغيير'); return; } const list=store.get('safety_moc',[]); list.push({id:uid(),title,type:$('#moType').value,date:$('#moDate').value,impact:$('#moImpact').value.trim(),approver:$('#moAppr').value.trim(),status:$('#moStatus').value,conditions:$('#moCond').value.trim(),closedDate:$('#moClose').value,verify:$('#moVerify').value.trim()}); store.set('safety_moc',list); closeModal(); renderMoc(); toast('تم حفظ طلب التغيير'); };
  $('#cancelMoc').onclick=closeModal;
}
function printMoc(){ document.body.classList.add('print-moc'); window.print(); setTimeout(()=>{ document.body.classList.remove('print-moc'); renderMoc(); },800); }
document.addEventListener('click', e=>{
  const t=e.target;
  if(t.closest('#addMocBtn')){ mocForm(); return; }
  if(t.closest('#printMocBtn')){ printMoc(); return; }
  const d=t.closest('[data-delmoc]'); if(d){ if(confirm('حذف الطلب؟')){ store.set('safety_moc',store.get('safety_moc',[]).filter(x=>x.id!==d.dataset.delmoc)); renderMoc(); } return; }
});

/* ---------- Settings ---------- */
function renderSettings(){
  const s=store.get('safety_settings',{});
  $('#settingsForm').innerHTML=`
    <div class="field"><span>اسم المنشأة / المشروع</span><input data-set="facility" value="${esc(s.facility||'')}"></div>
    <div class="field"><span>العنوان / الموقع</span><input data-set="address" value="${esc(s.address||'')}"></div>
    <div class="field"><span>نشاط المنشأة</span><input data-set="activity" value="${esc(s.activity||'')}"></div>
    <div class="field-row"><label class="field"><span>مسؤول السلامة</span><input data-set="officer" value="${esc(s.officer||'')}"></label><label class="field"><span>رقم التواصل</span><input data-set="phone" value="${esc(s.phone||'')}" inputmode="tel"></label></div>
    <div class="muted small">تُحفظ تلقائياً وتظهر في رأس القوائم والخطط.</div>`;
  $$('[data-set]').forEach(el=>el.addEventListener('input',()=>{
    const cur=store.get('safety_settings',{}); cur[el.dataset.set]=el.value.trim(); store.set('safety_settings',cur);
  }));
}
function backupAll(){
  const keys=['safety_settings','safety_checklists','safety_risks','safety_incidents','safety_hours','safety_emg_form'];
  const obj={app:'safety-app',version:1,exportedAt:new Date().toISOString()};
  keys.forEach(k=>obj[k]=store.get(k,null));
  download('نسخة-احتياطية-السلامة.json', JSON.stringify(obj,null,2),'application/json');
  toast('تم تنزيل النسخة الاحتياطية');
}
function restoreAll(file){
  const r=new FileReader();
  r.onload=()=>{
    try{
      const obj=JSON.parse(r.result);
      if(!obj || obj.app!=='safety-app'){ toast('الملف غير صالح'); return; }
      ['safety_settings','safety_checklists','safety_risks','safety_incidents','safety_hours','safety_emg_form'].forEach(k=>{ if(k in obj && obj[k]!=null) store.set(k,obj[k]); });
      toast('تمت الاستعادة'); setTimeout(()=>location.reload(),600);
    }catch(e){ toast('تعذر قراءة الملف'); }
  };
  r.readAsText(file);
}
function resetAll(){
  if(!confirm('سيتم مسح كل البيانات المحفوظة على الجهاز. متابعة؟')) return;
  ['safety_settings','safety_checklists','safety_risks','safety_incidents','safety_hours','safety_emg_form'].forEach(k=>store.del(k));
  toast('تم مسح البيانات'); setTimeout(()=>location.reload(),500);
}

/* ---------- Events ---------- */
document.addEventListener('click', e=>{
  const t=e.target;
  const goBtn=t.closest('[data-go]');
  if(goBtn){ go(goBtn.dataset.go); return; }
  if(t.closest('#menuBtn')){ openDrawer(); return; }
  if(t.closest('#drawerClose')||t.closest('#scrim')){ closeDrawer(); return; }
  if(t.closest('#modalClose')){ closeModal(); return; }
  if(t.id==='modal'){ closeModal(); return; }
  const lf=t.closest('[data-lawfilter]'); if(lf){ lawFilter=lf.dataset.lawfilter; renderLibrary(); return; }
  const tog=t.closest('[data-toggle]');
  if(tog){
    const card=tog.closest('.article-card'); const a=articleById(tog.dataset.toggle);
    const open=!card.classList.contains('open');
    card.classList.toggle('open',open);
    tog.textContent=open?'إخفاء':'عرض';
    const full=$('.article-full',card), foot=$('.article-foot',card);
    full.hidden=!open; foot.hidden=!open;
    if(open && !full.innerHTML){
      let html=esc(a.text);
      const q=norm(lawQuery).replace(/ماده/g,' ').trim();
      if(q){ q.split(/\s+/).filter(x=>x.length>1).forEach(tok=>{ try{ html=html.replace(new RegExp('('+tok.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>'); }catch(err){} }); }
      full.innerHTML=html;
    }
    return;
  }
  const cp=t.closest('[data-copy]');
  if(cp){ const a=articleById(cp.dataset.copy); if(a){ navigator.clipboard?.writeText(a.text).then(()=>toast('تم نسخ النص')).catch(()=>toast('تعذر النسخ')); } return; }
  const cc=t.closest('[data-checklist]'); if(cc){ openChecklist(cc.dataset.checklist); return; }
  if(t.closest('#backToChecklists')){ renderChecklistCards(); return; }
  if(t.closest('#printChecklist')){ document.body.classList.add('print-check'); window.print(); setTimeout(()=>document.body.classList.remove('print-check'),800); return; }
  if(t.closest('#resetChecklist')){ if(openChecklistId && confirm('إعادة تعيين إجابات هذه القائمة؟')){ saveCheckState(openChecklistId,{checked:[],notes:{}}); openChecklist(openChecklistId); } return; }
  const ref=t.closest('[data-ref]'); if(ref){ openArticle(ref.dataset.ref); return; }
  if(t.closest('#generatePlan')){ generatePlan(); return; }
  if(t.closest('#clearEmgForm')){ store.set('safety_emg_form',{}); $('#emgOutput').hidden=true; $('#emgOutput').innerHTML=''; $('#emgOutput').dataset.generated='0'; $('#emgForm').style.display=''; renderEmergency(); return; }
  if(t.closest('#exportPlanWord')){ exportPlanWord(); return; }
  if(t.closest('#printPlan')){ document.body.classList.add('print-plan'); window.print(); setTimeout(()=>document.body.classList.remove('print-plan'),800); return; }
  if(t.closest('#editPlanToggle')){ const p=$('#planPaper'); if(p){ p.focus(); toast('يمكنك تعديل النص مباشرة'); } return; }
  if(t.closest('#newPlan')){ $('#emgOutput').hidden=true; $('#emgOutput').innerHTML=''; $('#emgOutput').dataset.generated='0'; $('#emgForm').style.display=''; const s=emgFormData(); delete s.planHtml; store.set('safety_emg_form',s); renderEmergency(); return; }
  const pt=t.closest('[data-permit-tab]'); if(pt){ permitTab=pt.dataset.permitTab; renderPermits(); return; }
  const ptype=t.closest('[data-permit-type]'); if(ptype){ openPermitForm(ptype.dataset.permitType); return; }
  const op=t.closest('[data-open-permit]'); if(op){ const rec=store.get('safety_permits',[]).find(x=>x.id===op.dataset.openPermit); if(rec) openPermitForm(rec.typeId,rec.id); return; }
  const dp=t.closest('[data-del-permit]'); if(dp){ deleteSavedPermit(dp.dataset.delPermit); return; }
  if(t.closest('#backFromPermit')){ currentPermit=null; $('#permitTabs').style.display=''; renderPermits(); return; }
  if(t.closest('#savePermitBtn')){ savePermit(); return; }
  if(t.closest('#printPermitBtn')){ printPermitForm(); return; }
  if(t.closest('#exportPermitBtn')){ exportPermitWord(); return; }
  if(t.closest('#newPermitBtn')){ if(!currentPermit) return; const tid=currentPermit.typeId; store.del(permitDraftKey(tid)); currentPermit=null; openPermitForm(tid); return; }
  if(t.closest('#addRiskBtn')){ riskForm(); return; }
  if(t.closest('#printRisks')){ document.body.classList.add('print-risk'); window.print(); setTimeout(()=>document.body.classList.remove('print-risk'),800); return; }
  if(t.closest('#exportRisks')){ exportRisksCSV(); return; }
  const dr=t.closest('[data-delrisk]'); if(dr){ if(confirm('حذف هذا الخطر؟')){ store.set('safety_risks',store.get('safety_risks',[]).filter(x=>x.id!==dr.dataset.delrisk)); renderRisks(); } return; }
  if(t.closest('#addIncidentBtn')){ incidentForm(); return; }
  if(t.closest('#printIncidents')){ document.body.classList.add('print-inc'); window.print(); setTimeout(()=>document.body.classList.remove('print-inc'),800); return; }
  if(t.closest('#exportIncidents')){ exportIncidentsCSV(); return; }
  const di=t.closest('[data-delinc]'); if(di){ if(confirm('حذف هذا الحادث؟')){ store.set('safety_incidents',store.get('safety_incidents',[]).filter(x=>x.id!==di.dataset.delinc)); renderIncidents(); } return; }
  if(t.closest('#backupBtn')){ backupAll(); return; }
  if(t.closest('#resetBtn')){ resetAll(); return; }
});
document.addEventListener('change', e=>{
  const t=e.target;
  if(t.matches('#lawSearch')){}
  if(t.matches('#restoreInput') && t.files && t.files[0]){ restoreAll(t.files[0]); return; }
  if(t.matches('.check-item input[type=checkbox]')){
    const item=t.closest('.check-item'); const i=Number(item.dataset.ci); const st=checkState(openChecklistId);
    if(t.checked){ if(!st.checked.includes(i)) st.checked.push(i); } else { st.checked=st.checked.filter(x=>x!==i); }
    saveCheckState(openChecklistId,st); item.classList.toggle('done',t.checked); updateChecklistProgress();
    return;
  }
  if(t.matches('#incHours')){ store.set('safety_hours',Number(t.value)||0); renderIncidents(); return; }
  if(t.matches('#permitPaper input[type=checkbox]')){ autoSavePermit(); return; }
  if(t.closest('#permitFormArea')){ autoSavePermit(); return; }
});
document.addEventListener('input', e=>{
  const t=e.target;
  if(t.matches('[data-dfield]')){
    let v=t.value.replace(/[^0-9]/g,'').slice(0,8);
    if(v.length>4) v=v.slice(0,2)+'/'+v.slice(2,4)+'/'+v.slice(4);
    else if(v.length>2) v=v.slice(0,2)+'/'+v.slice(2);
    t.value=v; return;
  }
  if(t.matches('#lawSearch')){ lawQuery=t.value; $('#lawSearchClear').hidden=!lawQuery; renderLibrary(); return; }
  if(t.matches('.check-note')){
    const i=Number(t.dataset.note); const st=checkState(openChecklistId); st.notes[i]=t.value; saveCheckState(openChecklistId,st); return;
  }
  if(t.matches('#planPaper')||t.closest('#planPaper')){ savePlanHtml(); return; }
  if(t.matches('#permitPaper input[type=checkbox]')){ autoSavePermit(); return; }
  if(t.closest('#permitFormArea')){ autoSavePermit(); return; }
  if(t.matches('[data-emg]')||t.matches('[data-emgsc]')){
    const cur=collectEmg(); store.set('safety_emg_form',cur); return;
  }
});
$('#lawSearchClear').addEventListener('click',()=>{ lawQuery=''; $('#lawSearch').value=''; $('#lawSearchClear').hidden=true; renderLibrary(); });

/* PWA install + offline */
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt', e=>{ e.preventDefault(); deferredPrompt=e; $('#installBtn').hidden=false; });
$('#installBtn').addEventListener('click', async ()=>{ if(!deferredPrompt) return; deferredPrompt.prompt(); try{ await deferredPrompt.userChoice; }catch(e){} deferredPrompt=null; $('#installBtn').hidden=true; });
function updateOnline(){ $('#offlinePill').hidden=navigator.onLine; }
window.addEventListener('online',updateOnline); window.addEventListener('offline',updateOnline);
updateOnline();
if('serviceWorker' in navigator){ window.addEventListener('load',()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); }); }

/* init */
renderHome(); renderLibrary(); renderStandards(); renderChecklistCards();
go('home');
})();
