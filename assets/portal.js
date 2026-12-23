/* Madarek portals: teacher (own sessions, attendance) and student/parent (schedule, balance, notes) */
'use strict';
const PORTAL=document.body.dataset.portal; // 'teacher' | 'student'
let auth=getAuth();if(auth&&auth.role!==PORTAL)auth=null;
const me=()=>PORTAL==='teacher'?T(auth.id):S(auth.id);

function render(){
  document.body.innerHTML=topbar(auth?`<span class="who">${esc(me()?.name||'')} · ${code(auth.id)}</span><button class="pill" onclick="setAuth(null);location.reload()" data-i18n="logout"></button>`:``)+
   `<div class="banner"><div class="wrap" data-i18n="demoMode"></div></div><main class="app wrap" id="view"></main>`;
  applyLang();
  if(!auth||!me())return loginView();
  PORTAL==='teacher'?teacherView():studentView();
}
function loginView(){
  const title=PORTAL==='teacher'?t('teacherPortal'):t('studentPortal');
  const ex=PORTAL==='teacher'?db.teachers.slice(0,2):db.students.slice(0,2);
  $('#view').innerHTML=`<div class="login"><div class="card"><img class="icon" src="assets/logo.png" alt="Madarek"><h1>${title}</h1>
  <label>${t('code')}<input id="c" dir="ltr" placeholder="${PORTAL==='teacher'?'T-001':'S-001'}" autocomplete="username"></label>
  <label>${t('pin')}<input id="p" type="password" inputmode="numeric" dir="ltr" autocomplete="current-password"></label>
  <div class="err" id="err"></div><button class="btn lg" id="go">${t('enter')}</button>
  ${ex.length?`<div class="demo"><b>${t('demoCreds')}:</b><br>${ex.map(x=>ltr(x.id+' / '+x.pin)+' — '+esc(x.name)).join('<br>')}</div>`:''}</div></div>`;
  const go=()=>{const id=val('c').toUpperCase(),x=PORTAL==='teacher'?T(id):S(id);
    if(!x||x.active===false||String(x.pin)!==$('#p').value){$('#err').textContent=t('badLogin');return}
    auth={role:PORTAL,id};setAuth(auth);render()};
  $('#go').onclick=go;$('#p').onkeydown=e=>{if(e.key==='Enter')go()};
}
function card(s,teacherMode){
  const other=teacherMode?S(s.studentId):T(s.teacherId),future=new Date(s.date+'T'+endTime(s))>new Date();
  return `<div class="sess-card ${s.status}"><div class="when"><b>${dayName(s.date)} ${ltr(s.date.slice(5))}</b>${ltr(s.time+'–'+endTime(s))}</div>
  <div class="what"><b>${esc(s.subject)}</b>${s.gkey?' <span class="gtag">'+t('groupTag')+'</span>':''} · ${esc(other?.name||'')} ${code(other?.id||'')}<br>${stBadge(s.status)}${isOverdue(s)?' <span class="st st-teacher_absent">'+t('pendingRec')+'</span>':''}
  ${s.topic?`<div class="muted">${t('taught')}: ${esc(s.topic)}</div>`:''}${s.notes?`<div class="muted">${t('teacherNotes')}: ${esc(s.notes)}</div>`:''}</div>
  ${s.homework?`<div class="muted">📝 ${t('homework')}: ${esc(s.homework)}</div>`:''}
  ${!teacherMode&&s.status==='done'?(s.rating?`<div class="muted">${t('yourRating')}: <span class="stars">${stars(s.rating)}</span></div>`:`<div class="rate">${t('rateLesson')}: ${[1,2,3,4,5].map(n=>`<button class="star" onclick="rate('${s.id}',${n})" aria-label="${n}">★</button>`).join('')}</div>`):''}
  <div class="acts">${sessLink(s)&&canJoin(s)?`<a class="btn sm gold" href="${esc(sessLink(s))}" target="_blank" rel="noopener">${t('join')}</a>`:''}
  ${teacherMode&&s.status==='scheduled'?`<button class="btn sm" onclick="quick('${s.id}','done')">${t('markDone')}</button><button class="btn sm lt" onclick="quick('${s.id}','student_absent')">${t('markSA')}</button>`:''}
  ${teacherMode?`<button class="btn sm lt" onclick="attend('${s.id}')">${t('attendance')}</button>`:''}
  ${!teacherMode&&s.status==='scheduled'&&future&&!canJoin(s)?`<button class="btn sm lt" onclick="resched('${s.id}')">${t('resched')}</button>`:''}</div></div>`;
}

function hero(list,teacherMode){
  const n=nextOf(list);if(!n)return '';
  const other=teacherMode?S(n.studentId):T(n.teacherId),open=canJoin(n),liveNow=Date.now()>=startAt(n);
  return `<div class="next ${open?'open':''}"><div class="nx-info"><span class="nx-lbl">${t('nextSession')}</span>
  <b class="nx-sub">${esc(n.subject)}${n.gkey?' <span class="gtag">'+t('groupTag')+'</span>':''}</b><span>${dayName(n.date)} ${ltr(n.date.slice(5)+' · '+n.time+'–'+endTime(n))} · <bdi>${esc(other?.name||'')}</bdi></span>
  <span class="nx-cd">${open?(liveNow?t('live'):t('startsIn')+' '+countdown(n)):t('startsIn')+' '+countdown(n)}</span></div>
  ${sessLink(n)?(open?`<a class="btn lg gold nx-btn" href="${esc(sessLink(n))}" target="_blank" rel="noopener">▶ ${t('joinNow')}</a>`:`<span class="btn lg nx-btn off" aria-disabled="true">▶ ${t('joinNow')}</span><small class="nx-hint">${t('opensAt')}</small>`):''}</div>`;
}
setInterval(()=>{if(auth&&!document.querySelector('dialog[open]'))render()},60000);

/* ---------- teacher ---------- */
function teacherView(){
  const x=me(),mine=db.sessions.filter(s=>s.teacherId===x.id),m=todayISO().slice(0,7);
  const today=mine.filter(s=>s.date===todayISO()).sort((a,b)=>a.time.localeCompare(b.time));
  const up=mine.filter(s=>s.date>todayISO()&&s.status==='scheduled').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,10);
  const pend=mine.filter(isOverdue);
  const hist=mine.filter(s=>s.date<todayISO()&&!isOverdue(s)).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)).slice(0,15);
  const mm=mine.filter(s=>s.date.startsWith(m)),pm=mm.reduce((a,s)=>a+payMin(s),0);
  const exp=x.permitExpiry&&new Date(x.permitExpiry)<new Date();
  const studs=[...new Set(mine.map(s=>s.studentId))].map(S).filter(Boolean);
  const rt=teacherRating(x.id);
  $('#view').innerHTML=`<h1>${t('welcome')} <bdi>${esc(x.name)}</bdi></h1>${hero(mine,true)}
  <div class="kpis"><div><b class="stars">${rt.count?rt.avg.toFixed(1)+' ★':t('noRating')}</b><span>${t('avgRating')} (${rt.count})</span></div><div><b>${mm.filter(s=>s.status==='done').length}</b><span>${t('doneMonth')}</span></div><div><b>${fmtH(pm)}</b><span>${t('hoursMonth')}</span></div><div><b>${num(pm/60*(+x.rate||0))}</b><span>${t('myEarn')}</span></div><div><b>${num(teacherDue(x.id,weekStart(todayISO())).amt)}</b><span>${t('myWeek')}</span></div><div><b>${studs.length}</b><span>${t('myStudents')}</span></div></div>
  <div class="alert ${!x.permitNo||exp?'':'ok'}">${t('myPermit')}: ${x.permitNo?esc(x.permitNo)+' · '+(exp?'<b class="bad">'+t('aPermitExpired')+' '+x.permitExpiry+'</b>':t('validUntil')+' '+ltr(x.permitExpiry||'—')):'<b class="bad">'+t('notRegistered')+'</b>'}</div>
  ${pend.length?`<div class="card"><h2 class="bad">${t('pendingRec')} (${pend.length})</h2>${pend.map(s=>card(s,true)).join('')}</div>`:''}
  <div class="card"><h2>${t('myToday')} (${today.length})</h2>${today.length?today.map(s=>card(s,true)).join(''):`<p class="muted">${t('noToday')}</p>`}</div>
  <div class="card"><h2>${t('myUpcoming')}</h2>${up.length?up.map(s=>card(s,true)).join(''):`<p class="muted">${t('noUpcoming')}</p>`}</div>
  <div class="card"><h2>${t('myHistory')}</h2>${hist.length?hist.map(s=>card(s,true)).join(''):`<p class="muted">${t('none')}</p>`}</div>
  <div class="card"><h2>${t('myStudents')}</h2><div class="tw"><table><tr><th>${t('codeH')}</th><th>${t('name')}</th><th>${t('grade')}</th><th>${t('curriculum')}</th><th>${t('notes')}</th></tr>${studs.map(s=>`<tr><td>${code(s.id)}</td><td>${esc(s.name)}</td><td>${esc(s.grade)}</td><td>${esc(s.curriculum)}</td><td class="wrapc">${esc(s.notes)}</td></tr>`).join('')}</table></div>
  <p class="muted">🛡 ${t('safeguard')}</p></div>
  <div class="card"><h2>📘 ${t('coursePlan')}</h2>${studs.map(st=>`<h3>${esc(st.name)} ${code(st.id)} <button class="btn sm lt" onclick="editPlan('${st.id}',null,'${x.id}')">${t('newPlan')}</button></h3>${planHTML({...st,plans:(st.plans||[]).filter(p=>p.teacherId===x.id)},true)}`).join('')}</div>`;
}
function quick(id,st){const s=db.sessions.find(x=>x.id===id);if(!s||s.teacherId!==auth.id)return;s.status=st;s.teacherIn=true;s.studentIn=st==='done';if(st==='done'&&!s.actualMin)s.actualMin=s.duration;s.recordedAt=new Date().toISOString();s.recordedBy=auth.id;save();render()}
function attend(id){
  const s=db.sessions.find(x=>x.id===id);if(!s||s.teacherId!==auth.id)return;
  const ok=['scheduled','done','student_absent'].map(k=>`<option value="${k}" ${s.status===k?'selected':''}>${t(k)}</option>`).join('');
  openDlg(t('recAtt')+' '+id,`<p>${esc(S(s.studentId)?.name)} · ${dayName(s.date)} ${ltr(s.date+' '+s.time)} · ${esc(s.subject)}</p><div class="grid2">
  <label>${t('status')}<select id="a_st">${ok}</select></label><label>${t('actualMin')}<input type="number" id="a_min" value="${s.actualMin||s.duration}"></label>
  <label class="chk"><input type="checkbox" id="a_s" ${s.studentIn||s.status==='scheduled'?'checked':''}> ${t('sAttended')}</label><span></span>
  <label class="full">${t('taught')}<input id="a_topic" value="${esc(s.topic)}"></label><label class="full">${t('homework')}<input id="a_hw" value="${esc(s.homework||'')}"></label><label class="full">${t('noteParent')}<textarea id="a_notes">${esc(s.notes)}</textarea></label></div>`,
  [[t('save'),'',()=>{s.status=val('a_st');s.actualMin=+val('a_min')||s.duration;s.teacherIn=true;s.studentIn=val('a_s');s.topic=val('a_topic');s.homework=val('a_hw');s.notes=val('a_notes');s.recordedAt=new Date().toISOString();s.recordedBy=auth.id;save();closeDlg();render()}],[t('close'),'lt',closeDlg]]);
}

/* ---------- student / parent ---------- */
function studentView(){
  const x=me(),b=studentBalance(x.id),mine=db.sessions.filter(s=>s.studentId===x.id);
  const up=mine.filter(s=>s.status==='scheduled'&&new Date(s.date+'T'+endTime(s))>new Date()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const hist=mine.filter(s=>s.status!=='scheduled').sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
  const done=hist.filter(s=>s.status==='done').length,abs=hist.filter(s=>s.status==='student_absent').length,pct=done+abs?Math.round(done/(done+abs)*100):0;
  const pctBal=b.bought?Math.max(0,Math.min(100,b.left/b.bought*100)):0;
  $('#view').innerHTML=`<h1>${t('welcome')} <bdi>${esc(x.name)}</bdi></h1>${hero(mine,false)}
  <div class="kpis"><div><b class="${b.left<=120?'bad':'good'}">${fmtH(b.left)}</b><span>${t('balance')}</span></div><div><b>${done}</b><span>${t('done')}</span></div><div><b class="${pct>=85?'good':'bad'}">${pct}%</b><span>${t('attRate')}</span></div><div><b>${up.length}</b><span>${t('upcoming')}</span></div></div>
  <div class="card"><h3>${t('balance')}: ${fmtH(b.left)} / ${fmtH(b.bought)}</h3><div class="bal"><i style="width:${pctBal}%"></i></div>${b.left<=120?`<div class="alert am">${t('lowBalWarn')}</div>`:''}</div>
  <div class="card"><h2>${t('upcoming')}</h2>${up.length?up.map(s=>card(s,false)).join(''):`<p class="muted">${t('noUpcoming')}</p>`}<p class="muted">${t('cancelPolicy')}</p></div>
  ${(x.plans||[]).length?`<div class="card"><h2>📘 ${t('coursePlan')}</h2>${planHTML(x,false)}</div>`:''}
  <div class="card"><h2>💳 ${t('buyHours')}</h2><p class="muted">${t('payPolicy')}</p><button class="btn gold lg" onclick="payDlg()">${t('buyHours')}</button>
  ${(()=>{const ps=db.payments.filter(p=>p.studentId===x.id).slice(-5).reverse();return ps.length?`<div class="tw" style="margin-top:12px"><table><tr><th>${t('date')}</th><th>${t('hours')}</th><th>${t('amount')}</th><th>${t('method')}</th><th>${t('status')}</th></tr>${ps.map(p=>`<tr><td>${ltr(p.date)}</td><td>${p.hours} ${t('hr')}</td><td>${num(p.amount)} AED</td><td>${t(p.method)}</td><td>${t(p.status)}</td></tr>`).join('')}</table></div>`:''})()}</div>

  <div class="card"><h2>${t('history')}</h2>${hist.length?hist.map(s=>card(s,false)).join(''):`<p class="muted">${t('none')}</p>`}</div>
  <p class="muted">🛡 ${t('safeguard')}</p>`;
}
function rate(id,n){const s=db.sessions.find(x=>x.id===id);if(!s||s.studentId!==auth.id)return;
  openDlg(t('rateLesson'),`<p>${t('rateQ')} ${esc(s.subject)}؟</p><p class="stars big">${stars(n)}</p><label class="full" style="display:flex;flex-direction:column">${t('comment')}<textarea id="r_c"></textarea></label>`,
  [[t('save'),'',()=>{s.rating=n;s.review=val('r_c');s.ratedAt=new Date().toISOString();save();closeDlg();render()}],[t('cancel'),'lt',closeDlg]])}
function resched(id){const s=db.sessions.find(x=>x.id===id);if(!s||s.studentId!==auth.id)return;
  openDlg(t('resched')+' — '+s.id,`<p>${esc(s.subject)} · ${dayName(s.date)} ${ltr(s.date+' '+s.time)}</p><p class="muted">${t('cancelPolicy')}</p><label style="display:flex;flex-direction:column">${t('reschedQ')}<textarea id="q_r"></textarea></label>`,
  [[t('sendReq'),'',()=>{db.requests.push({id:'Q-'+Date.now(),type:'resched',sessionId:s.id,studentId:s.studentId,teacherId:s.teacherId,text:val('q_r'),date:new Date().toISOString(),hoursBefore:Math.round((startAt(s)-Date.now())/3600000),status:'new'});save();closeDlg();alertBox(t('reschedSent'))}],[t('cancel'),'lt',closeDlg]])}
function alertBox(m){openDlg(t('brand'),`<p>${esc(m)}</p>`,[[t('close'),'',closeDlg]])}
render();

/* ---------- parent payment (v1.6.0) ---------- */
let selPkg=null;
function payDlg(){const ks=db.settings.packages,bk=db.settings.bank;selPkg=selPkg||(ks[1]||ks[0]||{}).id;
  const body=()=>`<p class="muted">${t('choosePkg')}</p><div class="pkgs">${ks.map(k=>{const n=k.inst||1,best=k.price/k.hours===Math.min(...ks.map(z=>z.price/z.hours));return`<button class="pkg ${k.id===selPkg?'on':''}" onclick="selPkg='${k.id}';$('#dlgB').innerHTML=window._pb()"><span class="tagt">${t(k.type||'pack')}${best?' · ⭐ '+t('bestValue'):''}</span>${esc(k.name)}<b>${num(k.price)} AED</b><span class="muted">${k.hours} ${t('hoursWord')} · ${num(k.price/k.hours)} ${t('perHour')}${n>1?`<br>${n} ${t('instOf')} ${num(k.price/n)} AED`:''}</span></button>`}).join('')}</div>
  <h3>${t('payCard')}</h3>${db.settings.payLink?`<p><button class="btn gold lg" onclick="payCard()">${t('payCard')}</button></p>`:`<p class="muted">${t('noPayLink')}</p>`}
  <h3>${t('payBank')}</h3><div class="bankbox">${bk.iban?`${t('bankName')}: <b>${esc(bk.name)}</b><br>${t('accHolder')}: <b>${esc(bk.holder)}</b><br>${t('iban')}: <b class="ltr">${esc(bk.iban)}</b>`:'—'}</div>
  <label style="display:flex;flex-direction:column">${t('transferRef')}<input id="p_ref" dir="ltr"></label>
  ${db.settings.whatsapp?`<p><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${esc(db.settings.whatsapp)}?text=${encodeURIComponent(t('sendReceiptWA')+' — '+me().id+' '+me().name)}">💬 ${t('sendReceiptWA')}</a></p>`:''}
  <p class="muted">${t('payPolicy')}</p>`;
  window._pb=body;
  openDlg(t('buyHours'),body(),[[t('sentTransfer'),'',()=>{if(!val('p_ref')){$('#p_ref').focus();return}pend('bank',val('p_ref'))}],[t('cancel'),'lt',closeDlg]]);
}
function pend(method,ref){const k=db.settings.packages.find(x=>x.id===selPkg);if(!k)return;const n=k.inst||1;db.payments.push({id:nextPay(),studentId:me().id,pkg:k.id,hours:Math.round(k.hours/n*10)/10,amount:Math.round(k.price/n),inst:n>1?'1/'+n:'',method,ref:ref||'',status:'pending',date:todayISO(),by:'parent'});save();
  $('#dlgB').innerHTML=`<p><b>✓ ${t('payPending')}</b></p>`;$('#dlgF').innerHTML=`<button class="btn" onclick="closeDlg();render()">OK</button>`}
function payCard(){const k=db.settings.packages.find(x=>x.id===selPkg);if(!k)return;window.open(db.settings.payLink,'_blank','noopener');pend('card','')}
