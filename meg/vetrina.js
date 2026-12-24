/* This preview stays in memory. No remote rendering, tracking or persistence. */
(() => {
 'use strict';
 const menu=document.querySelector('#mestieri'), form=document.querySelector('form.formcard');
 if(!menu || !form || typeof menu.showModal!=='function')return;
 const locale=document.documentElement.lang.slice(0,2);
 const t=(it,en,de)=>({en,de})[locale]||it;
 const collection={
  beauty:['01','soft',0,2,t('Tempo per te.','Time for you.','Zeit für dich.'),t('Manicure','Manicure','Maniküre'),t('Trattamento viso','Facial','Gesichtspflege')],
  barber:['02','studio',0,3,t('La tua poltrona ti aspetta.','Your chair is ready.','Dein Platz wartet.'),t('Taglio','Haircut','Haarschnitt'),t('Taglio e barba','Haircut & shave','Schnitt und Bart')],
  restaurant:['03','tavola',1,0,t('Ci vediamo a cena.','See you at dinner.','Bis zum Abendessen.'),t('Tavolo per 2','Table for two','Tisch für zwei'),t('Tavolo per 4','Table for four','Tisch für vier')],
  fitness:['04','sport',0,3,t('Trova il tuo ritmo.','Find your pace.','Finde deinen Rhythmus.'),t('Lezione di prova','Trial class','Probetraining'),t('Allenamento','Training','Training')],
  professional:['05','studio',0,2,t('Iniziamo da un incontro.','Let’s meet.','Lernen wir uns kennen.'),t('Consulenza','Consultation','Beratung'),t('Primo incontro','First meeting','Erstgespräch')],
  automotive:['06','sport',0,3,t('Riparti da qui.','Back on the road.','Zurück auf die Straße.'),t('Cambio gomme','Tyre change','Reifenwechsel'),t('Tagliando','Service','Inspektion')],
  retail:['07','soft',0,2,t('Vieni a scoprire la collezione.','Explore the collection.','Entdecke die Kollektion.'),t('Ritiro in negozio','Collection','Abholung'),t('Prova in negozio','Fitting','Anprobe')],
  hotel:['08','tavola',0,2,t('Il tuo prossimo risveglio.','Wake up here.','Hier aufwachen.'),t('Camera singola','Single room','Einzelzimmer'),t('Camera doppia','Double room','Doppelzimmer')],
  construction:['09','sport',2,3,t('Parliamo del tuo progetto.','Tell us about your project.','Erzähl uns von deinem Projekt.'),t('Sopralluogo','Site visit','Besichtigung'),t('Preventivo','Quote','Angebot')]
 };
 const fields=form.elements;
 function node(tag,parent,cls,value) {
  const x=document.createElement(tag);
  if(cls)x.className=cls;
  if(value!==undefined)x.textContent=value;
  if(tag==='button')x.type='button';
  if(parent)parent.appendChild(x);
  return x;
 }
 const list=menu.querySelector('.meg-index');
 const intro=menu.querySelector('p');
 intro.textContent=t('Scegli il settore. Per vedere il tuo nome sul sito, scrivilo qui.','Choose a sector. Add your business name to see it on the site.','Wähle die Branche. Gib deinen Firmennamen für eine Vorschau ein.');
 const wrap=node('div',null,'vp-intro');
 const label=node('label',wrap,'',t('Nome attività · facoltativo','Business name · optional','Firmenname · optional'));
 const name=node('input',wrap);
 name.type='text';name.maxLength=75;name.autocomplete='off';name.id='vp-nome';name.spellcheck=false;name.dir='auto';
 name.placeholder=t('Es. Studio Aurora','E.g. Aurora Studio','Z. B. Atelier Aurora');
 label.htmlFor=name.id;
 name.setAttribute('aria-describedby','vp-privacy');
 node('small',wrap,'',t('Solo su questo dispositivo fino all’invio del modulo.','Stays on this device until you submit the form.','Bleibt bis zum Absenden auf diesem Gerät.')).id='vp-privacy';
 list.before(wrap);
 const clean=s=>s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ');
 const backText=t('Cambia settore','Change sector','Branche wechseln');
 const chooser=node('dialog',document.body);
 chooser.id='meg-provino';chooser.setAttribute('aria-labelledby','vp-title');
 const top=node('div',chooser,'vp-top');
 const back=node('button',top,'vp-reset','‹ '+backText);
 node('strong',top,'',t('Anteprima privata','Private preview','Private Vorschau'));
 const close=node('button',top,'vp-close','×');
 close.setAttribute('aria-label',t('Chiudi','Close','Schließen'));
 const main=node('div',chooser,'vp-layout');
 const art=node('div',main,'vp-art');
 const img=node('img',art);img.alt='';img.decoding='async';
 const imprint=node('div',art,'vp-imprint');
 const sector=node('div',imprint,'vp-sector');
 const title=node('h2',imprint);title.dir='auto';title.id='vp-title';
 const sub=node('div',imprint,'vp-sub');
 const swatch=node('button',art,'vp-change',t('Cambia foto','Switch photo','Foto wechseln'));
 const panel=node('div',main,'vp-panel');
 const caption=node('p',panel,'vp-caption',t('Esempio illustrativo. Nessuna prenotazione o comunicazione reale.','Illustrative preview. No bookings or messages will be sent.','Beispielansicht. Keine echte Buchung oder Nachricht.'));
 const makeGroup=(parent,text,options,key)=>{
   const group=node('fieldset',parent,'vp-group');
   node('legend',group,'',text);
   const rail=node('div',group,'vp-rail');
   const choices=options.map((caption,i)=>{
    const b=node('button',rail,'',caption);
    b.setAttribute('aria-pressed','false');
    b.onclick=()=>{state[key]=i;if(key==='service'||key==='day')state.hour=null;render()};
    return b;
   });
   return {choices,group};
 };
 const service=makeGroup(panel,t('Servizio','Service','Leistung'),['',''],'service');
 const day=makeGroup(panel,t('Giorno','Day','Tag'),[t('Venerdì','Friday','Freitag'),t('Sabato','Saturday','Samstag')],'day');
 const hour=makeGroup(panel,t('Orario','Time','Uhrzeit'),['','',''],'hour');
 const diary=node('div',panel,'vp-diary');
 diary.setAttribute('role','status');
 const foot=node('div',chooser,'vp-foot');
 const pkg=makeGroup(foot,t('Sito da provare','Website to try','Website auswählen'),['Standard','Premium AI'],'plan');
 const info=node('div',foot,'vp-info');
 const submit=node('button',foot,'vp-go',t('Richiedi la demo gratuita','Request my free demo','Kostenlose Demo anfragen')+' ↗');
 let state={},lastFocus=null,choice=null;
 document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-mestieri]');
  if(trigger)lastFocus=trigger;
 },true);
 function render() {
   for(const [key,ref] of Object.entries({service,day,hour,plan:pkg})){
    ref.choices.forEach((b,i)=>{
     b.setAttribute('aria-pressed',String(i===state[key]));
     if(key==='hour')b.disabled=state.service===null||state.day===null;
    });
   }
   const ready=state.hour!==null;
   diary.textContent=ready?t('In agenda','Schedule','Kalender')+' · '+[service.choices[state.service],day.choices[state.day],hour.choices[state.hour]].map(b=>b.textContent).join(' · '):
     t('Scegli il servizio, il giorno e l’ora.','Choose a service, day and time.','Leistung, Tag und Uhrzeit wählen.');
   const market=fields.country.value||document.documentElement.dataset.paese;
   const it=(state.plan?299:199)+' €',ch='CHF '+(state.plan?549:449);
   const price=market==='IT'?it:market==='CH'?ch:'IT '+it+'  /  CH '+ch;
   info.textContent=price+' · '+t('una tantum','one time','einmalig')+'. '+(state.plan?
    t('Qui provi l’agenda Premium AI.','Try the Premium AI calendar here.','Hier testest du den Premium-AI-Kalender.'):
    t('Standard non include l’agenda Premium AI mostrata sopra.','Standard excludes the Premium AI calendar above.','Standard enthält den gezeigten Premium-AI-Kalender nicht.'));
 }
 function preview(a,k) {
  const spec=collection[k];
  if(!lastFocus)lastFocus=a;
  state={service:null,day:null,hour:null,plan:fields.package.value==='starter'?0:1};
  chooser.dataset.look=spec[1];title.textContent=clean(name.value);
  title.dataset.long=title.textContent.length>25?'y':'n';
  sub.textContent=spec[4];sector.textContent=fields.sector.options[Number(spec[0])].textContent;
  let alt=false;
  function show() {
   img.src='/meg/assets/photos/'+k+'/'+spec[alt?3:2]+'.jpg';
   swatch.setAttribute('aria-pressed',String(alt));
  }
  show();swatch.onclick=()=>{alt=!alt;show()};
  const times=k==='restaurant'?['19:00','20:30','21:00']:k==='hotel'?['14:00','15:00','17:00']:['10:00','14:30','16:00'];
  service.choices.forEach((b,i)=>b.textContent=spec[5+i]);
  hour.choices.forEach((b,i)=>b.textContent=times[i]);
  submit.onclick=()=>{
    fields.business_name.value=title.textContent;
    fields.sector.selectedIndex=Number(spec[0]);
    fields.package.value=state.plan?'premium_ai':'starter';
    choice=[fields.sector.value,fields.package.value,title.textContent];
    fields.meg_variant.value=state.hour===null?'nome':'agenda';
    fields.package.dispatchEvent(new Event('change',{bubbles:true}));
    chooser.close('request');
    document.querySelectorAll('dialog[open]').forEach(x=>{if(x===menu)x.close()});
    location.hash='richiesta';
    const target=fields.email.value?fields.business_name:fields.email;
    target.focus({preventScroll:true});
    document.getElementById('richiesta').scrollIntoView({block:'start',behavior:'instant'});
    // After anchor navigation, keep the focused input clear of the fixed privacy notice.
    // Leave the notice and the visitor's preference untouched.
    const viewport=window.visualViewport;
    let active=true,frame=0,settle=0;
    const gestures=['pointerdown','touchstart','wheel','keydown'];
    function onGesture(event){
      // Entering text can precede keyboard dismissal. Navigation or manual
      // scrolling must always take precedence over automatic alignment.
      if(event.type==='keydown' && (event.key.length===1 ||
          ['Backspace','Delete','Shift','AltGraph','Dead','Process'].includes(event.key)))return;
      finish();
    }
    function finish(){
      active=false;
      clearTimeout(settle);
      cancelAnimationFrame(frame);
      window.removeEventListener('resize',schedule);
      viewport?.removeEventListener('resize',schedule);
      target.removeEventListener('blur',finish);
      for(const event of gestures)
        window.removeEventListener(event,onGesture,true);
    }
    function align(){
      if(!active)return;
      if(document.activeElement!==target){finish();return}
      const field=target.getBoundingClientRect();
      const notice=document.getElementById('cookie-bar')?.getBoundingClientRect();
      const top=(viewport?.offsetTop||0)+64;
      let bottom=(viewport?.offsetTop||0)+(viewport?.height||innerHeight)-16;
      if(notice&&notice.left<field.right&&notice.right>field.left&&notice.top>top)
        bottom=Math.min(bottom,notice.top-16);
      // During a keyboard resize Chromium can briefly restore the original
      // top offset. Start within the smaller viewport, below the sticky header.
      const narrow=innerWidth<=800;
      const room=bottom-top-field.height;
      if(room<0)return;
      if(field.bottom>bottom||field.top<top||(narrow&&field.top>top+100)){
        const inset=narrow?Math.min(54,room/2):room/2;
        window.scrollBy({top:field.top-top-inset,behavior:'instant'});
      }
    }
    function schedule(){
      align();
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(align);
      // A late layout change can follow the last resize, especially in WebKit.
      clearTimeout(settle);
      settle=setTimeout(align,260);
    }
    // A mobile keyboard may shrink the visual viewport or the entire embedded view.
    // Handle dismissal too, even after typing. Blur or navigation ends the listener.
    target.addEventListener('blur',finish);
    window.addEventListener('resize',schedule);
    viewport?.addEventListener('resize',schedule);
    for(const event of gestures)
      window.addEventListener(event,onGesture,{capture:true,passive:true});
    schedule();
    setTimeout(align,450);
    setTimeout(align,1100);
  };
  render();menu.close();chooser.showModal();chooser.scrollTop=0;back.focus({preventScroll:true});
 }
 list.addEventListener('click',e=>{
   const a=e.target.closest('a');if(!a||!clean(name.value))return;
   const key=new URL(a.href).pathname.split('/')[3];
   if(!Object.hasOwn(collection,key))return;
   e.preventDefault();e.stopPropagation();preview(a,key);
 });
 back.onclick=()=>{chooser.close('back');menu.showModal();name.focus()};
 close.onclick=()=>chooser.close();
 chooser.addEventListener('close',()=>{if(!menu.open&&chooser.returnValue!=='request'){const target=lastFocus?.getClientRects().length?lastFocus:[...document.querySelectorAll('[data-mestieri]')].find(x=>x.getClientRects().length);target?.focus({preventScroll:true})}chooser.returnValue=''});
 name.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();list.querySelector('a').focus()}});
 function invalidate(){
   if(choice && [fields.sector.value,fields.package.value,fields.business_name.value].some((v,i)=>choice[i]!==v)){
    choice=null;fields.meg_variant.value='classica';
   }
 }
 form.addEventListener('change',invalidate);fields.business_name.addEventListener('input',invalidate);
 form.addEventListener('reset',()=>{choice=null;name.value=''});
 if(location.hash==='#anteprima'){
  menu.showModal();menu.scrollTop=0;
 }
})();
