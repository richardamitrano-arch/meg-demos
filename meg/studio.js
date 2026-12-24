/* MEG – one-way example. The mock appointment never touches the intake or a server. */
(() => {
 'use strict';
 const q=(sel,at=document)=>at.querySelector(sel);
 const all=(sel,at=document)=>Array.from(at.querySelectorAll(sel));
 const root=document.documentElement;
 const hero=q('[data-cover]'), device=q('.device'), toast=q('.toast');
 const pick=q('.picker select');
 const choices=q('#businesses')?JSON.parse(q('#businesses').textContent):all('.example'), slots=all('.slots button'), confirm=q('.confirm');
 const t=(it,en,de)=>({en,de})[root.lang]||it;
 const situations=q('#situations');
 if(situations){
   const lines=JSON.parse(situations.textContent);
   const options=all('[data-meal]');
   options.forEach((b,k)=>b.onclick=()=>{
     options.forEach(o=>o.setAttribute('aria-pressed',String(o===b)));
     all('[data-meal-line]').forEach((el,n)=>el.textContent=lines[k][n+1]);
     if(!paused)q('.trattoria .chat-visual').animate?.([{opacity:.55},{opacity:1}],{duration:280});
   });
   const market=new URLSearchParams(location.search).get('paese');
   if(['IT','CH'].includes(market)){
     all('.purchase a[href*="/siti-web/"]').forEach(a=>{
       const u=new URL(a.href);u.searchParams.set('paese',market);
       a.href=u.pathname+u.search+u.hash;
     });
   }
 }
 const jobPicker=q('#work-sector');
 if(jobPicker){
   const work=JSON.parse(q('#work-data').textContent);
   const options=all('[data-work-choice]');
   const keys=Object.keys(work);
   const picture=q('.work-photo img');
   const enquire=q('.work-brief');
   function outcome(index){
     const choice=work[jobPicker.value].choices[index];
     options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
     const stats=work[jobPicker.value].stats;
     all('#work-result dt').forEach((el,i)=>el.textContent=stats[i]);
     all('#work-result dd').forEach((el,i)=>el.textContent=stats[(index+1)*3+i]);
     q('#work-result h4').textContent=choice[1];
     q('#work-result p').textContent=choice[2];
   }
   // Save only the sector and fictional variant, so Back restores the same sheet.
   function remember(index){
     const u=new URL(location.href);
     u.searchParams.set('esempio',jobPicker.value);
     u.searchParams.set('caso',String(index));
     if(u.href!==location.href){
       try{history.replaceState(history.state,'',u.href)}
       catch(error){if(error.name!=='SecurityError')throw error}
     }
   }
   function choose(key,index=0,save=true){
     if(!keys.includes(key))key='retail';
     const item=work[key];
     jobPicker.value=key;
     picture.hidden=!item.photo;
     if(item.photo)picture.src=item.photo;
     q('[data-work-title]').textContent=item.title;
     q('[data-work-intro]').textContent=item.intro;
     options.forEach((b,i)=>b.textContent=item.choices[i][0]);
     outcome(index);
     if(save)remember(index);
     const url=new URL(enquire.href);
     url.searchParams.set('esempio',key);
     enquire.href=url.pathname+url.search+url.hash;
   }
   options.forEach((b,i)=>b.onclick=()=>{
     outcome(i);
     remember(i);
     if(!paused)q('#work-result').animate?.([{opacity:.55},{opacity:1}],{duration:210});
   });
   jobPicker.onchange=()=>choose(jobPicker.value);
   all('[data-work-step]').forEach(b=>b.onclick=()=>{
     choose(keys[(keys.indexOf(jobPicker.value)+Number(b.dataset.workStep)+keys.length)%keys.length]);
   });
   q('[data-kitchen]').addEventListener('click',()=>choose('restaurant'));
   function restoreSheet(){
     const p=new URLSearchParams(location.search);
     const key=p.get('esempio');
     const variant=keys.includes(key)?Number(p.get('caso')):0;
     choose(key,[0,1,2].includes(variant)?variant:0,false);
   }
   restoreSheet();
   window.addEventListener('pageshow',restoreSheet);
   window.addEventListener('popstate',restoreSheet);
 }
 // A local illustration. No connection to a business, a mailbox or a calendar.
 const folder=q('#folder');
 if(folder){
   const openFolder=q('.open-folder');
   const stock=JSON.parse(q('#stock-variants').textContent);
   const stockButtons=all('[data-inventory]',folder);
   const quoteHead=q('[data-head]',folder);
   function availability(i){
     stockButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
     all('[data-explain]',folder).forEach((el,k)=>el.textContent=stock[i][k]);
     quoteHead.textContent=i?quoteHead.dataset.missing:quoteHead.dataset.standard;
     folder.classList.toggle('awaiting',!!i);
   }
   openFolder.onclick=()=>{
     availability(0);
     folder.showModal();
     folder.scrollTop=0;
   };
   q('[data-shut]',folder).onclick=()=>folder.close();
   folder.addEventListener('close',()=>openFolder.focus({preventScroll:true}));
   folder.addEventListener('click',e=>{
     if(e.target!==folder)return;
     const r=folder.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)folder.close();
   });
   stockButtons.forEach((b,i)=>b.onclick=()=>availability(i));
   // Save only the illustrative stock choice in this history entry on the way to MEG.
   q('.folder-actions a',folder).addEventListener('click',event=>{
     if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.defaultPrevented)return;
     const garageVariant=folder.classList.contains('awaiting')?1:0;
     try{history.replaceState({...history.state,garageVariant},'')}
     catch(error){if(error.name!=='SecurityError')throw error}
   });
   window.addEventListener('pageshow',()=>{
     const {garageVariant,...rest}=history.state||{};
     if(garageVariant!==0&&garageVariant!==1)return;
     try{history.replaceState(rest,'')}
     catch(error){if(error.name!=='SecurityError')throw error}
     availability(garageVariant);
     if(!folder.open)folder.showModal();
     folder.scrollTop=0;
     stockButtons[garageVariant].focus({preventScroll:true});
   });
   q('[data-print]',folder).onclick=()=>window.print();
 }
 // These illustrative cases use only the selected trade. They do not read form entries.
 const library=q('#case-library');
 const examplesByTrade=library?JSON.parse(library.textContent):null;
 function showStory(key,title){
   const data=examplesByTrade?.[key], story=q('#storia');
   if(!data||!story)return;
   const fill=(el,s)=>q(el,story).textContent=s;
   const buttons=all('.example-options button',story);
   const active=i=>buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
   story.dataset.selected=key;
   fill('[data-title]',title);
   if(!form){
     const [intro,lastLine,record,decision,first,answer,finish,second,other,alternate,missing]=data;
     q('[data-origin]').textContent=intro;
     q('[data-handoff]').textContent=lastLine;
     fill('[data-facts]',record);
     fill('[data-question-next]',decision);
     fill('[data-limit]',missing);
     function select(i){
       active(i);
       fill('[data-say]','«'+(i?other:answer)+'»');
       fill('[data-why]',i?alternate:finish);
     }
     buttons.forEach((b,i)=>{b.textContent=i?second:first;b.onclick=()=>select(i)});
     select(0);
     return;
   }
   const [,,,service,duration,taken,free,late,closing,limit]=data;
   const times=[taken,free,late], minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
   const end=s=>{const m=minutes(s)+Number(duration);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
   const accept=q('.try-order',story),receipt=q('.receipt',story);
   fill('[data-limit]',limit);
   fill('[data-facts]',t(
     'Per «'+service+'» servono '+duration+' minuti. Alle '+taken+' hai già un impegno. Alle '+free+' sei libero. Finisci alle '+closing+'.',
     service+' takes '+duration+' minutes. You’re booked at '+taken+', free at '+free+' and finish at '+closing+'.',
     service+' dauert '+duration+' Minuten. Um '+taken+' Uhr bist du belegt, um '+free+' Uhr frei. Um '+closing+' Uhr ist Schluss.'));
   function request(i){
     active(i);
     const hour=times[i],outside=minutes(end(hour))>minutes(closing);
     const message=hour===taken?t('A quell’ora non c’è posto.','That time is taken.','Diese Zeit ist belegt.'):outside?t('A quell’ora è troppo tardi.','That is too late.','Das ist zu spät.'):t('Sì, c’è posto.','Yes, that’s free.','Ja, das geht.');
     const why=hour===taken?t('Alle '+hour+' hai già un altro impegno. Alle '+free+' ci sono tutti i '+duration+' minuti necessari.', 'The '+hour+' slot is busy. At '+free+' all '+duration+' minutes are available.', 'Um '+hour+' Uhr bist du belegt. Um '+free+' Uhr sind alle '+duration+' Minuten frei.'):outside?t('Iniziando alle '+hour+' finiresti alle '+end(hour)+', oltre le '+closing+'. Iniziando alle '+free+' finisci alle '+end(free)+'.', 'Starting at '+hour+' would end at '+end(hour)+', after '+closing+'. A '+free+' start ends at '+end(free)+'.','Bei Beginn um '+hour+' Uhr wäre das Ende um '+end(hour)+' Uhr, nach '+closing+' Uhr. Mit Beginn um '+free+' Uhr endet der Termin um '+end(free)+' Uhr.'):t('Dalle '+free+' alle '+end(free)+' hai tempo per il servizio. Il posto viene riservato solo se il cliente conferma.', 'There is time from '+free+' to '+end(free)+'. The slot is only saved after confirmation.','Von '+free+' bis '+end(free)+' Uhr ist genug Zeit. Erst nach der Zusage wird gebucht.');
     fill('[data-say]','«'+message+' '+t('Vuoi confermare venerdì alle '+free+'?', 'Confirm Friday at '+free+'?', 'Freitag um '+free+' Uhr bestätigen?')+'»');
     fill('[data-why]',why);
     receipt.hidden=true;
     accept.setAttribute('aria-expanded','false');
     accept.textContent=accept.dataset.yes+' · '+free;
   }
   buttons.forEach((b,i)=>{b.textContent=times[i];b.onclick=()=>request(i)});
   accept.onclick=()=>{
     if(!receipt.hidden){request(0);buttons[0].focus();return}
     fill('[data-record]',t('Venerdì','Friday','Freitag')+' · '+free+' – '+end(free)+' · '+service+'. '+t('Il cliente riceve la conferma. Tu trovi questo spazio occupato.', 'The customer receives confirmation. Your calendar shows this time as booked.', 'Der Kunde erhält eine Bestätigung. Die Zeit steht als gebucht im Kalender.'));
     receipt.hidden=false;
     accept.setAttribute('aria-expanded','true');
     accept.textContent=accept.dataset.no;
     const r=accept.getBoundingClientRect();
     if(r.bottom>innerHeight-8||r.top<nav.offsetHeight)accept.scrollIntoView({block:'nearest',behavior:paused?'instant':'smooth'});
   };
   request(0);
 }
 const reduces=matchMedia('(prefers-reduced-motion: reduce)');
 const pause=q('#motion'), nav=q('.mast'), form=q('form.formcard');
 let paused=reduces.matches, index=0, selected=1;
 window.MEG=window.MEG||{};
 function motion(){
   root.classList.toggle('paused',paused);
   window.MEG.fermo=paused;
   pause.setAttribute('aria-label',pause.title=paused?pause.dataset.start:pause.dataset.stop);
   if(paused) q('video')?.pause();
   if(paused)q('.flare')?.getAnimations?.().forEach(a=>a.cancel());
 }
 pause.addEventListener('click',()=>{paused=!paused;motion()});
 reduces.addEventListener?.('change',()=>{paused=reduces.matches;motion()});
 function refreshPhoto(img,url){
   // A selected gallery photo may still be outside WebKit's lazy-loading distance.
   img.loading='eager';
   img.hidden=true;
   img.onload=()=>{img.hidden=false;if(!paused)img.animate?.([{opacity:0,transform:'scale(1.05)'},{opacity:1,transform:'scale(1)'}],{duration:480,easing:'ease-out'})};
   img.onerror=()=>{img.hidden=true};
   img.src=url;
   if(img.complete&&img.naturalWidth)img.hidden=false;
 }
 const requested=new URLSearchParams(location.search).get('settore');
 const start=choices.findIndex(x=>x.dataset.key===requested);
 if(form){
 const plate=q('.plate'), open=q('.open-sites');
 const controls=choices.map((item,k)=>{
   const h=q('h3',item),btn=document.createElement('button');
   pick.add(new Option(h.textContent,String(k)));
   btn.type='button';
   btn.textContent=h.textContent;
   btn.onclick=()=>selectWebsite(k);
   h.replaceChildren(btn);
   return btn;
 });
 function choose(k){
   controls.forEach((b,i)=>{b.setAttribute('aria-pressed',i===k?'true':'false')});
   const card=choices[k],d=card.dataset;
   q('h3',plate).textContent=d.name;
   const ask=q('.customer-ask strong');
   q('.arrival').textContent=d.arrival;
   showStory(d.key,d.name);
   if(ask)ask.textContent='«'+d.ask+'»';
   q('.gallery-num').textContent=String(k+1).padStart(2,'0')+'   /   '+controls[k].textContent;
   const photo=q('.gallery-photo img');
   if(photo.getAttribute('src')!==d.photo)refreshPhoto(photo,d.photo);
   open.replaceChildren(...all('a',card).map(a=>{
     const copy=a.cloneNode(true);
     copy.setAttribute('aria-label',a.textContent.trim()+' · '+controls[k].textContent+' ↗');
     return copy;
   }));
   pick.selectedIndex=k;
 }
 // Only an explicit website choice can suggest a sector. Changing the AI
 // example, a prefilled referral or a field the visitor edited stays separate.
 let chosenSite=null, suggestedSector=null;
 const sector=form.elements.sector;
 function selectWebsite(k){
   choose(k);
   chosenSite=choices[k];
 }
 function suggestSector(){
   if(!chosenSite||chosenSite!==choices[pick.selectedIndex])return;
   if(sector.value&&sector.value!==suggestedSector)return;
   const option=sector.options[Number(chosenSite.dataset.num)];
   if(!option||option.textContent.trim()!==q('h3',chosenSite).textContent.trim())return;
   sector.value=option.value;
   sector.dispatchEvent(new Event('change',{bubbles:true}));
   suggestedSector=sector.value;
 }
 sector.addEventListener('change',()=>{suggestedSector=null});
 form.addEventListener('reset',()=>{chosenSite=null;suggestedSector=null});
 for(const a of all('#offerta-web [href="#richiesta"],#prezzi [data-package]'))a.addEventListener('click',suggestSector);
 pick.addEventListener('change',()=>selectWebsite(pick.selectedIndex));
 all('.picker button').forEach((b,i)=>b.onclick=()=>selectWebsite((pick.selectedIndex+(i?1:-1)+choices.length)%choices.length));
 plate.setAttribute('aria-live','polite');
 const country=form.elements.country;
 function markets(){
   all('[data-country]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.country===(country.value||root.dataset.paese||'IT'))));
 }
 for(const b of all('[data-country]'))b.onclick=()=>{
   country.value=b.dataset.country;
   country.dispatchEvent(new Event('change',{bubbles:true}));
 };
 country.addEventListener('change',markets);
 document.addEventListener('meg:paese',markets);
 form.addEventListener('reset',()=>setTimeout(markets,0));
 window.addEventListener('pageshow',markets);
 markets();
 choose(start<0?0:start);
 }else{
   const country=new URLSearchParams(location.search).get('paese');
   if(['IT','CH'].includes(country)){
     all('a.to-web,a[hreflang],a[href$="/siti-web/"]').forEach(a=>{
       const u=new URL(a.href);
       u.searchParams.set('paese',country);
       a.href=u.pathname+u.search+u.hash;
     });
   }
 }
 const panels=all('header details');
 const close=(keep)=>panels.forEach(d=>{if(keep!==d)d.open=false});
 const notice=q('#cookie-bar'),accept=q('button',notice);
 let privacyTrigger;
 function showNotice(trigger){
   privacyTrigger=trigger;
   notice.hidden=false;
   root.style.setProperty('--notice',notice.offsetHeight+'px');
   if(trigger)accept.focus({preventScroll:true});
 }
 function dismiss(){
   notice.hidden=true;
   root.style.removeProperty('--notice');
   if(privacyTrigger){
     (privacyTrigger.getClientRects().length?privacyTrigger:q('#navBurger')).focus({preventScroll:true});
     privacyTrigger=null;
   }
 }
 accept.onclick=()=>{
   try{localStorage.setItem('meg_cookie_ok','1')}catch{}
   dismiss();
 };
 // Open the requested section on arrival, including legacy links.
 function resolveAnchor(hash){
   if(!hash||hash==='#')return;
   const el=document.getElementById(hash==='#feste'?'stagioni':hash.slice(1));
   if(!el)return;
   if(el.id==='care'||el.id==='piani-care')q('#piani-care').open=true;
   if(el.matches('details.fold')){
     el.open=true;
     requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:'instant'}));
   }
 }
 document.addEventListener('click',e=>{
   const target=e.target;
   const summ=target.closest('header summary');
   if(summ)close(summ.parentNode);
   else if(!target.closest('header details')||target.closest('a,button'))close();
   const pref=target.closest('[data-privacy]');
   if(pref)showNotice(pref);
   else if(!target.closest('#cookie-bar')&&!notice.hidden){privacyTrigger=null;dismiss()}
   const link=target.closest('a[href^="#"]');
   if(link&&!link.hasAttribute('data-mestieri'))resolveAnchor(link.hash);
 });
 document.addEventListener('focusin',e=>{
   if(!e.target.closest('header details'))close();
   if(!notice.hidden&&form?.contains(e.target)){
     const rect=e.target.getBoundingClientRect();
     if(rect.bottom>notice.getBoundingClientRect().top-10)e.target.scrollIntoView({block:'center',behavior:'instant'});
   }
 });
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'){
     const d=panels.find(x=>x.open);
     if(d){d.open=false;q('summary',d).focus()}
     else if(!document.querySelector('dialog[open]')&&!notice.hidden)dismiss();
   }
 });
 window.addEventListener('hashchange',()=>resolveAnchor(location.hash));
 resolveAnchor(location.hash);
 if(device){
 function changeSlot(i){
   selected=i;
   slots.forEach((s,j)=>s.setAttribute('aria-pressed',String(i===j)));
   device.classList.remove('booked');
   toast.replaceChildren();
   q('span',confirm).textContent=confirm.dataset.cta+' '+slots[i].textContent;
   q('.reply').textContent=q('.reply').dataset.initial;
 }
 slots.forEach((b,i)=>b.onclick=()=>changeSlot(i));
 confirm.onclick=()=>{
   if(device.classList.contains('booked')){
     changeSlot(selected);
     slots[selected].focus({preventScroll:true});
     return;
   }
   const txt=document.createElement('div'), head=document.createElement('strong'), descr=document.createElement('span');
   head.textContent=toast.dataset.booked+' · '+slots[selected].textContent;
   descr.textContent=choices[index].dataset.service+' · '+toast.dataset.day;
   txt.append(head,descr);
   toast.replaceChildren(txt);
   q('.reply').textContent=q('.reply').dataset.confirmed+' '+slots[selected].textContent+'.';
   device.classList.add('booked');
   const rect=toast.getBoundingClientRect();
   if(rect.top<nav.offsetHeight||rect.bottom>innerHeight)device.scrollIntoView({block:'center',behavior:paused?'instant':'smooth'});
   q('span',confirm).textContent=confirm.dataset.repeat;
   if(!paused)q('.flare')?.animate?.([
     {opacity:0,transform:'scale(.64)'},{opacity:1,offset:.21},{opacity:0,transform:'scale(1.28)'}
   ],{duration:880,easing:'ease-out'});
 };
 function showBusiness(k){
     index=k;
     const c=choices[index].dataset;
     q('.biz strong').textContent=c.name;
     q('.question').textContent=c.question;
     q('.position').textContent=String(index+1).padStart(2,'0');
     refreshPhoto(q('.phone-photo img'),c.photo);
     const hours=c.key==='restaurant'?['19:00','20:30','21:00']:c.key==='hotel'?['14:00','15:00','17:00']:['10:00','14:30','16:00'];
     slots.forEach((s,j)=>s.textContent=hours[j]);
     changeSlot(1);
 }
 for(const btn of all('.switch button')){
   btn.onclick=()=>showBusiness((index+Number(btn.dataset.step)+choices.length)%choices.length);
 }
 q('.biz').setAttribute('aria-live','polite');
 const sample=q('#activity-preview');
 function preview(byUser=false){
   const lines=JSON.parse(sample.selectedOptions[0].dataset.script);
   const rule=q('.my-rule span');
   showStory(sample.value,sample.selectedOptions[0].textContent);
   if(rule)rule.textContent=sample.selectedOptions[0].dataset.rule;
   all('.exchange p').forEach((line,i)=>line.textContent=lines[i]);
   if(byUser&&!paused)q('.exchange').animate?.([{opacity:.42,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
 }
 sample.addEventListener('change',()=>preview(true));
 if(start>=0)sample.value=requested;
 preview();
 window.addEventListener('pageshow',()=>preview());
 showBusiness(start<0?0:start);
 // Secretary scenarios and request. They never enter the website intake.
 const jobs=all('.job'), cases=all('.case');
 const role=q('#ai-role'),company=q('#ai-business'),rules=q('#ai-request');
 const draft=q('#ai-draft'),prepare=q('#ai-prepare'),body=q('#ai-body');
 const send=q('#ai-send'),status=q('#ai-status');
 const address=send.getAttribute('href');
 const hints=[
  rules.placeholder,
  t('Es. Usa il mio listino. Voglio approvare ogni preventivo prima che parta.','E.g. Use my price list. Let me approve each quote before sending.','Z. B. Meine Preisliste verwenden. Jedes Angebot muss ich vor dem Versand freigeben.'),
  t('Es. Dopo sette giorni prepara un promemoria gentile. Decido io se inviarlo.','E.g. Draft a friendly reminder after seven days. I decide whether to send it.','Z. B. Nach sieben Tagen eine freundliche Erinnerung entwerfen. Ich entscheide über den Versand.'),
  t('Es. Mi chiedono spesso gli orari mentre sto lavorando.','E.g. I keep getting questions about hours while I work.','Z. B. Oft fragen Kunden während der Arbeit nach den Öffnungszeiten.'),
  t('Es. I clienti mi chiedono sempre dove parcheggiare.','E.g. Customers often ask where to park.','Z. B. Kunden fragen oft nach Parkplätzen.')
 ];
 function clearDraft(){
   draft.hidden=true;
   body.value='';
   send.setAttribute('href',address);
   prepare.setAttribute('aria-expanded','false');
   status.textContent='';
 }
 function pickJob(i){
   const guide=q('[data-rule-guide]');
   if(guide && jobs[i]?.dataset.guide)guide.textContent=jobs[i].dataset.guide;
   jobs.forEach((job,n)=>{
     cases[n].hidden=n!==i;
     if(i===n)job.setAttribute('aria-current','true');
     else job.removeAttribute('aria-current');
   });
 }
 let suggested=null;
 function setBrief(i){
   if(suggested!==null&&suggested!==i){
     rules.value='';suggested=null;
     q('#ai-example').hidden=false;
   }
   role.value=i===3?'other':i===4?'questions':String(i);
   rules.placeholder=hints[i];
   clearDraft();
 }
 jobs.forEach((job,i)=>job.addEventListener('click',ev=>{
   if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
   ev.preventDefault();
   playScene(i);
   if(innerWidth<=860&&cases[i].getBoundingClientRect().bottom>innerHeight){
     cases[i].scrollIntoView({block:'nearest',behavior:paused?'instant':'smooth'});
   }
 }));
 cases.forEach(card=>{
   const buttons=all('.decide button',card),answer=q('.answer p',card);
   buttons.forEach(b=>b.onclick=()=>{
     buttons.forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
     answer.textContent=b.dataset.answer;
     if(!paused)answer.animate?.([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
   });
 });
 // A price exception and a paid invoice use fictional local data only.
 const scenarios=all('[data-hero-job]');
 const examples=all('.hero .exhibit');
 const sceneActions=[all('[data-rebate]'),all('[data-balance]')];
 function press(buttons,chosen){
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===chosen)));
 }
 function playScene(i){
   press(scenarios,i);
   all('[data-help]').forEach((el,k)=>el.hidden=k!==i);
   examples.forEach((el,k)=>{el.hidden=k!==i});
   pickJob(i);
   setBrief(i);
   if(!paused&&root.classList.contains("active")) examples[i].animate?.([{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
 }
 scenarios.forEach((b,i)=>b.onclick=()=>{
   playScene(i);
   if(innerWidth<=790 && examples[i].getBoundingClientRect().bottom>innerHeight-8){
     const top=scrollY+q('.task-rail').getBoundingClientRect().top-nav.offsetHeight-12;
     window.scrollTo({top,behavior:paused?'instant':'smooth'});
   }
 });
 let unit=12,percent=0;
 const adjust=all('.unit button');
 const note=q('#discount-note'), permission=note.textContent;
 function refreshQuote(){
   const base=unit*60, rebate=base*percent/100;
   q('#tariff').textContent=unit+' €';
   q('[data-subtotal]').textContent=base+' €';
   q('[data-total]').textContent=(base-rebate)+' €';
   q('[data-discount]').textContent=(rebate?'−':'')+rebate+' €';
   adjust[0].disabled=unit<=1;adjust[1].disabled=unit>=99;
 }
 adjust.forEach(b=>b.onclick=()=>{
   unit=Math.min(99,Math.max(1,unit+Number(b.dataset.delta)));
   refreshQuote();
 });
 sceneActions[0].forEach((b,i)=>b.onclick=()=>{
   press(sceneActions[0],i);
   percent=Number(b.dataset.rebate);
   note.textContent=i?t('Sconto approvato. Ho aggiornato la bozza.','Discount approved. I updated the draft.','Rabatt genehmigt. Entwurf aktualisiert.'):permission;
   refreshQuote();
 });
 sceneActions[1].forEach((b,i)=>b.onclick=()=>{
   press(sceneActions[1],i);
   q('[data-paid]').hidden=!i;
   q('[data-unpaid]').hidden=!!i;
 });
 const entry=new URLSearchParams(location.search).get('prova');
 const initial=entry==='solleciti'?2:entry==='appuntamenti'||requested?0:1;
 playScene(initial);
 const ruleExample=q('#ai-example');
 const jobNumber=()=>role.value==='other'?3:role.value==='questions'?4:Number(role.value);
 // A sector in a website link may personalize the simulation, never the AI enquiry.
 if(!entry&&!location.hash.startsWith('#caso-'))setBrief(3);
 q('#scena-1').addEventListener('click',ev=>{
   if(ev.target.closest('button')&&jobNumber()===3&&!rules.value&&!company.value)setBrief(1);
 });
 q('[data-from-case]').addEventListener('click',()=>{
   if(!rules.value&&!company.value)setBrief(cases.findIndex(c=>!c.hidden));
 });
 const templates=[
   t('Controlla la durata del servizio prima di proporre un orario. Fissa l’appuntamento solo dopo la conferma del cliente.', 'Check the service duration before proposing a time. Book only after the customer confirms.', 'Prüfe zuerst die Dauer der Leistung. Buche erst nach Bestätigung durch den Kunden.'),
   t('Prepara i preventivi con il mio listino. Voglio approvare ogni sconto prima che il cliente riceva l’offerta.', 'Draft quotes using my rates. I need to approve each discount before a quote goes to a customer.', 'Verwende meine Preisliste. Ich möchte jeden Rabatt vor dem Versand des Angebots freigeben.'),
   t('Prepara una bozza per le fatture scadute. Prima di inviare chiedimi se il cliente ha già pagato.', 'Draft reminders for overdue invoices. Ask me whether the customer has paid before sending.', 'Bereite Erinnerungen für fällige Rechnungen vor. Frage mich vor dem Versand nach dem Zahlungseingang.'),
   t('Mentre lavoro ricevo tanti messaggi. Mi piacerebbe capire quali risposte potrei affidare al segretario.', 'I get lots of messages when I’m busy. Which of them could the secretary handle?', 'Während der Arbeit bekomme ich viele Nachrichten. Welche könnte das Sekretariat übernehmen?'),
   t('I clienti chiedono spesso i nostri orari e come arrivare. Vorrei poter rispondere anche quando sono impegnato.', 'Customers often ask about hours and directions. I’d like help with that when I’m busy.', 'Kunden fragen oft nach Öffnungszeiten und Anfahrt. Dabei brauche ich Hilfe.')
 ];
 function checkExample(){ruleExample.hidden=rules.value.length!==0}
 rules.addEventListener('input',()=>{suggested=null;checkExample()});
 ruleExample.onclick=()=>{
   if(!rules.value){suggested=jobNumber();rules.value=templates[suggested]}
   checkExample();clearDraft();rules.focus({preventScroll:true});
 };
 checkExample();
 all('[data-note],[data-own]').filter(a=>a.matches('.example-brief,[data-own]')).forEach(link=>link.addEventListener('click',ev=>{
   if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
   if((rules.value&&suggested===null)||company.value.trim())return;
   const newJob=link.hasAttribute('data-own')?3:Number(link.dataset.activity)===3?4:Number(link.dataset.activity);
   setBrief(newJob);
   rules.value=link.dataset.note||'';
   suggested=rules.value?newJob:null;
   checkExample();
 }));
 function fromHash(hash){
   const i=cases.findIndex(el=>hash==='#'+el.id);
   if(i<0)return;
   playScene(i);
   requestAnimationFrame(()=>cases[i].scrollIntoView({block:'start',behavior:'instant'}));
 }
 fromHash(location.hash);
 window.addEventListener('hashchange',()=>fromHash(location.hash));
 // Only a dedicated link to an example selects a task. No visitor text is read from the URL.
 const notes=JSON.parse(q('#work-notes').textContent);
 const jobKey=new URLSearchParams(location.search).get('esempio');
 hints[5]=t('Es. Vorrei controllare gli ordini e le scorte di fine giornata.','E.g. Check orders and stock at the end of each day.','Z. B. Bestellungen und Lagerbestand am Abend prüfen.');
 templates[5]=Object.hasOwn(notes,jobKey)?notes[jobKey]:notes.other;
 if(location.hash==='#progetto-ai' && !entry && !requested && Object.hasOwn(notes,jobKey) && !rules.value && !company.value){
   setBrief(5);
   suggested=5;
   rules.value=templates[5];
   checkExample();
   q('.brief-copy blockquote').textContent='«'+templates[5]+'»';
   q('.compose-info').textContent=t('Abbiamo riportato il compito che hai scelto. Cambia il testo come vuoi e premi “Prepara la mia email”. Decidi tu se spedirla dalla tua posta.','We added the example you picked. Edit it, then choose “Prepare my request”. You decide whether to send it from your email app.','Wir haben dein Beispiel übernommen. Passe es an und wähle „Anfrage vorbereiten“. Du entscheidest, ob du die E-Mail versendest.');
 }
 role.onchange=()=>{
   const i=jobNumber();
   if(i<cases.length)playScene(i);else setBrief(i);
 };
 [company,rules].forEach(field=>field.addEventListener('input',clearDraft));
 prepare.onclick=()=>{
   const companyName=company.value.trim(),notes=rules.value.trim();
   const lines=[t('Buongiorno MEG,','Hello MEG,','Hallo MEG,'),''];
   const topic=role.selectedOptions[0].textContent;
   if(jobNumber()===3){
     lines.push(topic+t(' per la mia attività. Quali richieste dei clienti potrei affidare a un segretario AI?', '. Which customer requests could an AI secretary handle for me?', '. Welche Kundenanfragen könnte ein KI-Sekretariat für mich übernehmen?'));
   }else{
     lines.push(t('vorrei un preventivo per un segretario AI su misura.','I would like a quote for a custom AI secretary.','ich möchte ein Angebot für ein KI-Sekretariat nach Maß.'),'',t('Compito','Task','Aufgabe')+' — '+topic);
   }
   if(companyName)lines.push(t('Attività','Business','Betrieb')+' — '+companyName);
   if(notes)lines.push(t('La mia richiesta','My request','Mein Anliegen')+' — '+notes);
   lines.push('',t('Possiamo valutare insieme tempi e costi? Grazie.','Could we discuss timing and costs? Thank you.','Können wir den Zeitrahmen und die Kosten besprechen? Vielen Dank.'));
   body.value=lines.join('\n');
   const title=jobNumber()===3?t('Vorrei un consiglio sul segretario AI','Advice about an AI secretary','Beratung zum KI-Sekretariat'):t('Richiesta di preventivo per segretario AI','Quote for a custom AI secretary','Anfrage für ein KI-Sekretariat');
   const safe=body.value.toWellFormed?.()||body.value;
   send.setAttribute('href',address+'?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(safe.replace(/\r?\n/g,'\r\n')));
   draft.hidden=false;
   status.textContent=t('L’email è pronta. Per inviarla, apri la tua posta e premi Invia. Se non si apre, copia il testo e scrivi a info@megwebstudio.com.','Nothing was sent. Open your email app or copy the text and write to info@megwebstudio.com.','Nichts wurde gesendet. Öffne dein E-Mail-Programm oder kopiere den Text und schreibe an info@megwebstudio.com.');
   prepare.setAttribute('aria-expanded','true');
   draft.scrollIntoView({block:'nearest',behavior:paused?'instant':'smooth'});
   body.focus({preventScroll:true});
 };
 q('#ai-copy').onclick=async()=>{
   try{
     await navigator.clipboard.writeText(body.value);
     status.textContent=t('Testo copiato. Puoi inviarlo a info@megwebstudio.com.','Text copied. Send it to info@megwebstudio.com.','Text kopiert. Du kannst ihn an info@megwebstudio.com senden.');
   }catch{
     body.focus();body.select();
     status.textContent=t('Testo selezionato. Usa Copia sul tuo dispositivo.','Text selected. Use Copy on your device.','Text markiert. Wähle auf deinem Gerät „Kopieren“.');
   }
 };
 }
 const mail=q('#write-meg');
 if(mail?.showModal){
   for(const link of all('.mast a[href="mailto:info@megwebstudio.com"],.help-line a')){
     link.setAttribute('href','#write-meg');
     link.setAttribute('aria-haspopup','dialog');
     link.addEventListener('click',ev=>{
       ev.preventDefault();
       mail.showModal();
       q('.copy-mail',mail).textContent=t('Copia indirizzo','Copy address','Adresse kopieren');
     });
   }
   q('.dismiss',mail).onclick=()=>mail.close();
   mail.addEventListener('click',event=>{if(event.target===mail){const b=mail.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)mail.close()}});
   q('.copy-mail',mail).onclick=async ev=>{
     const btn=ev.currentTarget, address=q('a',mail);
     try{await navigator.clipboard.writeText(address.textContent);btn.textContent=btn.dataset.copied}
     catch{const selection=getSelection();selection.selectAllChildren(address);btn.textContent=t('Indirizzo selezionato. Usa Copia.','Address selected. Use Copy.','Adresse markiert. Bitte kopieren.')}
   };
 }
 const sections=all('.mast nav a[href^="#"]').map(link=>[link,q(link.hash)]);
 function scrollState(){
   nav.classList.toggle('fixed',scrollY>20);
   for(const [link,section] of sections){
     const box=section.getBoundingClientRect();
     const hit=box.height>0&&box.top<=innerHeight*.34&&box.bottom>innerHeight*.34;
     if(hit&&!link.hasAttribute('aria-current'))link.setAttribute('aria-current','location');
     if(!hit)link.removeAttribute('aria-current');
   }
 }
 window.addEventListener('scroll',scrollState,{passive:true});
 window.addEventListener('resize',()=>{if(!notice.hidden)root.style.setProperty('--notice',notice.offsetHeight+'px')});
 const film=q('#showcase video');
 if(film&&'IntersectionObserver' in window)new IntersectionObserver(items=>{if(!items[0].isIntersecting)film?.pause()}).observe(film);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)film?.pause()});
 root.classList.add('active');
 motion();
 scrollState();
 // Cache both bundles at the current display size. Compositing moves the
 // light between resizes without redrawing the paths on every animation frame.
 const first=q('#signal'), second=first.cloneNode(false);
 first.className=second.className='filament';
 second.removeAttribute('id');
 first.after(second);
 const backdrop=q('.ambient');
 const flare=document.createElement('span');
 flare.className='flare';
 backdrop.append(flare);
 let W,H,small,resizeJob;
 function size(){
   const w=backdrop.clientWidth,h=backdrop.clientHeight;
   if(!w||!h)return;
   const dpi=Math.min(devicePixelRatio||1,1.65,2050/w);
   const newW=Math.round(w*dpi),newH=Math.round(h*dpi);
   if(W===newW&&H===newH)return;
   W=newW; H=newH; small=w<=790;
   for(const [k,surface] of [first,second].entries()){
     surface.width=W;surface.height=H;
     const ctx=surface.getContext('2d',{alpha:true});
     if(ctx)paint(ctx,k);
   }
 }
 function drawLine(k,u){
   const path=new Path2D(), end=small?86:135;
   const speed=.37;
   for(let j=0;j<=end;j++){
     const x=j/end*1.12-.06;
     const t=u-.5;
     const a=Math.sin(x*5.25+speed)*.021;
     const drift=Math.sin(x*7.7-speed*.83+u*1.35)*.015;
     const top=small ? .70 : .685;
     let y;
     if(!k) {
       const fold=Math.sin(7.7*x-2.53+Math.sin(speed)*.22);
       y=top+.205*Math.sin(x*4.89+.10)-.286*Math.exp(-(((x-.673)/.135)**2))+.067*Math.sin(x*12.98-.92)+a;
       y+=t*(.105+.25*fold)+.175*Math.sin(u*3.4+1.6*x)*Math.exp(-(((x-.655)/.278)**2))+.07*drift;
     }else{
       y=top+.127+.122*Math.sin(5.1*x-.93)+.02*Math.cos(speed+6.46*x)-.35*Math.exp(-(((x-.975)/.19)**2));
       y+=t*(.162*Math.sin(x*10.4-1.6+Math.sin(speed*.42)*.5)-.08)+.014*Math.sin(x*7+u*4+speed);
     }
     if(small)y=.635+(y-.61)*.71+.075*Math.sin(x*3.6-.75);

     if(j===0)path.moveTo(x*W,y*H);else path.lineTo(x*W,y*H);
   }
   return path;
 }
 function paint(ctx,k){
   ctx.globalCompositeOperation='lighter';
   const color=ctx.createLinearGradient(0,0,W,0);
   for(const [x,c] of [[0,'#1f51c7'],[.21,'#2d5fe8'],[.43,'#318cff'],[.57,'#748bff'],[.73,'#9852ed'],[.86,'#ab51eb'],[1,'#fc7dac']])color.addColorStop(x,c);
   ctx.strokeStyle=color;
   const width=W/(small?550:1380);
     const count=small?65:98;
     for(let i=0;i<count;i++){
       let u=i/(count-1),shape=Math.sin(Math.PI*u);
       const path=drawLine(k,u);
       let power=Math.pow(shape,.9)*(k ? .52 : 1)*(.42+.24*Math.cos(u*14)+.28*Math.cos(u*31));
       ctx.globalAlpha=Math.min(.59,(.135+.39*power));
       ctx.lineWidth=(i%7===0?1.32:.78)*width;
       ctx.stroke(path);
       if(i%4===0){
         ctx.globalAlpha=.018+.035*power;ctx.lineWidth=width*17;ctx.stroke(path);
         ctx.globalAlpha=.004+.012*power;ctx.lineWidth=width*56;ctx.stroke(path);
       }
     }
 }
 let visible=true;
 function syncMotion(){backdrop.classList.toggle('still',document.hidden||!visible)}
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
   visible=entries[0].isIntersecting;
   syncMotion();
 }).observe(hero);
 const schedule=()=>{clearTimeout(resizeJob);resizeJob=setTimeout(size,110)};
 if('ResizeObserver' in window)new ResizeObserver(schedule).observe(backdrop);
 window.addEventListener('resize',schedule);
 document.addEventListener('visibilitychange',syncMotion);
 size();syncMotion();
})();
