/* Madarek admin console: manager (full) + assistant (view only) */
'use strict';
let auth=getAuth();if(auth&&!['manager','assistant'].includes(auth.role))auth=null;
let view='dash';
const isViewer=()=>auth&&auth.role==='assistant';
const E='edit'; // css class hidden for viewers

function shell(){
  document.body.innerHTML=topbar(auth?`<span class="who">${esc(auth.name)} · ${t(auth.role)}</span><button class="pill" onclick="setAuth(null);location.reload()" data-i18n="logout"></button>`:``)+
  (auth?`<div class="banner"><div class="wrap">${isViewer()?'👁 '+t('viewerNote')+' · ':''}<span data-i18n="demoMode"></span></div></div>
  <nav class="tabs"><div class="wrap" id="tabs">${['dash','week','sessions','groups','teachers','students','payments','requests','reports','ideas'].concat(isViewer()?[]:['settings']).map(v=>`<button data-v="${v}" class="${v===view?'on':''}">${t(v)}</button>`).join('')}</div></nav>
  <main class="app wrap" id="view"></main>`:`<div id="view"></div>`);
  document.body.classList.toggle('viewer',isViewer());
  applyLang();
  document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{if(view!==b.dataset.v){view=b.dataset.v;history.pushState({v:view},'')}render();scrollTo(0,0)});
}
function render(){
  shell();
  if(!auth)return loginView();
  ({dash,week,sessions,groups,teachers,students,payments,requests,reports,ideas,settings})[view]();
}

/* ---------- login ---------- */
function loginView(){
  $('#view').innerHTML=`<div class="login"><div class="card"><img class="icon" src="assets/logo.png" alt="Madarek"><h1>${t('adminPortal')}</h1>
  <label>${t('username')}<input id="u" autocomplete="username"></label>
  <label>${t('password')}<input id="p" type="password" autocomplete="current-password"></label>
  <div class="err" id="err"></div><button class="btn lg" id="go">${t('enter')}</button>
  <div class="demo"><b>${t('demoCreds')}:</b><br>${t('manager')}: ${ltr('admin / admin123')}<br>${t('assistant')}: ${ltr('partner / view123')}</div></div></div>`;
  const go=()=>{const u=db.settings.users.find(x=>x.user===val('u')&&x.pass===$('#p').value);if(!u){$('#err').textContent=t('badLogin');return}
    auth={role:u.role,name:u.name,user:u.user};setAuth(auth);render()};
  $('#go').onclick=go;$('#p').onkeydown=e=>{if(e.key==='Enter')go()};
}

/* ---------- dashboard ---------- */
function dash(){
  const m=todayISO().slice(0,7),month=db.sessions.filter(s=>s.date.startsWith(m)),done=month.filter(s=>s.status==='done');
  const mins=done.reduce((a,s)=>a+usedMin(s),0),held=month.filter(s=>!['cancelled','scheduled'].includes(s.status)),att=held.length?Math.round(done.length/held.length*100):0;
  const today=db.sessions.filter(s=>s.date===todayISO()).sort((a,b)=>a.time.localeCompare(b.time));
  const al=[],in30=new Date();in30.setDate(in30.getDate()+30);
  db.teachers.filter(x=>x.active!==false).forEach(x=>{const n=`<bdi>${esc(x.name)}</bdi> (${x.id}) `;
    if(!x.permitNo)al.push(['',n+t('aNoPermit')]);else if(x.permitExpiry&&new Date(x.permitExpiry)<new Date())al.push(['',n+t('aPermitExpired')+' '+x.permitExpiry]);else if(x.permitExpiry&&new Date(x.permitExpiry)<in30)al.push(['am',n+t('aPermitSoon')+' '+x.permitExpiry])});
  db.students.filter(x=>x.active!==false).forEach(x=>{const b=studentBalance(x.id);if(b.left<=120)al.push(['am',`<bdi>${esc(x.name)}</bdi> (${x.id}) ${t('aLowBal')}: ${fmtH(b.left)}`]);if(!x.consent)al.push(['',`<bdi>${esc(x.name)}</bdi> (${x.id}) ${t('aNoConsent')}`])});
  const np=db.payments.filter(p=>p.status==='pending').length;if(np)al.unshift(['am',`${t('pendingPays')}: <b>${np}</b> — <a href="#" onclick="view='payments';render();return false">${LANG==='ar'?'افتح':'Open'}</a>`]);
  const nr=db.leads.filter(x=>x.status==='new').length+db.requests.filter(x=>x.status==='new').length;if(nr)al.unshift(['am',`${t('requests')}: <b>${nr}</b> ${t('newReq')} — <a href="#" onclick="view='requests';render();return false">${LANG==='ar'?'افتح':'Open'}</a>`]);
  const od=db.sessions.filter(isOverdue);if(od.length)al.push(['',`${od.length} ${t('aOverdue')}. <a href="#" onclick="sf.st='overdue';view='sessions';render();return false">${t('recordNow')}</a>`]);
  const ws0=weekStart(todayISO()),pk=peakOf(db.sessions.filter(x=>inWeek(x,ws0))),nr0=db.settings.rooms.length;
  $('#view').innerHTML=`<div class="kpis"><div><b class="${pk>=nr0?'bad':''}">${pk} / ${nr0}</b><span>${t('peakWeek')}</span></div><div><b>${db.teachers.filter(x=>x.active!==false).length}</b><span>${t('activeTeachers')}</span></div><div><b>${db.students.filter(x=>x.active!==false).length}</b><span>${t('activeStudents')}</span></div><div><b>${done.length}</b><span>${t('doneMonth')}</span></div><div><b>${fmtH(mins)}</b><span>${t('hoursMonth')}</span></div><div><b class="${att>=85?'good':'bad'}">${att}%</b><span>${t('attRate')}</span></div></div>
  ${controlRoom()}
  <div class="card"><h2>${t('todaySessions')} (${today.length})</h2>${today.length?sessTable(today):`<p class="muted">${t('noToday')}</p>`}<button class="btn ${E}" onclick="editSession()">${t('newSession')}</button></div>
  <div class="card"><h2>${t('alerts')} (${al.length})</h2>${al.length?al.map(a=>`<div class="alert ${a[0]}">${a[1]}</div>`).join(''):`<p class="muted">${t('noAlerts')}</p>`}</div>`;
}

function controlRoom(){const now=Date.now();const l=db.sessions.filter(x=>x.status==='scheduled'&&endAt(x)>now&&startAt(x)-now<=60*60000).sort((a,b)=>startAt(a)-startAt(b));
  const row=x=>{const live=startAt(x)<=now,late=live&&now-startAt(x)>5*60000&&!x.teacherIn,r=roomOf(x);
    return`<div class="cr ${late?'cr-late':live?'cr-live':''}"><div><b>${ltr(x.time)}</b> ${live?`<span class="st st-done">${t('live')}</span>`:`<span class="st">${t('soon')}</span>`} ${code(x.id)} · ${esc(x.subject)}<br><span class="muted">${esc((T(x.teacherId)||{}).name)} ↔ ${esc((S(x.studentId)||{}).name)} · ${t('roomT')}: <b>${esc(r?r.name:'—')}</b></span>${late?`<div class="bad"><b>⚠ ${t('late')}</b></div>`:''}</div>
    <div class="cr-acts ${E}"><label class="chk"><input type="checkbox" ${x.teacherIn?'checked':''} onchange="crMark('${x.id}','teacherIn',this.checked)"> ${t('tIn')}</label><label class="chk"><input type="checkbox" ${x.studentIn?'checked':''} onchange="crMark('${x.id}','studentIn',this.checked)"> ${t('sIn')}</label>${sessLink(x)?`<a class="btn sm lt" href="${esc(sessLink(x))}" target="_blank" rel="noopener">Zoom</a>`:''}</div></div>`};
  return`<div class="card"><h2>🎛 ${t('control')} (${l.length})</h2>${l.length?l.map(row).join(''):`<p class="muted">${t('nothingNow')}</p>`}</div>`}
function crMark(id,k,v){if(isViewer())return;const x=db.sessions.find(s=>s.id===id);x[k]=v;save();render()}
setInterval(()=>{if(auth&&view==='dash'&&!document.querySelector('dialog[open]'))render()},60000);

/* ---------- sessions ---------- */
function sessTable(list){
  return `<div class="tw"><table><tr><th>${t('codeH')}</th><th>${t('date')}</th><th>${t('time')}</th><th>${t('dur')}</th><th>${t('teacherL')}</th><th>${t('studentL')}</th><th>${t('subject')}</th><th>${t('status')}</th><th>${t('tIn')}</th><th>${t('sIn')}</th><th class="noprint">${t('actions')}</th></tr>
  ${list.map(s=>{const tc=T(s.teacherId),st=S(s.studentId);return`<tr><td>${code(s.id)}</td><td>${dayName(s.date)} ${ltr(s.date)}</td><td>${ltr(s.time+'–'+endTime(s))}</td><td>${s.actualMin&&+s.actualMin!==+s.duration?s.actualMin:s.duration} ${t('min')}</td>
  <td>${tc?code(tc.id)+' '+esc(tc.name):'—'}</td><td>${st?code(st.id)+' '+esc(st.name):'—'}</td><td>${esc(s.subject)}</td><td>${stBadge(s.status)}${isOverdue(s)?' <span class="st st-teacher_absent">'+t('pendingRec')+'</span>':''}</td>
  <td>${s.status==='scheduled'?'—':(s.teacherIn?'✔':'✘')}</td><td>${s.status==='scheduled'?'—':(s.studentIn?'✔':'✘')}</td>
  <td class="noprint">${s.status==='scheduled'?`<span class="${E}"><button class="btn sm" onclick="quick('${s.id}','done')">${t('markDone')}</button> <button class="btn sm lt" onclick="quick('${s.id}','student_absent')">${t('markSA')}</button> <button class="btn sm lt" onclick="quick('${s.id}','teacher_absent')">${t('markTA')}</button></span> `:''}<button class="btn sm lt" onclick="attend('${s.id}')">${t('attendance')}</button> <button class="btn sm lt ${E}" onclick="editSession('${s.id}')">${t('edit')}</button>${s.link?` <a class="btn sm lt" href="${esc(s.link)}" target="_blank" rel="noopener">${t('link')}</a>`:''}</td></tr>`}).join('')}</table></div>`;
}
function quick(id,stt){if(isViewer())return;const s=db.sessions.find(x=>x.id===id);s.status=stt;s.teacherIn=stt!=='teacher_absent';s.studentIn=stt==='done';if(stt==='done'&&!s.actualMin)s.actualMin=s.duration;s.recordedAt=new Date().toISOString();s.recordedBy=auth.user;save();render()}
let sf={from:'',to:'',t:'',s:'',st:''};
function sessions(){
  const list=db.sessions.filter(s=>(!sf.from||s.date>=sf.from)&&(!sf.to||s.date<=sf.to)&&(!sf.t||s.teacherId===sf.t)&&(!sf.s||s.studentId===sf.s)&&(!sf.st||(sf.st==='overdue'?isOverdue(s):s.status===sf.st))).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
  $('#view').innerHTML=`<div class="card"><h2>${t('sessions')}</h2><div class="row noprint">
  <label>${t('from')}<input type="date" id="f_from" value="${sf.from}"></label><label>${t('to')}<input type="date" id="f_to" value="${sf.to}"></label>
  <label>${t('teacherL')}<select id="f_t"><option value="">${t('all')}</option>${opts(db.teachers,sf.t)}</select></label>
  <label>${t('studentL')}<select id="f_s"><option value="">${t('all')}</option>${opts(db.students,sf.s)}</select></label>
  <label>${t('status')}<select id="f_st"><option value="">${t('all')}</option>${['scheduled','done','student_absent','teacher_absent','cancelled'].map(k=>`<option value="${k}" ${sf.st===k?'selected':''}>${t(k)}</option>`).join('')}<option value="overdue" ${sf.st==='overdue'?'selected':''}>${t('pendingRec')}</option></select></label>
  <button class="btn lt" onclick="sf={from:'',to:'',t:'',s:'',st:''};render()">${t('clear')}</button><button class="btn ${E}" onclick="editSession()">${t('newSession')}</button><button class="btn lt" onclick="exportSessions()">${t('exportCsv')}</button></div>
  <p class="muted">${list.length} ${t('count')} · ${t('counted')}: ${fmtH(list.reduce((a,s)=>a+usedMin(s),0))}</p>${list.length?sessTable(list):`<p class="muted">${t('none')}</p>`}</div>`;
  ['from','to','t','s','st'].forEach(k=>document.getElementById('f_'+k).onchange=e=>{sf[k]=e.target.value;render()});
  window._list=list;
}
function exportSessions(){const l=window._list||db.sessions;download('madarek-sessions.csv',csv([[t('codeH'),t('date'),t('time'),t('dur'),t('actualMin'),t('teacherL')+' '+t('codeH'),t('teacherL'),t('studentL')+' '+t('codeH'),t('studentL'),t('subject'),t('status'),t('tIn'),t('sIn'),t('topic'),t('notes')]].concat(l.map(s=>[s.id,s.date,s.time,s.duration,s.actualMin,s.teacherId,T(s.teacherId)?.name,s.studentId,S(s.studentId)?.name,s.subject,t(s.status),s.status==='scheduled'?'':s.teacherIn?'✔':'✘',s.status==='scheduled'?'':s.studentIn?'✔':'✘',s.topic,s.notes]))),'text/csv')}
function conflicts(s,ign){const a=toMin(s.time),b=a+ +s.duration;return db.sessions.filter(x=>x.id!==ign&&x.date===s.date&&x.status!=='cancelled'&&!(s.gkey&&x.gkey===s.gkey)&&(x.teacherId===s.teacherId||x.studentId===s.studentId)).filter(x=>{const c=toMin(x.time);return a<c+ +x.duration&&c<b})}
const stOpts=sel=>['scheduled','done','student_absent','teacher_absent','cancelled'].map(k=>`<option value="${k}" ${sel===k?'selected':''}>${t(k)}</option>`).join('');
function editSession(id){
  if(isViewer())return;if(!db.teachers.length||!db.students.length){alert(t('needTS'));return}
  const s=id?db.sessions.find(x=>x.id===id):{teacherId:'',studentId:'',subject:'',date:todayISO(),time:'17:00',duration:60,link:'',topic:'',notes:'',status:'scheduled'};
  openDlg(id?t('edit')+' '+id:t('newSession'),`<div class="grid2">
  <label>${t('teacherL')}<select id="s_t">${opts(db.teachers.filter(x=>x.active!==false||x.id===s.teacherId),s.teacherId)}</select></label>
  <label>${t('studentL')}<select id="s_s">${opts(db.students.filter(x=>x.active!==false||x.id===s.studentId),s.studentId)}</select></label>
  <label>${t('subject')}<input id="s_sub" value="${esc(s.subject)}"></label><label>${t('topic')}<input id="s_topic" value="${esc(s.topic)}"></label>
  <label>${t('date')}<input type="date" id="s_date" value="${s.date}"></label><label>${t('startTime')}<input type="time" id="s_time" value="${s.time}"></label>
  <label>${t('durMin')}<input type="number" min="15" step="5" id="s_dur" value="${s.duration}"></label><label>${t('status')}<select id="s_st">${stOpts(s.status)}</select></label>
  <label>${t('roomT')}<select id="s_room"><option value="">${t('autoRoom')}</option>${db.settings.rooms.map(r=>`<option value="${r.id}" ${s.roomId===r.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label>
  <label>${t('linkL')}<input id="s_link" dir="ltr" value="${esc(s.link)}" placeholder="${LANG==='ar'?'اختياري — يُستخدم رابط الغرفة':'optional — room link is used'}"></label>
  ${id?'':`<label>${t('repeat')}<input type="number" min="1" max="52" id="s_rep" value="1"></label>`}
  <label class="full">${t('notes')}<textarea id="s_notes">${esc(s.notes)}</textarea></label></div><div class="warnbox" id="s_warn"></div>`,[
  [t('save'),'',()=>{const n={teacherId:val('s_t'),studentId:val('s_s'),subject:val('s_sub'),topic:val('s_topic'),date:val('s_date'),time:val('s_time'),duration:+val('s_dur')||60,status:val('s_st'),link:val('s_link'),notes:val('s_notes')};
    if(!n.date||!n.time){alert(t('reqDT'));return}
    const reps=id?1:Math.max(1,+val('s_rep')||1),items=[];for(let i=0;i<reps;i++){const d=new Date(n.date+'T00:00');d.setDate(d.getDate()+7*i);items.push({...n,date:iso(d)})}
    const w0=$('#s_warn');if(!id&&w0.dataset.bal!=='1'){const b=studentBalance(n.studentId),fut=db.sessions.filter(x=>x.studentId===n.studentId&&x.status==='scheduled').reduce((a,x)=>a+ +x.duration,0),need=items.reduce((a,x)=>a+ +x.duration,0);
      if(b.left-fut<need){w0.style.display='block';w0.dataset.bal='1';w0.textContent=t('noBalanceBlock')+' ('+t('left')+': '+fmtH(Math.max(0,b.left-fut))+') '+t('saveAnyway');return}}
    const cl=items.flatMap(it=>conflicts(it,id)),w=$('#s_warn');
    if(cl.length&&w.dataset.ok!=='1'){w.style.display='block';w.dataset.ok='1';w.textContent=t('conflict')+': '+cl.map(c=>c.id+' ('+c.date+' '+c.time+')').join(', ')+'. '+t('saveAnyway');return}
    const rsel=val('s_room');for(const it of items){if(it.status==='cancelled')continue;let r=rsel?db.settings.rooms.find(x=>x.id===rsel):freeRoom(it,id);if(r&&rsel){const clash=db.sessions.some(x=>x.id!==id&&x.roomId===r.id&&x.status!=='cancelled'&&overlap(x,it)&&!items.includes(x));if(clash)r=null}
      if(!r){const w=$('#s_warn');w.style.display='block';w.textContent=t('noRoomFree')+' ('+it.date+' '+it.time+')';return}it.roomId=r.id}
    if(id)Object.assign(s,n);else items.forEach(it=>db.sessions.push({id:nextId('L'),...it,teacherIn:false,studentIn:false,actualMin:'',createdAt:new Date().toISOString(),createdBy:auth.user}));
    save();closeDlg();render()}],
  ...(id?[[t('del'),'red',()=>{if(confirm(t('confirmDel'))){db.sessions=db.sessions.filter(x=>x.id!==id);save();closeDlg();render()}}]]:[]),[t('cancel'),'lt',closeDlg]]);
}
function attend(id){
  const s=db.sessions.find(x=>x.id===id),ro=isViewer()?'disabled':'';
  openDlg(t('recAtt')+' '+id,`<p>${esc(T(s.teacherId)?.name)} ← ${esc(S(s.studentId)?.name)} · ${dayName(s.date)} ${ltr(s.date+' '+s.time)} · ${esc(s.subject)}</p><div class="grid2">
  <label>${t('status')}<select id="a_st" ${ro}>${stOpts(s.status)}</select></label><label>${t('actualMin')}<input type="number" id="a_min" ${ro} value="${s.actualMin||s.duration}"></label>
  <label class="chk"><input type="checkbox" id="a_t" ${ro} ${s.teacherIn||s.status==='scheduled'?'checked':''}> ${t('tAttended')}</label><label class="chk"><input type="checkbox" id="a_s" ${ro} ${s.studentIn||s.status==='scheduled'?'checked':''}> ${t('sAttended')}</label>
  <label class="full">${t('taught')}<input id="a_topic" ${ro} value="${esc(s.topic)}"></label><label class="full">${t('noteParent')}<textarea id="a_notes" ${ro}>${esc(s.notes)}</textarea></label></div>
  ${s.recordedBy?`<p class="muted">✎ ${esc(s.recordedBy)} · ${esc((s.recordedAt||'').slice(0,16).replace('T',' '))}</p>`:''}`,
  [...(isViewer()?[]:[[t('save'),'',()=>{s.status=val('a_st');s.actualMin=+val('a_min')||s.duration;s.teacherIn=val('a_t');s.studentIn=val('a_s');s.topic=val('a_topic');s.notes=val('a_notes');s.recordedAt=new Date().toISOString();s.recordedBy=auth.user;save();closeDlg();render()}]]),[t('close'),'lt',closeDlg]]);
}

/* ---------- week ---------- */
let ws=(()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d)})(),wt='';
function week(){
  const days=[...Array(7)].map((_,i)=>{const d=new Date(ws+'T00:00');d.setDate(d.getDate()+i);return iso(d)});
  $('#view').innerHTML=`<div class="card"><h2>${t('week')}</h2><div class="row noprint"><button class="btn lt" onclick="sw(-7)">${LANG==='ar'?'→':'←'} ${t('prevWeek')}</button><button class="btn lt" onclick="ws=(()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d)})();render()">${t('thisWeek')}</button><button class="btn lt" onclick="sw(7)">${t('nextWeek')} ${LANG==='ar'?'←':'→'}</button>
  <label>${t('teacherL')}<select id="w_t"><option value="">${t('allTeachers')}</option>${opts(db.teachers,wt)}</select></label><button class="btn ${E}" onclick="editSession()">${t('newSession')}</button><button class="btn lt" onclick="print()">${t('print')}</button></div>
  <p class="muted">${ltr(days[0])} — ${ltr(days[6])} · ${t('clickSlot')}</p>
  <div class="week">${days.map(d=>{const l=db.sessions.filter(s=>s.date===d&&(!wt||s.teacherId===wt)).sort((a,b)=>a.time.localeCompare(b.time));
   return`<div class="day ${d===todayISO()?'today':''}"><h4>${dayName(d)} ${ltr(d.slice(5))}</h4>${l.map(s=>`<div class="slot ${s.status}" onclick="attend('${s.id}')"><b>${ltr(s.time+'–'+endTime(s))}</b><br>${esc(T(s.teacherId)?.name)}<br>← ${esc(S(s.studentId)?.name)}<br><span class="muted">${esc(s.subject)} · ${t(s.status)}</span></div>`).join('')}</div>`}).join('')}</div></div>`;
  $('#w_t').onchange=e=>{wt=e.target.value;render()};
}
function sw(n){const d=new Date(ws+'T00:00');d.setDate(d.getDate()+n);ws=iso(d);render()}

/* ---------- teachers ---------- */
function teachers(){
  $('#view').innerHTML=`<div class="card"><h2>${t('teachers')} (${db.teachers.length})</h2><div class="row noprint"><button class="btn ${E}" onclick="editTeacher()">${t('newTeacher')}</button></div>
  <div class="tw"><table><tr><th>${t('codeH')}</th><th>${t('name')}</th><th>${t('subjects')}</th><th>${t('curricula')}</th><th>${t('phone')}</th><th>${t('rate')}</th><th>${t('avgRating')}</th><th>${t('permitNo')}</th><th>${t('doneCount')}</th><th>${t('hours')}</th><th>${t('status')}</th><th class="noprint"></th></tr>
  ${db.teachers.map(x=>{const l=db.sessions.filter(s=>s.teacherId===x.id&&s.status==='done'),exp=x.permitExpiry&&new Date(x.permitExpiry)<new Date();
  return`<tr><td>${code(x.id)}</td><td><b>${esc(x.name)}</b></td><td>${esc(x.subjects)}<br><span class="muted">${stageTags(x).join(' · ')}</span></td><td>${esc(x.curricula)}</td><td>${ltr(x.phone)}</td><td>${num(+x.rate||0)}</td><td>${(r=>r.count?'<span class="stars">'+r.avg.toFixed(1)+' ★</span> ('+r.count+')':'—')(teacherRating(x.id))}</td>
  <td>${x.permitNo?esc(x.permitNo)+' <span class="'+(exp?'bad':'muted')+'">'+(x.permitExpiry?ltr(x.permitExpiry):'')+'</span>':'<span class="bad">'+t('notRegistered')+'</span>'}</td><td>${l.length}</td><td>${fmtH(l.reduce((a,s)=>a+usedMin(s),0))}</td><td>${x.active===false?'<span class="muted">'+t('stopped')+'</span>':t('active')}</td>
  <td class="noprint"><button class="btn sm lt ${E}" onclick="editTeacher('${x.id}')">${t('edit')}</button> <button class="btn sm lt" onclick="personReport('T','${x.id}')">${t('statement')}</button></td></tr>`}).join('')}</table></div></div>`;
}
const TF=['experience','languages','bio','video','name','phone','email','subjects','curricula','rate','permitNo','permitExpiry','goodConduct','pin','active','notes'];
function editTeacher(id){
  if(isViewer())return;const x=id?T(id):{name:'',phone:'',email:'',subjects:'',curricula:'',rate:'',permitNo:'',permitExpiry:'',goodConduct:'',pin:String(Math.floor(1000+Math.random()*9000)),active:true,notes:''};
  openDlg(id?t('edit')+' '+id:t('newTeacher'),`<div class="grid2"><label>${t('name')}<input id="t_name" value="${esc(x.name)}"></label><label>${t('phone')}<input id="t_phone" dir="ltr" value="${esc(x.phone)}"></label>
  <label>${t('email')}<input id="t_email" dir="ltr" value="${esc(x.email)}"></label><label>${t('subjects')}<input id="t_subjects" value="${esc(x.subjects)}"></label>
  <label>${t('curricula')}<input id="t_curricula" value="${esc(x.curricula)}"></label><label class="full">${t('stagesT')}<span style="display:flex;gap:14px;flex-wrap:wrap">${Object.keys(STAGES).map(k=>`<label class="chk"><input type="checkbox" class="t_stg" value="${k}" ${(x.stages||[]).includes(k)?'checked':''}> ${STAGES[k][LANG]}</label>`).join('')}</span></label><label class="full">${t('stream')} <span class="muted">(${t('streamNote')})</span><span style="display:flex;gap:14px;flex-wrap:wrap">${STREAMS.map(k=>`<label class="chk"><input type="checkbox" class="t_str" value="${k}" ${streamsOf(x).includes(k)?'checked':''}> ${t(k)}</label>`).join('')}</span></label>
  <div class="full"><b>${t('availT')}</b><table class="avt">${DAYS[LANG].map((d,i)=>{const a=(x.avail||[]).find(v=>+v.d===i)||{};return`<tr><td>${d}</td><td>${t('from')} <input type="time" id="av_f${i}" value="${a.from||''}"></td><td>${t('to')} <input type="time" id="av_t${i}" value="${a.to||''}"></td></tr>`}).join('')}</table></div><label>${t('rate')}<input type="number" id="t_rate" value="${esc(x.rate)}"></label>
  <label>${t('permitNo')}<input id="t_permitNo" value="${esc(x.permitNo)}"></label><label>${t('permitExp')}<input type="date" id="t_permitExpiry" value="${esc(x.permitExpiry)}"></label>
  <label>${t('goodConduct')}<input type="date" id="t_goodConduct" value="${esc(x.goodConduct)}"></label><label>${t('pinChange')}<input id="t_pin" dir="ltr" value="${esc(x.pin)}"></label>
  <label>${t('yearsExp')}<input type="number" id="t_experience" value="${esc(x.experience||'')}"></label><label>${t('languages')}<input id="t_languages" value="${esc(x.languages||'')}"></label>
  <label class="full">${t('bio')}<textarea id="t_bio">${esc(x.bio||'')}</textarea></label><label class="full">${t('video')}<input id="t_video" dir="ltr" value="${esc(x.video||'')}"></label>
  <label class="chk"><input type="checkbox" id="t_active" ${x.active!==false?'checked':''}> ${t('active')}</label><label class="full">${t('notes')}<textarea id="t_notes">${esc(x.notes)}</textarea></label></div>`,
  [[t('save'),'',()=>{const n={};TF.forEach(k=>n[k]=val('t_'+k));n.stages=[...document.querySelectorAll('.t_stg:checked')].map(e=>e.value);n.streams=[...document.querySelectorAll('.t_str:checked')].map(e=>e.value);n.avail=[0,1,2,3,4,5,6].map(i=>({d:i,from:val('av_f'+i),to:val('av_t'+i)})).filter(a=>a.from&&a.to&&a.from<a.to);if(!n.name)return;if(id)Object.assign(x,n);else db.teachers.push({id:nextId('T'),...n,createdAt:new Date().toISOString()});save();closeDlg();render()}],
   ...(id?[[t('del'),'red',()=>{if(db.sessions.some(s=>s.teacherId===id)){alert(x.name+' '+t('hasSessions'));return}if(confirm(t('confirmDel'))){db.teachers=db.teachers.filter(y=>y.id!==id);save();closeDlg();render()}}]]:[]),[t('cancel'),'lt',closeDlg]]);
}

/* ---------- students ---------- */
function students(){
  $('#view').innerHTML=`<div class="card"><h2>${t('students')} (${db.students.length})</h2><div class="row noprint"><button class="btn ${E}" onclick="editStudent()">${t('newStudent')}</button></div>
  <div class="tw"><table><tr><th>${t('codeH')}</th><th>${t('name')}</th><th>${t('grade')}</th><th>${t('curriculum')}</th><th>${t('guardian')}</th><th>${t('guardianPhone')}</th><th>${t('bought')}</th><th>${t('used')}</th><th>${t('left')}</th><th>${t('consent')}</th><th class="noprint"></th></tr>
  ${db.students.map(x=>{const b=studentBalance(x.id);return`<tr><td>${code(x.id)}</td><td><b>${esc(x.name)}</b></td><td>${esc(x.grade)}${x.stream?' · '+t(x.stream):''}</td><td>${esc(x.curriculum)}</td><td>${esc(x.guardian)}</td><td>${ltr(x.guardianPhone)}</td>
  <td>${num(+x.hoursPurchased||0)} ${t('hr')}</td><td>${fmtH(b.used)}</td><td class="${b.left<=120?'bad':'good'}"><b>${fmtH(b.left)}</b></td><td>${x.consent?'✔':'<span class="bad">✘</span>'}</td>
  <td class="noprint"><button class="btn sm lt ${E}" onclick="editStudent('${x.id}')">${t('edit')}</button> <button class="btn sm lt ${E}" onclick="topUp('${x.id}')">${t('topUp')}</button> <button class="btn sm lt ${E}" onclick="awardDlg('${x.id}')">${t('awardBtn')}</button> <button class="btn sm lt" onclick="personReport('S','${x.id}')">${t('parentReport')}</button> <button class="btn sm lt ${E}" onclick="${(x.plans||[]).length?`editPlan('${x.id}','${x.plans[0].id}')`:`editPlan('${x.id}')`}">📘 ${t('coursePlan')}${(x.plans||[]).length?' ('+planStats(x,x.plans[0]).pct+'%)':''}</button></td></tr>`}).join('')}</table></div></div>`;
}
const SF=['name','gradeNo','stream','curriculum','school','dob','guardian','guardianPhone','email','hoursPurchased','consent','pin','active','notes'];
function editStudent(id){
  if(isViewer())return;const x=id?S(id):{name:'',grade:'',curriculum:'',school:'',dob:'',guardian:'',guardianPhone:'',email:'',hoursPurchased:0,consent:'',pin:String(Math.floor(1000+Math.random()*9000)),active:true,notes:''};
  openDlg(id?t('edit')+' '+id:t('newStudent'),`<div class="grid2"><label>${t('name')}<input id="st_name" value="${esc(x.name)}"></label><label>${t('grade')}<select id="st_gradeNo">${gradeOpts(x.gradeNo||gradeNoOf(x.grade))}</select></label>
  <label>${t('curriculum')}<input id="st_curriculum" value="${esc(x.curriculum)}"></label><label>${t('stream')} <span class="muted">(${t('streamNote')})</span><select id="st_stream"><option value="">—</option>${STREAMS.map(k=>`<option value="${k}" ${x.stream===k?'selected':''}>${t(k)}</option>`).join('')}</select></label><label>${t('school')}<input id="st_school" value="${esc(x.school)}"></label>
  <label>${t('dob')}<input type="date" id="st_dob" value="${esc(x.dob)}"></label><label>${t('guardian')}<input id="st_guardian" value="${esc(x.guardian)}"></label>
  <label>${t('guardianPhone')}<input id="st_guardianPhone" dir="ltr" value="${esc(x.guardianPhone)}"></label><label>${t('email')}<input id="st_email" dir="ltr" value="${esc(x.email)}"></label>
  <label>${t('bought')}<input type="number" id="st_hoursPurchased" value="${esc(x.hoursPurchased)}"></label><label>${t('pinChange')}<input id="st_pin" dir="ltr" value="${esc(x.pin)}"></label>
  <label class="full">${t('consent')}<input id="st_consent" value="${esc(x.consent)}"></label>
  <label class="chk"><input type="checkbox" id="st_active" ${x.active!==false?'checked':''}> ${t('active')}</label><label class="full">${t('notes')}<textarea id="st_notes">${esc(x.notes)}</textarea></label></div>`,
  [[t('save'),'',()=>{const n={};SF.forEach(k=>n[k]=val('st_'+k));n.gradeNo=+n.gradeNo||0;n.grade=gradeLabel(n.gradeNo);if(!n.name)return;if(id)Object.assign(x,n);else db.students.push({id:nextId('S'),...n,createdAt:new Date().toISOString()});save();closeDlg();render()}],
   ...(id?[[t('del'),'red',()=>{if(db.sessions.some(s=>s.studentId===id)){alert(x.name+' '+t('hasSessions'));return}if(confirm(t('confirmDel'))){db.students=db.students.filter(y=>y.id!==id);save();closeDlg();render()}}]]:[]),[t('cancel'),'lt',closeDlg]]);
}
function topUp(id){recordPayment(id)}

/* ---------- person report ---------- */
function personReport(type,id){
  const p=type==='T'?T(id):S(id),l=db.sessions.filter(s=>(type==='T'?s.teacherId:s.studentId)===id).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const c=k=>l.filter(s=>s.status===k).length,mins=l.reduce((a,s)=>a+(type==='T'?payMin(s):usedMin(s)),0),b=type==='S'?studentBalance(id):null;
  openDlg((type==='T'?t('statement'):t('parentReport'))+' — '+p.name+' ('+id+')',`<p>${['done','student_absent','teacher_absent','cancelled','scheduled'].map(k=>t(k)+': <b>'+c(k)+'</b>').join(' · ')}<br>
  ${t('hours')}: <b>${fmtH(mins)}</b>${b?` · ${t('left')}: <b class="${b.left<=120?'bad':'good'}">${fmtH(b.left)}</b>`:` · ${t('due')}: <b>${num(mins/60*(+p.rate||0))}</b> AED`}</p>
  <div class="tw"><table><tr><th>${t('date')}</th><th>${t('time')}</th><th>${type==='T'?t('studentL'):t('teacherL')}</th><th>${t('subject')}</th><th>${t('status')}</th><th>${t('topic')}</th><th>${t('notes')}</th></tr>
  ${l.map(s=>`<tr><td>${ltr(s.date)}</td><td>${ltr(s.time)}</td><td>${esc(type==='T'?S(s.studentId)?.name:T(s.teacherId)?.name)}</td><td>${esc(s.subject)}</td><td>${stBadge(s.status)}</td><td class="wrapc">${esc(s.topic)}</td><td class="wrapc">${esc(s.notes)}</td></tr>`).join('')}</table></div>`,
  [[t('print'),'',()=>{const w=window.open('','_blank');w.document.write(`<html lang="${LANG}" dir="${LANG==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><title>${esc(p.name)}</title><link rel="stylesheet" href="assets/style.css"><link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Inter:wght@400;600&family=Playfair+Display:wght@700&display=swap" rel="stylesheet"></head><body style="padding:24px"><h1>${t('brand')} — ${esc($('#dlgT').textContent)}</h1>${$('#dlgB').innerHTML}<p class="muted">${todayISO()}</p></body></html>`);w.document.close();setTimeout(()=>w.print(),800)}],[t('close'),'lt',closeDlg]]);
}

/* ---------- requests (trial leads + reschedules) ---------- */
function requests(){
  const L=[...db.leads].reverse(),R=[...db.requests].reverse();
  const st=x=>x.status==='new'?`<span class="st st-student_absent">${t('newReq')}</span>`:`<span class="st st-done">${t('handled')}</span>`;
  const btn=(k,id,x)=>x.status==='new'?`<button class="btn sm ${E}" onclick="handle('${k}','${id}')">${t('markHandled')}</button>`:'';
  const wa=p=>p&&p.replace(/\D/g,'').length>6?` <a class="btn sm wa" href="https://wa.me/${p.replace(/\D/g,'')}" target="_blank" rel="noopener">WhatsApp</a>`:'';
  $('#view').innerHTML=`<div class="card"><h2>${t('leads')} (${L.filter(x=>x.status==='new').length})</h2>${L.length?`<div class="tw"><table><tr><th>${t('date')}</th><th>${t('yourName')}</th><th>${t('studentName')}</th><th>${t('phone')}</th><th>${t('grade')}</th><th>${t('curriculum')}</th><th>${t('subject')}</th><th>${t('teacherL')}</th><th>${t('prefTime')}</th><th>${t('status')}</th><th></th></tr>
  ${L.map(x=>`<tr><td>${ltr(x.date)}</td><td>${esc(x.parent)}</td><td>${esc(x.student)}</td><td>${ltr(x.phone)}</td><td>${esc(x.grade)}${x.stream?' · '+t(x.stream):''}</td><td>${esc(x.curriculum)}</td><td>${esc(x.subject)}${x.type==='group'?' <span class="gtag">'+t('groupTag')+' '+esc(G(x.groupId)?.name||'')+'</span>':''}</td><td>${esc(T(x.teacherId)?.name||'—')}</td><td>${esc(x.time)}${x.mode?' <span class="st '+(x.mode==='confirmed'?'st-done':'st-student_absent')+'">'+t(x.mode==='confirmed'?'confirmedSlot':x.mode==='waitlist'?'waitlist':'needsCoord')+'</span>':''}</td><td>${st(x)}</td><td>${btn('leads',x.id,x)}${wa(x.phone)}</td></tr>`).join('')}</table></div>`:`<p class="muted">${t('noReqs')}</p>`}</div>
  <div class="card"><h2>${t('reschedReqs')} (${R.filter(x=>x.status==='new').length})</h2>${R.length?`<div class="tw"><table><tr><th>${t('date')}</th><th>${t('codeH')}</th><th>${t('studentL')}</th><th>${t('teacherL')}</th><th>${t('notes')}</th><th>${t('status')}</th><th></th></tr>
  ${R.map(x=>{const se=db.sessions.find(y=>y.id===x.sessionId);return`<tr><td>${ltr(x.date.slice(0,16).replace('T',' '))}</td><td>${code(x.sessionId)}</td><td>${esc(S(x.studentId)?.name)}</td><td>${esc(T(x.teacherId)?.name)}</td><td class="wrapc">${esc(x.text)} <span class="${x.hoursBefore<12?'bad':'muted'}">(${x.hoursBefore} ${t('hr')})</span></td><td>${st(x)}</td><td>${btn('requests',x.id,x)}${se?` <button class="btn sm lt ${E}" onclick="editSession('${se.id}')">${t('edit')}</button>`:''}</td></tr>`}).join('')}</table></div>`:`<p class="muted">${t('noReqs')}</p>`}</div>`;
}
function handle(k,id){if(isViewer())return;const x=db[k].find(y=>y.id===id);x.status='handled';x.handledBy=auth.user;save();render()}

/* ---------- reports ---------- */
let rm=todayISO().slice(0,7);
function reports(){
  const l=db.sessions.filter(s=>s.date.startsWith(rm));
  const tr=db.teachers.map(x=>{const q=l.filter(s=>s.teacherId===x.id),m=q.reduce((a,s)=>a+payMin(s),0);return{x,n:q.length,d:q.filter(s=>s.status==='done').length,ta:q.filter(s=>s.status==='teacher_absent').length,sa:q.filter(s=>s.status==='student_absent').length,m,pay:m/60*(+x.rate||0)}}).filter(r=>r.n);
  const sr=db.students.map(x=>{const q=l.filter(s=>s.studentId===x.id);return{x,n:q.length,d:q.filter(s=>s.status==='done').length,sa:q.filter(s=>s.status==='student_absent').length,m:q.reduce((a,s)=>a+usedMin(s),0),bal:studentBalance(x.id).left}}).filter(r=>r.n);
  const pay=tr.reduce((a,r)=>a+r.pay,0),tm=tr.reduce((a,r)=>a+r.m,0);
  $('#view').innerHTML=`<div class="card"><h2>${t('reports')}</h2><div class="row noprint"><label>${t('month')}<input type="month" id="r_m" value="${rm}"></label><button class="btn lt" onclick="print()">${t('print')}</button><button class="btn lt" onclick="exportReport()">${t('exportCsv')}</button></div>
  <div class="kpis"><div><b>${l.length}</b><span>${t('recorded')}</span></div><div><b>${l.filter(s=>s.status==='done').length}</b><span>${t('doneCount')}</span></div><div><b>${fmtH(tm)}</b><span>${t('teachHours')}</span></div><div><b>${num(pay)}</b><span>${t('payouts')}</span></div><div><b class="bad">${l.filter(s=>s.status==='teacher_absent').length}</b><span>${t('tAbs')}</span></div><div><b class="bad">${l.filter(s=>s.status==='student_absent').length}</b><span>${t('sAbs')}</span></div></div>
  <h3>${t('teachers')}</h3><div class="tw"><table><tr><th>${t('codeH')}</th><th>${t('teacherL')}</th><th>${t('count')}</th><th>${t('doneCount')}</th><th>${t('markTA')}</th><th>${t('markSA')}</th><th>${t('hours')}</th><th>${t('rate')}</th><th>${t('due')}</th></tr>
  ${tr.map(r=>`<tr><td>${code(r.x.id)}</td><td>${esc(r.x.name)}</td><td>${r.n}</td><td>${r.d}</td><td class="${r.ta?'bad':''}">${r.ta}</td><td>${r.sa}</td><td>${fmtH(r.m)}</td><td>${num(+r.x.rate||0)}</td><td><b>${num(r.pay)}</b></td></tr>`).join('')}</table></div>
  <h3>${t('students')}</h3><div class="tw"><table><tr><th>${t('codeH')}</th><th>${t('studentL')}</th><th>${t('count')}</th><th>${t('attended')}</th><th>${t('absent')}</th><th>${t('attRate')}</th><th>${t('hours')}</th><th>${t('balNow')}</th></tr>
  ${sr.map(r=>{const h=r.d+r.sa,p=h?Math.round(r.d/h*100):0;return`<tr><td>${code(r.x.id)}</td><td>${esc(r.x.name)}</td><td>${r.n}</td><td>${r.d}</td><td>${r.sa}</td><td class="${p<80?'bad':'good'}">${h?p+'%':'—'}</td><td>${fmtH(r.m)}</td><td class="${r.bal<=120?'bad':''}">${fmtH(r.bal)}</td></tr>`}).join('')}</table></div>
  <p class="muted">${t('payNote')}</p></div>`;
  $('#r_m').onchange=e=>{rm=e.target.value;render()};window._rep={tr,sr};
}
function exportReport(){const{tr,sr}=window._rep;download('madarek-report-'+rm+'.csv',csv([[t('reports'),rm],[],[t('codeH'),t('teacherL'),t('count'),t('doneCount'),t('markTA'),t('markSA'),t('hours'),t('rate'),t('due')]].concat(tr.map(r=>[r.x.id,r.x.name,r.n,r.d,r.ta,r.sa,(r.m/60).toFixed(1),r.x.rate,Math.round(r.pay)])).concat([[],[t('codeH'),t('studentL'),t('count'),t('attended'),t('absent'),t('hours'),t('balNow')]]).concat(sr.map(r=>[r.x.id,r.x.name,r.n,r.d,r.sa,(r.m/60).toFixed(1),(r.bal/60).toFixed(1)]))),'text/csv')}


/* ---------- payments & weekly tutor statement (v1.6.0) ---------- */
let pw=weekStart(todayISO());{const d=new Date(pw+'T00:00');d.setDate(d.getDate()-7);pw=iso(d)} // default: last full week
const pkgLabel=k=>k?`${esc(k.name)} · ${k.hours} ${t('hoursWord')} · ${num(k.price)} AED`:'';
const payStatus=p=>`<span class="st ${p.status==='confirmed'?'st-done':p.status==='pending'?'st-student_absent':'st-teacher_absent'}">${t(p.status)}</span>`;
function payments(){
  const pend=db.payments.filter(p=>p.status==='pending'),all=[...db.payments].reverse();
  const totalIn=db.payments.filter(p=>p.status==='confirmed').reduce((a,p)=>a+ +p.amount,0);
  const we=new Date(pw+'T00:00');we.setDate(we.getDate()+6);
  const rows=db.teachers.map(x=>{const l=db.sessions.filter(s=>s.teacherId===x.id&&inWeek(s,pw));const d=teacherDue(x.id,pw);const po=db.payouts.find(o=>o.teacherId===x.id&&o.week===pw);
    return{x,n:l.filter(s=>s.status==='done').length,sa:l.filter(s=>s.status==='student_absent').length,ta:l.filter(s=>s.status==='teacher_absent').length,...d,po}}).filter(r=>r.n||r.sa||r.ta);
  const due=rows.reduce((a,r)=>a+r.amt,0);window._wk=rows;
  const tr=p=>{const st=S(p.studentId);return`<tr><td>${code(p.id)}</td><td>${ltr(p.date)}</td><td>${code(p.studentId)} ${esc(st?st.name:'')}</td><td>${p.hours} ${t('hr')}</td><td><b>${num(p.amount)}</b></td><td>${t(p.method)}</td><td>${ltr(p.ref||'')}</td><td>${payStatus(p)}</td>
    <td class="noprint">${p.status==='pending'?`<button class="btn sm ${E}" onclick="setPay('${p.id}','confirmed')">${t('confirm')}</button> <button class="btn sm lt ${E}" onclick="setPay('${p.id}','rejected')">${t('reject')}</button>`:''}</td></tr>`};
  const head=`<tr><th>${t('codeH')}</th><th>${t('date')}</th><th>${t('studentL')}</th><th>${t('hours')}</th><th>${t('amount')}</th><th>${t('method')}</th><th>${t('ref')}</th><th>${t('status')}</th><th class="noprint"></th></tr>`;
  $('#view').innerHTML=`<div class="kpis"><div><b>${num(totalIn)}</b><span>${t('totalIn')} (AED)</span></div><div><b class="${pend.length?'bad':''}">${pend.length}</b><span>${t('pendingPays')}</span></div><div><b>${num(due)}</b><span>${t('totalDue')} — ${t('weeklyStatement')}</span></div></div>
  <div class="card"><h2>${t('pendingPays')} (${pend.length})</h2><div class="row noprint"><button class="btn ${E}" onclick="recordPayment()">+ ${t('recordPayment')}</button></div>${pend.length?`<div class="tw"><table>${head}${pend.map(tr).join('')}</table></div>`:`<p class="muted">${t('noReqs')}</p>`}</div>
  <div class="card"><h2>${t('weeklyStatement')}</h2><div class="row noprint"><label>${t('weekOf')}<input type="date" id="pw" value="${pw}"></label><span class="muted">${ltr(pw)} → ${ltr(iso(we))}</span><button class="btn lt" onclick="exportWeek()">${t('exportCsv')}</button><button class="btn lt" onclick="print()">${t('print')}</button></div>
  <div class="tw"><table><tr><th>${t('codeH')}</th><th>${t('teacherL')}</th><th>${t('doneCount')}</th><th>${t('markSA')}</th><th>${t('markTA')}</th><th>${t('hours')}</th><th>${t('rate')}</th><th>${t('due')}</th><th>${t('status')}</th></tr>
  ${rows.map(r=>`<tr><td>${code(r.x.id)}</td><td>${esc(r.x.name)}</td><td>${r.n}</td><td>${r.sa}</td><td class="${r.ta?'bad':''}">${r.ta}</td><td>${fmtH(r.m)}</td><td>${num(+r.x.rate||0)}</td><td><b>${num(r.amt)}</b></td>
  <td>${r.po?`<span class="st st-done">${t('paidOn')} ${ltr(r.po.date)}</span>`:`<button class="btn sm ${E}" onclick="markPaid('${r.x.id}',${Math.round(r.amt)})">${t('markPaid')}</button><span class="viewer-only muted">${t('unpaid')}</span>`}</td></tr>`).join('')}
  <tr><td></td><td><b>${t('totalDue')}</b></td><td colspan="5"></td><td><b>${num(due)}</b></td><td></td></tr></table></div><p class="muted">${t('payNoteW')} ${t('saTeacherPct')}: ${db.settings.saTeacherPct}%</p></div>
  <div class="card"><h2>${t('payLog')} (${all.length})</h2><div class="tw"><table>${head}${all.map(tr).join('')}</table></div></div>`;
  $('#pw').onchange=e=>{pw=weekStart(e.target.value);render()};
}
function setPay(id,st){if(isViewer())return;const p=db.payments.find(x=>x.id===id);p.status=st;p.handledBy=auth.user;p.handledAt=todayISO();if(st==='confirmed')applyPayment(p);save();render()}
function markPaid(tid,amt){if(isViewer())return;db.payouts.push({teacherId:tid,week:pw,amount:amt,date:todayISO(),by:auth.user});save();render()}
function exportWeek(){download('madarek-tutor-statement-'+pw+'.csv',csv([[t('weeklyStatement'),pw],[],[t('codeH'),t('teacherL'),t('doneCount'),t('markSA'),t('markTA'),t('hours'),t('rate'),t('due'),t('status')]].concat(window._wk.map(r=>[r.x.id,r.x.name,r.n,r.sa,r.ta,(r.m/60).toFixed(1),r.x.rate,Math.round(r.amt),r.po?t('paidOn')+' '+r.po.date:t('unpaid')]))),'text/csv')}
function recordPayment(sid){if(isViewer())return;const ks=db.settings.packages;
  openDlg(t('recordPayment'),`<div class="grid2"><label>${t('studentL')}<select id="rp_s">${opts(db.students,sid)}</select></label><label>${t('choosePkg')}<select id="rp_k"><option value="">—</option>${ks.map(k=>`<option value="${k.id}">${pkgLabel(k)}</option>`).join('')}</select></label>
  <label>${t('hours')}<input type="number" id="rp_h" value="10"></label><label>${t('amount')} (AED)<input type="number" id="rp_a" value="0"></label>
  <label>${t('method')}<select id="rp_m"><option value="card">${t('card')}</option><option value="bank">${t('bank')}</option><option value="cash">${t('cash')}</option></select></label><label>${t('ref')}<input id="rp_r" dir="ltr"></label></div>`,
  [[t('save'),'',()=>{const p={id:nextPay(),studentId:val('rp_s'),pkg:val('rp_k'),hours:+val('rp_h')||0,amount:+val('rp_a')||0,method:val('rp_m'),ref:val('rp_r'),status:'confirmed',date:todayISO(),by:auth.user};if(!p.hours)return;db.payments.push(p);applyPayment(p);save();closeDlg();render()}],[t('cancel'),'lt',closeDlg]]);
  $('#rp_k').onchange=e=>{const k=ks.find(x=>x.id===e.target.value);if(k){const n=k.inst||1;$('#rp_h').value=Math.round(k.hours/n*10)/10;$('#rp_a').value=Math.round(k.price/n)}};
}
function savePaySettings(){db.settings.payLink=val('plink');db.settings.bank={name:val('bk_n'),holder:val('bk_h'),iban:val('bk_i')};db.settings.packages.forEach((k,i)=>{k.name=val('kn'+i);k.hours=+val('kh'+i)||0;k.price=+val('kp'+i)||0;k.weeks=+val('kw'+i)||0;k.type=val('kt'+i);k.inst=Math.max(1,+val('ki'+i)||1)});save();alert(t('saved'))}

/* ---------- settings (manager only) ---------- */
function settings(){
  if(isViewer()){view='dash';return render()}
  const last=localStorage.getItem(KEY+'_saved');
  $('#view').innerHTML=`<div class="card"><h2>${t('backup')}</h2><div class="alert am">${t('backupWarn')}</div>
  <p class="muted">${t('lastSave')}: ${last?ltr(last.slice(0,16).replace('T',' ')):'—'} · ${db.teachers.length} ${t('teachers')} · ${db.students.length} ${t('students')} · ${db.sessions.length} ${t('count')}</p>
  <div class="row"><button class="btn" onclick="download('madarek-backup-'+todayISO()+'.json',JSON.stringify(db,null,1),'application/json')">${t('download')}</button><label class="btn lt" style="flex-direction:row;color:var(--teal)">${t('restore')}<input type="file" accept=".json" id="imp" class="hide"></label></div></div>
  <div class="card"><h2>${t('policy')}</h2><label class="chk"><input type="checkbox" id="chg" ${db.settings.chargeAbsent?'checked':''}> ${t('chargeAbsent')}</label><div class="row" style="margin-top:10px"><label>${t('saTeacherPct')}<input type="number" min="0" max="100" id="sapct" value="${esc(db.settings.saTeacherPct)}" style="width:120px"></label></div></div>
  <div class="card"><h2>${t('groupSet')} · ${t('awardsSet')}</h2><div class="row"><label>${t('groupHourFactor')}<input type="number" step="0.05" min="0.1" max="1" id="ghf" value="${db.settings.groupHourFactor}" style="width:110px"></label><label>${t('groupPayFactor')}<input type="number" step="0.1" min="1" max="5" id="gpf" value="${db.settings.groupPayFactor}" style="width:110px"></label><label>${t('awardCap')}<input type="number" min="0" id="awc" value="${db.settings.awardCap}" style="width:110px"></label>
  <button class="btn" onclick="db.settings.groupHourFactor=+val('ghf')||0.5;db.settings.groupPayFactor=+val('gpf')||1.5;db.settings.awardCap=+val('awc')||0;save();alert(t('saved'))">${t('save')}</button></div><p class="muted">${t('awardUsed')}: <b>${awardHoursMonth(todayISO().slice(0,7))}</b> / ${db.settings.awardCap} ${t('hr')}</p></div>
  <div class="card"><h2>${t('payments')}</h2><div class="grid2"><label class="full">${t('payLink')}<input id="plink" dir="ltr" value="${esc(db.settings.payLink||'')}" placeholder="https://"></label>
  <label>${t('bankName')}<input id="bk_n" value="${esc(db.settings.bank.name)}"></label><label>${t('accHolder')}<input id="bk_h" value="${esc(db.settings.bank.holder)}"></label><label class="full">${t('iban')}<input id="bk_i" dir="ltr" value="${esc(db.settings.bank.iban)}" placeholder="AE00 0000 0000 0000 0000 000"></label></div>
  <h3>${t('packages')}</h3><div class="tw"><table><tr><th>${t('pkgName')}</th><th>${t('hours')}</th><th>${t('price')}</th><th>${t('validWeeks')}</th><th>${t('type')}</th><th>${t('installments')}</th><th></th></tr>
  ${db.settings.packages.map((k,i)=>`<tr><td><input id="kn${i}" value="${esc(k.name)}" style="min-width:220px"></td><td><input type="number" id="kh${i}" value="${k.hours}" style="width:80px"></td><td><input type="number" id="kp${i}" value="${k.price}" style="width:100px"></td><td><input type="number" id="kw${i}" value="${k.weeks}" style="width:80px"></td><td><select id="kt${i}">${['single','pack','sub','course'].map(x=>`<option value="${x}" ${k.type===x?'selected':''}>${t(x)}</option>`).join('')}</select></td><td><input type="number" min="1" id="ki${i}" value="${k.inst||1}" style="width:70px"></td><td><button class="btn sm red" onclick="db.settings.packages.splice(${i},1);save();render()">✕</button></td></tr>`).join('')}</table></div>
  <div class="row"><button class="btn lt" onclick="db.settings.packages.push({id:'K'+Date.now(),type:'pack',name:'',hours:10,price:0,weeks:6,inst:1});render()">+ ${t('packages')}</button><button class="btn" onclick="savePaySettings()">${t('save')}</button></div></div>
  <div class="card"><h2>${t('contact')}</h2><div class="row"><label>${t('waNumber')}<input id="wa" dir="ltr" value="${esc(db.settings.whatsapp||'')}" placeholder="9715XXXXXXXX"></label><button class="btn" onclick="db.settings.whatsapp=val('wa').replace(/\\D/g,'');save();alert(t('saved'))">${t('save')}</button></div></div>
  <div class="card"><h2>${t('rooms')} (${db.settings.rooms.length})</h2><p class="muted">${t('roomsNote')}</p><div class="tw"><table><tr><th>${t('roomName')}</th><th>${t('roomLink')}</th><th></th></tr>
  ${db.settings.rooms.map((r,i)=>`<tr><td><input id="rn${i}" value="${esc(r.name)}"></td><td><input id="rl${i}" dir="ltr" value="${esc(r.link)}" placeholder="https://zoom.us/j/…?pwd=…" style="min-width:320px"></td><td><button class="btn sm red" onclick="if(db.sessions.some(x=>x.roomId==='${r.id}'&&x.status==='scheduled')){alert('${t('hasSessions')}');return}db.settings.rooms.splice(${i},1);save();render()">✕</button></td></tr>`).join('')}</table></div>
  <div class="row"><button class="btn lt" onclick="db.settings.rooms.push({id:'R'+Date.now(),name:'${LANG==='ar'?'غرفة':'Room'} '+(db.settings.rooms.length+1),link:''});save();render()">${t('addRoom')}</button><button class="btn" onclick="db.settings.rooms.forEach((r,i)=>{r.name=val('rn'+i)||r.name;r.link=val('rl'+i)});save();alert(t('saved'))">${t('save')}</button></div></div>
  <div class="card"><h2>${t('accounts')}</h2><div class="tw"><table><tr><th>${t('username')}</th><th>${t('password')}</th><th>${t('status')}</th><th>${t('name')}</th></tr>
  ${db.settings.users.map((u,i)=>`<tr><td>${ltr(u.user)}</td><td><input id="pw${i}" dir="ltr" value="${esc(u.pass)}"></td><td>${t(u.role)}</td><td><input id="nm${i}" value="${esc(u.name)}"></td></tr>`).join('')}</table></div><button class="btn" onclick="saveUsers()">${t('save')}</button></div>
  <div class="card"><h2>${t('demoData')}</h2><div class="row"><button class="btn lt" onclick="if(confirm('${t('loadDemo')}?')){seed();render()}">${t('loadDemo')}</button><button class="btn red" onclick="if(confirm(t('wipeQ'))&&confirm(t('confirmDel'))){const u=db.settings.users;db=blank();db.settings.users=u;save();render()}">${t('wipe')}</button></div></div>`;
  $('#chg').onchange=e=>{db.settings.chargeAbsent=e.target.checked;save()};$('#sapct').onchange=e=>{db.settings.saTeacherPct=Math.max(0,Math.min(100,+e.target.value||0));save()};
  $('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(x=>{try{const d=JSON.parse(x);if(!d.teachers||!d.sessions)throw 0;if(confirm(t('replaceQ'))){db=Object.assign(blank(),d);save();render()}}catch(_){alert(t('invalidFile'))}})};
}
function saveUsers(){db.settings.users.forEach((u,i)=>{u.pass=val('pw'+i)||u.pass;u.name=val('nm'+i)||u.name});save();alert(t('saved'))}

history.replaceState({v:view},'');
window.addEventListener('popstate',e=>{view=(e.state&&e.state.v)||'dash';render()});
render();

/* ---------- group classes (v1.11.0) ---------- */
function groups(){
  $('#view').innerHTML=`<div class="card"><h2>${t('groups')} (${db.groups.length})</h2><p class="muted">${t('groupNote')} (${db.settings.groupHourFactor} ${t('hr')} · ×${db.settings.groupPayFactor})</p><div class="row noprint"><button class="btn ${E}" onclick="editGroup()">${t('newGroup')}</button></div>
  <div class="tw"><table><tr><th>${t('codeH')}</th><th>${t('groupName')}</th><th>${t('teacherL')}</th><th>${t('grade')}</th><th>${t('weekly')}</th><th>${t('seats')}</th><th>${t('members')}</th><th class="noprint"></th></tr>
  ${db.groups.map(g=>`<tr><td>${code(g.id)}</td><td><b>${esc(g.name)}</b><br><span class="muted">${esc(g.subject)}</span></td><td>${esc(T(g.teacherId)?.name||'—')}</td><td>${gradeLabel(g.gradeNo)}${g.stream?' · '+t(g.stream):''}</td><td>${DAYS[LANG][g.day]} ${ltr(g.time)} · ${g.duration}′</td>
  <td class="${groupTaken(g)>=g.cap?'bad':'good'}"><b>${groupTaken(g)}/${g.cap}</b></td><td class="wrapc">${(g.studentIds||[]).map(id=>esc(S(id)?.name||id)).join('، ')||'—'}</td>
  <td class="noprint"><button class="btn sm lt ${E}" onclick="editGroup('${g.id}')">${t('edit')}</button> <button class="btn sm ${E}" onclick="schedGroup('${g.id}')">${t('schedGroup')}</button></td></tr>`).join('')}</table></div></div>`;
}
function editGroup(id){if(isViewer())return;const g=id?G(id):{name:'',teacherId:'',subject:'',curriculum:'وزارة',gradeNo:10,stream:'',cap:6,day:6,time:'11:00',duration:90,studentIds:[],open:true};
  openDlg(id?t('edit')+' '+id:t('newGroup'),`<div class="grid2"><label class="full">${t('groupName')}<input id="g_n" value="${esc(g.name)}"></label>
  <label>${t('teacherL')}<select id="g_t">${opts(db.teachers,g.teacherId)}</select></label><label>${t('subject')}<input id="g_s" value="${esc(g.subject)}"></label>
  <label>${t('curriculum')}<select id="g_c">${['وزارة','بريطاني','أمريكي','IB','exam'].map(c=>`<option ${g.curriculum===c?'selected':''}>${c}</option>`).join('')}</select></label>
  <label>${t('grade')}<select id="g_g">${gradeOpts(g.gradeNo)}</select></label><label>${t('stream')}<select id="g_st"><option value="">—</option>${STREAMS.map(k=>`<option value="${k}" ${g.stream===k?'selected':''}>${t(k)}</option>`).join('')}</select></label>
  <label>${t('cap')}<input type="number" min="2" max="30" id="g_cap" value="${g.cap}"></label><label>${t('weekly')}<select id="g_d">${DAYS[LANG].map((d,i)=>`<option value="${i}" ${+g.day===i?'selected':''}>${d}</option>`).join('')}</select></label>
  <label>${t('startTime')}<input type="time" id="g_tm" value="${g.time}"></label><label>${t('durMin')}<input type="number" step="15" id="g_du" value="${g.duration}"></label>
  <label class="chk"><input type="checkbox" id="g_o" ${g.open!==false?'checked':''}> ${t('active')}</label>
  <div class="full"><b>${t('members')}</b><div style="display:flex;flex-wrap:wrap;gap:12px">${db.students.filter(x=>x.active!==false).map(x=>`<label class="chk"><input type="checkbox" class="g_m" value="${x.id}" ${(g.studentIds||[]).includes(x.id)?'checked':''}> ${esc(x.name)} <span class="muted">${esc(x.grade||'')}</span></label>`).join('')}</div></div></div><div class="warnbox" id="g_w"></div>`,
  [[t('save'),'',()=>{const n={name:val('g_n'),teacherId:val('g_t'),subject:val('g_s'),curriculum:val('g_c'),gradeNo:+val('g_g')||0,stream:val('g_st'),cap:+val('g_cap')||6,day:+val('g_d'),time:val('g_tm'),duration:+val('g_du')||60,open:val('g_o'),studentIds:[...document.querySelectorAll('.g_m:checked')].map(e=>e.value)};
     if(!n.name)return;if(n.studentIds.length>n.cap){const w=$('#g_w');w.style.display='block';w.textContent=t('overCap');return}
     if(id)Object.assign(g,n);else db.groups.push({id:'G-'+String(db.groups.length+1).padStart(3,'0'),...n});save();closeDlg();render()}],
   ...(id?[[t('del'),'red',()=>{if(db.sessions.some(x=>x.groupId===id)){alert(t('hasSessions'));return}if(confirm(t('confirmDel'))){db.groups=db.groups.filter(x=>x.id!==id);save();closeDlg();render()}}]]:[]),[t('cancel'),'lt',closeDlg]]);
}
function nextDow(d){const x=new Date();x.setDate(x.getDate()+((d-x.getDay()+7)%7||7));return iso(x)}
function schedGroup(id){if(isViewer())return;const g=G(id);if(!(g.studentIds||[]).length){alert(t('members')+': 0');return}
  openDlg(t('schedGroup')+' — '+g.name,`<div class="grid2"><label>${t('date')}<input type="date" id="sg_d" value="${nextDow(g.day)}"></label><label>${t('repeat')}<input type="number" min="1" max="20" id="sg_r" value="4"></label></div><p class="muted">${g.studentIds.length} ${t('students')} · ${g.time} · ${g.duration}′</p><div class="warnbox" id="sg_w"></div>`,
  [[t('save'),'',()=>{const reps=Math.max(1,+val('sg_r')||1);const made=[];
    for(let i=0;i<reps;i++){const d=new Date(val('sg_d')+'T00:00');d.setDate(d.getDate()+7*i);const base={date:iso(d),time:g.time,duration:g.duration};const r=freeRoom(base);if(!r){const w=$('#sg_w');w.style.display='block';w.textContent=t('noRoomFree')+' ('+base.date+')';return}
      const gkey=g.id+'@'+base.date+'T'+g.time;g.studentIds.forEach((sid,k)=>made.push({id:'',teacherId:g.teacherId,studentId:sid,subject:g.subject,topic:'',notes:'',link:'',status:'scheduled',...base,roomId:r.id,groupId:g.id,gkey,glead:k===0}))}
    made.forEach(m=>db.sessions.push({...m,id:nextId('L'),teacherIn:false,studentIn:false,actualMin:'',createdAt:new Date().toISOString(),createdBy:auth.user}));save();closeDlg();view='sessions';render()}],[t('cancel'),'lt',closeDlg]]);
}
/* ---------- excellence award (free lessons) ---------- */
function awardDlg(sid){if(isViewer())return;const x=S(sid),m=todayISO().slice(0,7),used=awardHoursMonth(m),cap=+db.settings.awardCap||0;
  openDlg(t('awardT')+' — '+x.name,`<div class="grid2"><label>${t('hours')}<input type="number" min="1" id="aw_h" value="2"></label><label class="full">${t('awardReason')}<input id="aw_r"></label></div><p class="muted">${t('awardUsed')}: <b>${used}</b> / ${cap} ${t('hr')}</p><div class="warnbox" id="aw_w"></div>`,
  [[t('save'),'gold',()=>{const h=+val('aw_h')||0;if(!h||!val('aw_r'))return;if(used+h>cap){const w=$('#aw_w');w.style.display='block';w.textContent=t('awardOver');return}
    const p={id:nextPay(),studentId:sid,pkg:'',hours:h,amount:0,method:'award',ref:val('aw_r'),status:'confirmed',date:todayISO(),by:auth.user};db.payments.push(p);applyPayment(p);save();closeDlg();render()}],[t('cancel'),'lt',closeDlg]]);
}

/* ---------- ideas index + changelog inside admin (v1.11.1) ---------- */
let IDX={ideas:null,log:null},idxF='',idxQ='',idxTab='ideas';
const mdInline=x=>esc(x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[\w./-]+)\)/g,(m,tx,u)=>/^https?:/.test(u)?`<a href="${u}" target="_blank" rel="noopener">${tx}</a>`:`<a href="https://github.com/gido70/madarek-app/blob/main/${u}" target="_blank" rel="noopener">${tx}</a>`);
const mdRows=md=>md.split('\n').filter(l=>/^\|/.test(l)&&!/^\|[\s|:-]+\|$/.test(l)).map(l=>l.replace(/^\||\|$/g,'').split('|').map(c=>c.trim()));
async function loadIdx(){try{const [a,b]=await Promise.all(['IDEAS.md','CHANGELOG.md'].map(f=>fetch(f+'?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'')));IDX={ideas:mdRows(a),log:mdRows(b)}}catch(e){IDX={ideas:[],log:[]}}if(view==='ideas')ideas()}
function ideas(){
  if(!IDX.ideas){$('#view').innerHTML=`<div class="card"><p class="muted">…</p></div>`;loadIdx();return}
  const L=LANG==='ar';const ST=[['',L?'كل الحالات':'All'],['✅',L?'✅ منفّذة':'✅ Done'],['🔜',L?'🔜 مخططة':'🔜 Planned'],['💡',L?'💡 مقترحة':'💡 Suggested'],['❌',L?'❌ مرفوضة':'❌ Rejected'],['📌',L?'📌 معتمدة':'📌 Approved']];
  const [h,...rows]=(idxTab==='ideas'?IDX.ideas:IDX.log)||[[]];
  const q=idxQ.toLowerCase(),list=rows.filter(r=>(!idxF||idxTab!=='ideas'||(r[4]||'').includes(idxF))&&(!q||r.join(' ').toLowerCase().includes(q)));
  const cnt=k=>(IDX.ideas||[]).slice(1).filter(r=>(r[4]||'').includes(k)).length;
  $('#view').innerHTML=`<div class="card"><h2>📒 ${L?'فهرس الأفكار وسجل النسخ':'Ideas index & changelog'}</h2>
  <p class="muted">${L?'يُقرأ مباشرة من ملفات المشروع على GitHub، ويتحدث تلقائياً مع كل نسخة جديدة.':'Read live from the project files on GitHub; updates with every release.'} · v${APP_VERSION}</p>
  <div class="row noprint"><button class="btn ${idxTab==='ideas'?'':'lt'}" onclick="idxTab='ideas';ideas()">💡 ${L?'الأفكار':'Ideas'} (${Math.max(0,(IDX.ideas||[]).length-1)})</button><button class="btn ${idxTab==='log'?'':'lt'}" onclick="idxTab='log';ideas()">🗂 ${L?'سجل النسخ':'Changelog'} (${Math.max(0,(IDX.log||[]).length-1)})</button>
  ${idxTab==='ideas'?`<select onchange="idxF=this.value;ideas()">${ST.map(([v,l])=>`<option value="${v}" ${idxF===v?'selected':''}>${l}${v?' ('+cnt(v)+')':''}</option>`).join('')}</select>`:''}
  <input type="search" placeholder="${L?'بحث…':'Search…'}" value="${esc(idxQ)}" oninput="idxQ=this.value;clearTimeout(window._iq);window._iq=setTimeout(()=>{ideas();const e=document.querySelector('#view input[type=search]');e.focus();e.setSelectionRange(e.value.length,e.value.length)},300)">
  <a class="btn lt" target="_blank" rel="noopener" href="https://github.com/gido70/madarek-app/blob/main/${idxTab==='ideas'?'IDEAS':'CHANGELOG'}.md">GitHub ↗</a></div>
  <div class="tw"><table><tr>${(h||[]).map(c=>`<th>${mdInline(c)}</th>`).join('')}</tr>${(idxTab==='ideas'?[...list].reverse():list).map(r=>`<tr>${r.map((c,i)=>`<td class="${i===2||i===3?'wrapc':''}">${mdInline(c)}</td>`).join('')}</tr>`).join('')}</table></div>
  ${list.length?'':`<p class="muted">—</p>`}</div>`;
}
