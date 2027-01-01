/* NidU · app.js — eventos, enrutamiento y arranque
   Prototipo de arriendos para estudiantes foráneos (ESPOL / Guayaquil).
   Archivo generado al refactorizar el HTML monolítico en módulos. */
/* ===================== EVENTS ===================== */
const GATED=new Set(['payMethodAdd','contact','visit','confirmVisit','review','star','fav','shareRent','shInv','shOpen','inviteFriend','addFriend','addFr2','rmFriend','invAccept','invReject','zoneOpine','zoneSend','linkWiz','savePhone','support','reportBug','sendBug','sendChat','openChat','cancelVisit','reVisit','editL','toggleL','tenant','remind','reply','readMsg','sendLink']);
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act,id=+a.dataset.id;
  if(needLogin()&&(GATED.has(act)||(act==='go'&&a.dataset.v==='publicar'))){e.preventDefault();loginGate();return;}
  switch(act){
  case 'theme':e.preventDefault();window.toggleTheme&&window.toggleTheme();break;
  case 'go':e.preventDefault();closeModal();$('#menu')?.classList.remove('on');if(a.dataset.v==='registro'||a.dataset.v==='ingresar'){regRole='estudiante';sstep='pick';authUni=null;agentPay=false;agentTab=(a.dataset.v==='ingresar'?'login':'register');/* atajo desde el panel de una universidad: directo a su inicio de sesión (lo aplica render) */if(a.dataset.u&&UNIS[a.dataset.u]){authUni=a.dataset.u;sstep='sso';authJump=a.dataset.u;}}go(a.dataset.v);break;
  case 'agentSignup':regRole='agente';go('registro');break;
  case 'role':e.preventDefault();regRole=a.dataset.r;sstep='pick';authUni=null;agentPay=false;reAuth();break;
  case 'agentTab':agentTab=a.dataset.t;agentPay=false;reAuth();break;
  case 'payKind':a.parentNode.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b===a);b.setAttribute('aria-pressed',String(b===a));});{const ac=$('#payAcct');if(ac){const on=a.dataset.k==='debito';ac.classList.toggle('open',on);ac.setAttribute('aria-hidden',String(!on));ac.querySelectorAll('button').forEach(b=>b.tabIndex=on?0:-1);}}break;
  case 'payBack':agentPay=false;reAuth();break;
  case 'editL':editListing(id);break;
  case 'tenant':tenantModal(id);break;
  case 'remind':closeModal();toast('Recordatorio de pago enviado al inquilino (demo)');break;
  case 'agentProfile':openAgentProfile(a.dataset.ag);break;
  case 'uniPick':authUni=a.dataset.u;sstep='sso';reAuth();break;
  case 'authHome':if(sstep==='sso'&&document.querySelector('form[data-form="sso"]')){sstep='pick';authUni=null;reAuth();break;}sstep='pick';authUni=null;history.replaceState(null,'','#inicio');go('inicio');dispatchEvent(new HashChangeEvent('hashchange'));break;
  case 'ssoBack':sstep='pick';authUni=null;reAuth();break;
  case 'ssoGo':submitSso();break;
  case 'sw':S.notify=!S.notify;a.classList.toggle('on',S.notify);break;
  case 'demo':S.preview=true;if(a.dataset.r==='agente'){S.verif='ok';S.subscribed=true;S.subUntil=null;S.subRenew=inDays(PLAN_FREE_DAYS).toISOString();}S.user=a.dataset.r==='agente'?{name:'Carlos Ríos',email:'carlos.rios@nidu.ec',role:'agente'}:{name:'Juan Pablo Arenas',email:'jparenas@espol.edu.ec',role:'estudiante',uni:'espol',phone:'098 123 4567'};S.prof=true;store();if(S.user.role==='estudiante'&&!S.myHistory.length)S.myHistory=JSON.parse(JSON.stringify(DEMO_HIST));toast(`Entraste como ${S.user.name}`);go(S.user.role==='agente'?'agente':'explorar');break;
  case 'forgot':e.preventDefault();toast('Te enviaríamos un enlace para restablecerla (demo)');break;
  case 'menu':openMenu('menu');break;
  case 'bell':openMenu('bell');break;
  case 'logout':store();S.user=null;S.preview=false;sessEmail=null;clearUserData();store();toast('Sesión cerrada');go('inicio');break; /* los datos de la cuenta quedan guardados aparte (store) */
  case 'switchRole':S.user.role=S.user.role==='agente'?'estudiante':'agente';if(S.user.role==='agente'&&!S.verif)S.verif='ok';if(S.user.role==='agente'&&!S.subscribed&&!S.subUntil){S.subscribed=true;S.subRenew=inDays(PLAN_FREE_DAYS).toISOString();}if(S.user.role==='agente'&&!S.payMethod)S.payMethod={brand:'VISA',last4:'4242',exp:'08/29',kind:'credito',demo:true};store();go(S.user.role==='agente'?'agente':'explorar');break;
  case 'favs':onlyFav=true;$('#menu').classList.remove('on');go('explorar');break;
  case 'budget':e.preventDefault();$('#menu')?.classList.remove('on');modal(`${mhead(`Tu presupuesto mensual`)}<div class="mb"><div data-island="budget" class="bp-host" data-id="mb" data-value="${S.budget}"></div><p style="color:var(--ink2);font-size:13.5px;margin-top:12px">Usamos tu presupuesto para decirte si cada arriendo es justo, promedio o caro para ti.</p></div><div class="mf"><button class="btn pri" data-act="saveBudget">Guardar</button></div>`);break;
  case 'saveBudget':S.budget=+$('#mb').value;store();closeModal();toast(`Presupuesto actualizado a $${S.budget}`);render();break;
  case 'close':closeModal();break;
  case 'openL':{const l=L.find(x=>x.id===id);if(!l)return;if(location.hash!=='#arriendo')S.backTo=location.hash==='#mensajes'?'mensajes':'explorar';S.sel=l;S.dir='ida';l.views++;$('#menu')?.classList.remove('on');closeModal();go('arriendo');break;}
  case 'fav':e.stopPropagation();S.fav.has(id)?S.fav.delete(id):S.fav.add(id);store();a.classList.toggle('on');toast(S.fav.has(id)?'Guardado en favoritos':'Quitado de favoritos');if(onlyFav)paintResults();break;
  case 'pin':showPop(id);break;
  case 'closePop':a.closest('.popup').remove();break;
  case 'setUni':if(S.user&&S.user.role==='estudiante'){toast('Tu universidad queda fija según tu cuenta');break;}S.uni=a.dataset.u;store();if(location.hash==='#explorar')renderExplore();else if(location.hash==='#arriendo')renderDetail();$('#appTop').innerHTML=topbar(location.hash.slice(1));toast(`Mostrando distancias a ${UNIS[S.uni].n}`);break;
  case 'filters':filtersModal();break;
  case 'qCheap':S.f.sort=S.f.sort==='precio'?'cerca':'precio';store();renderExplore();break;
  case 'tSort':S.f.sort=a.dataset.v;document.querySelectorAll('#modal [data-act=tSort]').forEach(b=>{const on=b.dataset.v===S.f.sort;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});store();break;
  case 'qSafe':S.f.safe=S.f.safe>=4?0:4;renderExplore();break;
  case 'tSafe':S.f.safe=+a.dataset.v;a.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===a));modal.cnt&&modal.cnt();break;
  case 'tVph':S.f.vph=!S.f.vph;a.classList.toggle('on',S.f.vph);modal.cnt&&modal.cnt();break;
  case 'cmp':{e.stopPropagation();if(S.cmp.has(id))S.cmp.delete(id);else{if(S.cmp.size>=3){toast('Puedes comparar hasta 3 arriendos');break;}S.cmp.add(id);}
    document.querySelectorAll(`.cmpb[data-id="${id}"]`).forEach(b=>b.classList.toggle('on',S.cmp.has(id)));paintCmp();
    if($('#ov').classList.contains('on'))cmpModal();else if(location.hash==='#arriendo')renderDetail();else toast(S.cmp.has(id)?'Agregado a comparar':'Quitado de comparar');break;}
  case 'cmpOpen':cmpModal();break;
  case 'cmpClear':S.cmp.clear();paintCmp();document.querySelectorAll('.cmpb.on').forEach(b=>b.classList.remove('on'));break;
  case 'review':if(!S.user){toast('Inicia sesión para opinar');go('ingresar');break;}reviewModal();break;
  case 'star':S.rvStar=+a.dataset.v;paintStars();break;
  case 'report':reportModal();break;
  case 'sendReport':closeModal();toast('Gracias. Tu reporte quedó registrado (en este prototipo no se envía a nadie)');break;
  case 'toCost':e.preventDefault();/* el detalle (React) abre el apartado y se desplaza hasta él */window.dispatchEvent(new CustomEvent('nidu:sec',{detail:'costo'}));break;
  case 'qBudget':S.f.max=S.f.max<=S.budget?350:S.budget;renderExplore();break;
  case 'qType':{const t=a.dataset.t;S.f.types.has(t)?S.f.types.delete(t):S.f.types.add(t);renderExplore();break;}
  case 'qSv':{const s=a.dataset.s;S.f.sv.has(s)?S.f.sv.delete(s):S.f.sv.add(s);renderExplore();break;}
  case 'qFav':onlyFav=!onlyFav;renderExplore();break;
  case 'tType':case 'tZone':case 'tSv':{const set={tType:S.f.types,tZone:S.f.zones,tSv:S.f.sv}[act];const v=a.dataset.t||a.dataset.z||a.dataset.s;set.has(v)?set.delete(v):set.add(v);a.classList.toggle('on');modal.cnt&&modal.cnt();break;}
  case 'applyF':closeModal();renderExplore();break;
  case 'clearF':S.f={min:80,max:350,zones:new Set(),types:new Set(),sv:new Set(),dist:8,sort:S.f.sort,q:'',safe:0,vph:false};onlyFav=false;closeModal();renderExplore();break;
  case 'mapToggle':{const ex=$('#explore');ex.classList.toggle('showmap');a.querySelector('span').textContent=ex.classList.contains('showmap')?'Ver lista':'Ampliar mapa';window.scrollTo(0,0);const U=UNIS[S.uni];requestAnimationFrame(()=>MAPS.exMap.center(U.x+60,U.y+40,1.2));break;}
  case 'dir':S.dir=a.dataset.d;a.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===a));paintSteps();break;
  case 'contact':contactModal();break;
  case 'addQ':{const t=a.closest('form').querySelector('textarea');t.value+=' '+a.textContent;a.classList.add('on');break;}
  case 'visit':visitModal();break;
  case 'pickOne':a.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===a));break;
  case 'confirmVisit':confirmVisit();break;
  case 'cancelVisit':cancelVisit(id);break;
  case 'reVisit':reVisit(id);break;
  case 'newsOpen':newsModal(+a.dataset.i);break;
  case 'openChat':openChat(id);break;
  case 'sendChat':sendChat(id);break;
  case 'call':{const A=agentOf(S.sel);toast(A?`Teléfono de ${A.n}: ${A.ph}`:'Teléfono no disponible');break;}
  case 'zoomImg':{const k=a.dataset.k;modal(`${mhead(`${esc(a.dataset.c||'Foto')}`)}<div style="height:420px">${k?room(k,S.sel.pal):`<img src="${S.sel.imgs[+a.dataset.i]}" alt="${esc((a.dataset.c||'Foto')+' de '+S.sel.t)}" style="width:100%;height:100%;object-fit:contain;background:#000">`}</div>`,true);break;}
  case 'aTab':S.aTab=a.dataset.t;renderAgent();break;
  case 'toggleL':{const l=L.find(x=>x.id===id);l.st=!l.st;if(window.niduListingSaved)window.niduListingSaved(l,'status');toast(l.st?'Arriendo activado: visible para estudiantes':'Arriendo pausado: ya no aparece en el mapa');renderAgent();break;}
  case 'readMsg':readMsg(+a.dataset.i);break;
  case 'reply':closeModal();toast('Respuesta enviada (demo)');break;
  case 'addPh':$('#phIn').click();break;
  case 'pType':S.pub.type=a.dataset.t;a.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===a));pubPrev();break;
  case 'pSv':{const s=a.dataset.s;S.pub.sv.has(s)?S.pub.sv.delete(s):S.pub.sv.add(s);a.classList.toggle('on');pubPrev();break;}
  case 'addFriend':addFriendModal();break;
  case 'addFr2':S.friends.add(a.dataset.k);store();closeModal();toast('Amigo agregado');if(location.hash==='#amigos')renderFriends();break;
  case 'rmFriend':S.friends.delete(a.dataset.k);store();renderFriends();break;
  case 'inviteFriend':{const f=FR[a.dataset.k];if(f&&f.renting){toast(`${f.n.split(' ')[0]} ya está arrendando (${f.renting.where}, hasta ${f.renting.until}). Podrás invitarle cuando termine su contrato`,'warning');break;}inviteModal(a.dataset.k);break;}
  case 'shareRent':if(isRenting()){toast('Ya tienes un arriendo activo. Solo puedes tener uno a la vez');break;}shareModal(id);break;
  case 'shInv':createInvite(a.dataset.k,id);break;
  case 'shOpen':createOpen(id);break;
  case 'invAccept':acceptInvite(id);break;
  case 'invReject':rejectInvite(id);break;
  case 'flowSign':{const ok=$('#flowChk')&&$('#flowChk').checked;const nm=($('#flowSignName')&&$('#flowSignName').value.trim())||'';if(!ok||!nm){vfld('#flowSignName',false);toast('Firma con tu nombre y acepta las reglas');break;}flowG.members.find(m=>m.me).signed=true;flowStep=2;renderSharedFlow();break;}
  case 'flowPayKind':flowPay=a.dataset.k;renderSharedFlow();break;
  case 'flowBack':flowStep--;renderSharedFlow();break;
  case 'flowPay':if(!flowPay){toast('Elige cómo pagar tu parte');break;}flowG.members.find(m=>m.me).paid=true;flowStep=3;renderSharedFlow();break;
  case 'flowFinish':finalizeGroup(flowG);break;
  case 'smsOk':{const c=(($('#smsCode')&&$('#smsCode').value)||'').trim();if(!/^\d{6}$/.test(c)){vfld('#smsCode',false);toast('Ingresa los 6 dígitos del código');break;}const cb=smsCb;smsCb=null;closeModal();if(cb)cb();break;}
  case 'pwToggle':{const i=a.parentNode.querySelector('input');if(!i)break;const show=i.type==='password';i.type=show?'text':'password';a.classList.toggle('on',show);a.setAttribute('aria-pressed',String(show));a.setAttribute('aria-label',show?'Ocultar contraseña':'Mostrar contraseña');i.focus();break;}
  case 'uplClear':{const k=a.dataset.k;S.upl[k]=false;const lb=$('#upl'+k);if(lb){lb.classList.remove('done');const inp=lb.querySelector('input');if(inp)inp.value='';const sp=lb.querySelector('span');if(sp)sp.textContent=k==='ced'?'Cédula o RUC (foto o PDF)':'Documento del inmueble';lb.focus();}toast('Archivo quitado. Puedes elegir otro');break;}
  case 'payAcct':a.parentNode.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b===a);b.setAttribute('aria-pressed',String(b===a));});break;
  case 'smsResend':toast('Código reenviado por SMS (demo)');break;
  case 'sendLink':sendLink(+a.dataset.i);break;
  case 'linkWiz':$('#menu')?.classList.remove('on');closeModal();if(isRenting()){toast('Ya tienes un arriendo activo. Solo puedes tener uno a la vez');break;}linkWizard(id);break;
  case 'wizNext':wizStep++;renderWiz();break;
  case 'wizBack':wizStep--;renderWiz();break;
  case 'wizFinish':finishLink();break;
  case 'payMethodAdd':window.payMethodModal&&window.payMethodModal(a.dataset.from);break;
  case 'zoneOpine':zoneOpineModal(a.dataset.z);break;
  case 'zoneSend':zoneSend(a.dataset.z);break;
  case 'savePhone':{const ph=$('#spPhone').value.trim();if(!/^09\d{8}$/.test(ph)){vfld('#spPhone',false);toast('El celular debe tener 10 dígitos y empezar con 09');break;}smsVerify(ph,()=>{S.user.phone=ph;store();window.render?.();toast('Teléfono verificado y actualizado');});break;}
  case 'reportBug':modal(`${mhead(`Reportar un error`)}<div class="mb"><div class="fld"><label>¿Qué salió mal?</label><textarea class="inp" rows="4" placeholder="Describe el error que viste en la app…"></textarea></div></div><div class="mf"><button class="btn pri" data-act="sendBug">Enviar reporte</button></div>`);break;
  case 'sendBug':closeModal();toast('Gracias. Enviamos tu reporte al equipo de NidU');break;
  case 'support':modal(`${mhead(`Servicio al cliente`)}<div class="mb"><p style="color:var(--ink2)">Estamos para ayudarte. Este es un prototipo y el correo es el único canal de contacto.</p><div style="display:grid;gap:8px;margin-top:10px;color:var(--ink2)"><div>${ic('i-mail','sm')} <a href="mailto:${CONTACT_MAIL}">${CONTACT_MAIL}</a></div></div><p class="mini" style="margin-top:12px">NidU es un proyecto estudiantil: respondemos cuando el equipo puede, sin horario ni plazo garantizado.</p></div><div class="mf"><button class="btn pri" data-act="close">Entendido</button></div>`);break;
  case 'delAcct':delAcctModal();break;
  case 'delAcct2':wipeAccount();closeModal();toast('Tu cuenta y tus datos fueron eliminados de este navegador');go('inicio');break;
  case 'viewData':viewDataModal();break;
  case 'dlData':downloadData();break;
  case 'mktToggle':{S.marketing=!S.marketing;S.marketingAt=new Date().toISOString();store();toast(S.marketing?'Recibirás novedades y promociones por correo':'Listo: no recibirás correos de marketing');if(location.hash==='#perfil')renderStudentProfile();else renderAgent();const b=$('#mktSw');if(b)b.focus();break;}
  case 'unsubMkt':e.preventDefault();if(!S.marketing){toast('Ya estás dado de baja del marketing. Solo recibes correos necesarios');break;}S.marketing=false;S.marketingAt=new Date().toISOString();store();toast('Te diste de baja del marketing. Seguirás recibiendo solo los correos necesarios');if(location.hash==='#perfil')renderStudentProfile();else renderAgent();break;
  case 'cancelSub':cancelSubModal();break;
  case 'cancelSub2':{S.subUntil=subRenewDate().toISOString();S.subscribed=false;store();closeModal();toast('Suscripción cancelada. No se te cobrará la renovación');if(location.hash==='#agente')renderAgent();break;}
  case 'reSub':reSubModal();break;
  case 'reSub2':{S.subscribed=true;S.subUntil=null;S.subRenew=inDays(PLAN_FREE_DAYS).toISOString();store();closeModal();toast('Suscripción reactivada');if(location.hash==='#agente')renderAgent();break;}
  case 'prevInfo':toast('Modo prueba: estás viendo NidU con datos de ejemplo. Crea tu cuenta o inicia sesión para guardar tus favoritos y escribir a los agentes','info');break;
  case 'agentGo':$('#menu')?.classList.remove('on');S.aTab=a.dataset.t;if(location.hash==='#agente')renderAgent();else go('agente');break;
  case 'agentPerfil':$('#menu')?.classList.remove('on');S.aTab='perfil';go('agente');break;
  case 'cPrefs':e.preventDefault();$('#menu')?.classList.remove('on');consentModal();break;
  case 'cAccept':setConsent(true);closeModal();toast('Guardamos tu elección: cookies aceptadas');break;
  case 'cReject':setConsent(false);closeModal();toast('Guardamos tu elección: solo cookies necesarias');break;
  case 'cSave':setConsent($('#cAn')&&$('#cAn').classList.contains('on'));closeModal();toast('Preferencias guardadas');break;
  case 'cToggle':a.classList.toggle('on');break;
  case 'legalJump':{const t=document.getElementById(a.dataset.t);if(t){t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});const h=t.querySelector('h2');if(h)h.focus({preventScroll:true});}break;}
  case 'legalBack':e.preventDefault();go(legalFrom&&!LEGALV.includes(legalFrom)?legalFrom:(S.user?(S.user.role==='agente'?'agente':'explorar'):'inicio'));break;
  case 'skip':{e.preventDefault();const v=document.querySelector('.view.on');const t=v&&(v.querySelector('h1')||v);if(t){if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');t.focus();t.scrollIntoView({block:'start'});}break;}
  }syncSw();});
document.addEventListener('change',e=>{const up=e.target.dataset.up;if(up){const f=e.target.files[0];if(f){const lb=e.target.closest('.upl,.upl2');progressPop('Subiendo documento',['Subiendo '+f.name,'Verificando archivo'],{okText:'Carga exitosa',okText2:f.name,onDone:()=>{S.upl[up]=true;if(lb&&lb.classList.contains('upl')){lb.classList.add('done');lb.classList.remove('bad');const sp=lb.querySelector('span');if(sp)sp.textContent='✓ '+f.name;}const er=$('#'+(up==='ced'?'cedErr':'docErr'));if(er)er.style.display='none';if(up==='ced'&&S.user&&S.user.role==='agente'&&S.verif==='pend'){startVerif();if(location.hash==='#agente')renderAgent();}}});}return;}
if(e.target.id==='rgTerms'||e.target.id==='payAuto'){const bx=e.target.closest('.consent');if(bx)bx.classList.toggle('e',!e.target.checked);return;}const c=e.target.dataset.chg;if(!c)return;if(c==='uni'){S.uni=e.target.value;store();const v=location.hash.slice(1);if(v==='arriendo')renderDetail();else{go('explorar');renderExplore();}}if(c==='sort'){S.f.sort=e.target.value;paintResults();}if(c==='orig'){S.orig=e.target.value;store();renderDetail();document.getElementById('costo').scrollIntoView({block:'center'});}});
document.addEventListener('input',e=>{if('phone' in e.target.dataset){const mx=+e.target.dataset.max||10;const v=e.target.value.replace(/\D/g,'').slice(0,mx);if(v!==e.target.value)e.target.value=v;e.target.closest('.fld')?.classList.remove('e');e.target.classList.remove('err');}if(e.target.id==='rgPass')pwUpdate(e.target.value);if(e.target.dataset.chg==='q'){S.f.q=e.target.value;if(location.hash!=='#explorar'){go('explorar');/* al cambiar de pantalla la barra se redibuja: el cursor vuelve al buscador, al final del texto */setTimeout(()=>{const i=document.querySelector('#appTop input[data-chg=q]');if(i){i.focus({preventScroll:true});const n=i.value.length;i.setSelectionRange(n,n);}},420);}else paintResults();}});
document.addEventListener('keydown',e=>{
  const ovOn=$('#ov').classList.contains('on');
  if(e.key==='Escape'){if(ovOn){closeModal();return;}const mn=$('#menu');if(mn&&mn.classList.contains('on')){mn.classList.remove('on');return;}
    /* Escape también vuelve atrás: primero suelta el campo en edición (para no perder lo escrito), luego regresa de pantalla. */
    const t=e.target;if(t&&t.matches&&t.matches('input,textarea,select')){t.blur();return;}
    const v=location.hash.slice(1)||'inicio';const back={arriendo:'explorar',registro:'inicio',ingresar:'inicio',perfil:'explorar',amigos:'explorar',zonas:'explorar',visitas:'explorar',mensajes:'explorar',publicar:'agente'}[v]||(LEGALV.includes(v)?(legalFrom||'inicio'):null);
    if(back){e.preventDefault();go(back);}return;}
  if(e.key==='Tab'&&ovOn){const mo=$('#modal');const f=[...mo.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent!==null);
    if(!f.length){e.preventDefault();mo.focus();return;}const first=f[0],last=f[f.length-1],ae=document.activeElement;
    if(!mo.contains(ae)||ae===mo){e.preventDefault();(e.shiftKey?last:first).focus();}
    else if(e.shiftKey&&ae===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&ae===last){e.preventDefault();first.focus();}
    return;}
  if(e.key==='Enter'||e.key===' '){const t=e.target;if(!t||!t.matches)return;
    if(t.matches('[data-act][role=button]:not(button):not(a)')){e.preventDefault();t.click();}
    else if(t.matches('label.upl,label.upl2')){e.preventDefault();const i=t.querySelector('input[type=file]');if(i)i.click();}}
});
window.addEventListener('resize',()=>{});
loadConsent();applyConsent();showConsent();syncSw();
render();
