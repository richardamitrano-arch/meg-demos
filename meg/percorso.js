(() => {
 'use strict';
 const f=document.querySelector('form.formcard');
 if(!f) return;
 const q=(s)=>f.querySelector(s), get=name=>f.elements.namedItem(name);
 const language=document.documentElement.lang.slice(0,2);
 const lang=['it','en','de'].includes(language)?language:'it';
 const path=lang==='it'?'/':'/'+lang+'/';
 const t=(it,en,de)=>({it,en,de})[lang];
 const sectors=['beauty','barber','restaurant','fitness','professional','automotive','retail','hotel','construction','other'];
 const params=new URLSearchParams(location.search);
 const origin=params.get('meg_origin');
 get('meg_origin').value=['barber','restaurant','maps','demo','referral'].includes(origin)?origin:'home';
 const key=params.get('settore'), country=get('country'), pack=get('package'), plan=get('monthly_plan');
 const box=q('.meg-offer'), note=q('.meg-note'), confirm=q('.meg-confirm'), ack=confirm.querySelector('input'), upgrade=q('.meg-upgrade');
 const prices={IT:[199,299,49,89,149],CH:[449,549,59,109,179]};
 if(sectors.includes(key)) get('sector').selectedIndex=sectors.indexOf(key)+1;
 const land=params.get('paese');
 if(['IT','CH'].includes(land)){country.value=land;country.dispatchEvent(new Event('change',{bubbles:true}))}
 if(['care_basic','care_plus','care_pro'].includes(params.get('care')))plan.value=params.get('care');
 if(plan.value!=='none')q('.meg-choice').open=true;
 plan.addEventListener('change',()=>{if(plan.value!=='none')q('.meg-choice').open=true});
 const dialog=document.getElementById('mestieri');
 document.addEventListener('click',e=>{
   const a=e.target.closest('a');
   if(!a)return;
   if(a.hasAttribute('data-mestieri')&&dialog&&dialog.showModal){
     e.preventDefault();dialog.showModal();return
   }
   if(a.closest('#mestieri')&&dialog.open)dialog.close();
 });
 if(dialog){
   dialog.querySelector('.meg-close').onclick=()=>dialog.close();
   dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 }
 function render(){
   const market=country.value, pro=plan.value==='care_pro';
   const service=get('custom_services');
   if(service){
     const other=get('sector').value==='Altro';
     const row=service.closest('.field');
     row.hidden=!other;
     row.style.display=other?'':'none';
     service.disabled=!other;
     service.required=other;
   }
   get('phone').placeholder=market==='CH'?'+41 …':market==='IT'?'+39 …':'+39 / +41';
   document.querySelectorAll('a[hreflang]').forEach(a=>{
     const u=new URL(a.href);
     if(u.origin!==location.origin)return;
     u.search='';
     const k=sectors[get('sector').selectedIndex-1];
     if(k)u.searchParams.set('settore',k);
     if(market)u.searchParams.set('paese',market);
     if(pack.value)u.searchParams.set('pacchetto',pack.value);
     if(plan.value!=='none')u.searchParams.set('care',plan.value);
     if(get('meg_origin').value!=='home')u.searchParams.set('meg_origin',get('meg_origin').value);
     if(location.hash==='#richiesta'||k||pack.value)u.hash='richiesta';
     a.href=u.pathname+u.search+u.hash;
   });
   const conflict=pro&&pack.value!=='premium_ai'&&pack.value!=='base';
   box.hidden=!pack.value&&plan.value==='none'&&!get('sector').value;
   confirm.hidden=upgrade.hidden=!conflict;
   ack.checked=false;ack.required=conflict;ack.disabled=!conflict;
   let text=[];
   const p=pack.value==='premium_ai'||pack.value==='base'?1:0;
   if(get('sector').value)text.push(get('sector').selectedOptions[0].textContent.trim());
   if(!market)text.push(t('Scegli il Paese per confermare il prezzo.','Choose a country to confirm pricing.','Wähle dein Land für den Preis.'));
   else{
     const amount=i=>market==='CH'?'CHF '+prices.CH[i]:prices.IT[i]+' €';
     const k=['care_basic','care_plus','care_pro'].indexOf(plan.value);
     text.push((p?'Premium AI':'Standard')+' · '+amount(p)+' '+t('una tantum','one time','einmalig'));
     if(k>=0)text.push('Care '+['Start','Growth','Pro'][k]+' · '+amount(k+2)+t('/mese','/month','/Monat'));
   }
   if(!pack.value)text.push(t('Senza una scelta prepariamo la demo Standard.','If you don’t select a website, we prepare a Standard demo.','Ohne Auswahl erstellen wir die Standard-Demo.'));
   if(pro)text.push(conflict?t('Con Standard, Care Pro non può attivare l’automazione WhatsApp. Servono Premium AI e un numero dedicato.','WhatsApp automation is unavailable on Standard. It requires Premium AI and a dedicated number.','Bei Standard ist die WhatsApp-Automatisierung nicht verfügbar. Sie benötigt Premium AI und eine eigene Nummer.'):t('WhatsApp richiede un numero Business dedicato e una verifica tecnica.','WhatsApp requires a dedicated Business number and a technical check.','WhatsApp erfordert eine eigene Business-Nummer und einen technischen Test.'));
   text.push(t('La richiesta è gratuita.','The demo request is free.','Die Demo-Anfrage ist kostenlos.'));
   note.textContent=text.join(' · ').replace(/\. · /g,'. ');
   document.querySelectorAll('a[href*="/meg/demos/"],a[href^="meg/demos/"],a[data-vertical]').forEach(a=>{
     const u=new URL(a.href,location.href);
     if(u.origin!==location.origin||u.pathname.includes('/festive/'))return;
     if(lang!=='it')u.searchParams.set('lang',lang);
     if(market)u.searchParams.set('paese',market);else u.searchParams.delete('paese');
     if(['maps','referral','restaurant','barber'].includes(origin))u.searchParams.set('meg_origin',origin);
     a.href=u.pathname+u.search+u.hash;
   })
 }
 for(const field of [pack,country,plan,get('sector')])field.addEventListener('change',render);
 upgrade.onclick=()=>{pack.value='premium_ai';pack.dispatchEvent(new Event('change',{bubbles:true}));pack.focus()};
 f.addEventListener('invalid',e=>{const panel=e.target.closest('details');if(panel)panel.open=true},true);
 f.addEventListener('reset',()=>setTimeout(render,0));
 window.addEventListener('pageshow',render);
 render();
})();
