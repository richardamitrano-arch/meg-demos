(()=>{
'use strict';
const p=new URLSearchParams(location.search),lang=['de','en'].includes(p.get('lang'))?p.get('lang'):'it';
const t=(it,en,de)=>({it,en,de})[lang], country=p.get('paese'),origin=p.get('meg_origin');
const sector=location.pathname.split('/')[3],premium=location.pathname.includes('/premium/');
const request=document.querySelector('.meg-request');
function add(u,language){
 if(['IT','CH'].includes(country)) u.searchParams.set('paese',country);
 if(['barber','restaurant','maps','referral'].includes(origin))u.searchParams.set('meg_origin',origin);
 if(language&&lang!=='it')u.searchParams.set('lang',lang);
 return u.pathname+u.search+u.hash;
}
document.querySelectorAll('a[href$=".html"]').forEach(a=>{const u=new URL(a.href);if(u.origin===location.origin)a.href=add(u,true)});
const link=new URL(request.href);
if(lang!=='it')link.pathname='/'+lang+'/';
request.href=add(link,false);
request.textContent=t('Richiedi la tua demo','Request a demo','Demo anfragen');
request.parentElement.lang=lang;
request.previousElementSibling.textContent=t('Esempio MEG · attività e nomi di fantasia','MEG example · fictional business','MEG-Beispiel · fiktiver Betrieb');
document.querySelectorAll('a[href*="meg_origin=demo"]').forEach(a=>{a.href=request.href;a.lang=lang;a.textContent=request.textContent});
if(!premium)return;
const options={
 barber:[t('Taglio','Haircut','Haarschnitt'),t('Taglio e barba','Haircut and shave','Schnitt und Bart')],
 restaurant:[t('Tavolo per 2','Table for 2','Tisch für 2'),t('Tavolo per 4','Table for 4','Tisch für 4')],
 beauty:[t('Manicure','Manicure','Maniküre'),t('Trattamento viso','Facial','Gesichtspflege')],
 hotel:[t('Camera singola','Single room','Einzelzimmer'),t('Camera doppia','Double room','Doppelzimmer')],
 automotive:[t('Cambio gomme','Tyre change','Reifenwechsel'),t('Tagliando','Service','Inspektion')],
 fitness:[t('Lezione di prova','Trial class','Probestunde'),t('Allenamento','Training','Training')],
 construction:[t('Sopralluogo','Site visit','Besichtigung'),t('Preventivo','Quote','Angebot')],
 retail:[t('Ritiro in negozio','Collection','Abholung'),t('Prova in negozio','Fitting','Anprobe')],
 professional:[t('Consulenza','Consultation','Beratung'),t('Prima visita','First meeting','Erstgespräch')]
};
const fab=document.getElementById('chatFab');
const label=t('Prova la prenotazione','Try booking','Buchung testen');
fab.lang=lang;fab.setAttribute('aria-label',label);fab.setAttribute('aria-haspopup','dialog');fab.append(label);
const d=document.createElement('dialog'); d.lang=lang; d.id='meg-example';d.setAttribute('aria-labelledby','meg-example-title');
document.body.appendChild(d);
function make(tag,cls,text,parent=d){
 const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.appendChild(el);return el
}
const close=make('button','meg-close','×');close.setAttribute('aria-label',t('Chiudi','Close','Schließen'));close.onclick=()=>d.close();
make('h2','meg-title',label).id='meg-example-title';
make('p','meg-caption',t('Simulazione. Nessuna prenotazione reale, nessun invio.','Simulation only. Nothing is booked or sent.','Simulation. Es wird nichts gebucht oder gesendet.'));
const values=['','',''],groups=[];
function group(index,title,choices){
 const id='meg-step-'+index;
 make('div','meg-step',title).id=id;
 const holder=make('div','meg-holder','');groups.push(holder);holder.role='group';holder.setAttribute('aria-labelledby',id);
 for(const v of choices){
   const b=make('button','',v,holder);b.setAttribute('aria-pressed','false');
   b.onclick=()=>{
    values[index]=v;
    if(index!==2)values[2]='';
    update()
   };
 }
}
group(0,t('1 · Scelta del cliente','1 · Customer choice','1 · Kundenwunsch'),options[sector]);
group(1,t('2 · Giorno','2 · Day','2 · Tag'),[t('Venerdì','Friday','Freitag'),t('Sabato','Saturday','Samstag')]);
group(2,t('3 · Orario','3 · Time','3 · Uhrzeit'),sector==='restaurant'?['19:00','20:30','21:00']:sector==='hotel'?['14:00','15:00','17:00']:['10:00','14:30','16:00']);
const diary=make('div','meg-diary','');diary.setAttribute('role','status');diary.setAttribute('aria-live','polite');
make('span','',t('Agenda del titolare · esempio','Owner’s diary · example','Terminkalender · Beispiel'),diary);
const entry=make('strong','','',diary),slot=make('span','','',diary);
function update(){
 groups.forEach((g,i)=>Array.from(g.children).forEach(b=>{
   b.disabled=i===2&&(!values[0]||!values[1]);b.setAttribute('aria-pressed',String(b.textContent===values[i]));
 }));
 entry.textContent=values[2]?values[1]+' · '+values[2]:t('Nessuna prenotazione','No booking yet','Noch keine Buchung');
 slot.textContent=values[2]?values[0]:t('Scegli servizio, giorno e ora.','Choose a service, day and time.','Leistung, Tag und Uhrzeit wählen.');
}
update();
make('a','',t('Voglio una demo così','Request my own demo','Eigene Demo anfragen')).href=request.href;
let opener=fab;
fab.onclick=()=>{opener=fab;d.showModal()};
d.addEventListener('close',()=>opener.focus({preventScroll:true}));
document.querySelectorAll('a[data-simula]').forEach(a=>a.addEventListener('click',event=>{if(d.showModal){event.preventDefault();opener=a;d.showModal()}}));
d.addEventListener('click',e=>{if(e.target===d&&e.target.getBoundingClientRect().left>e.clientX)d.close()});
if(p.get('prova')==='1'&&d.showModal)d.showModal();
})();
