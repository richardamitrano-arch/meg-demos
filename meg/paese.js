/* MEG Web Studio · in che valuta si leggono i prezzi. Fonte: verifiche/apple/paese.js, copiata da componi_apple.py.
   Franchi per chi si collega dalla Svizzera, euro per chi si collega dall'Italia: vale anche con una VPN.
   Il Paese lo dice il negozio MEG su Shopify, lo stesso dove si paga: risponde con la sigla del Paese da cui arriva la connessione.
   Finché non risponde, o se non risponde, vale il dispositivo: franchi se è impostato sulla Svizzera, altrimenti euro.
   Chi sceglie il Paese da sé, o arriva con «?paese=» nel link, vede quello che ha scelto. Non si salva niente. */
(function(){
  'use strict';
  var d=document, w=window, root=d.documentElement;
  var it=d.getElementById('paese-it'), ch=d.getElementById('paese-ch');           // la prima pagina
  if(!ch&&!d.querySelector('select[name="country"],.eur')){return}                 // la pagina dei siti; ristoranti e parrucchieri
  if(/[?&]paese=(IT|CH)(?:&|$)/.test(w.location.search)){return}

  var chosen=false, shown='';
  if(ch){[it,ch].forEach(function(r){r.addEventListener('click',function(e){if(e.isTrusted){chosen=true}})})}
  function show(country){
    if(chosen||country===shown){return}
    shown=country;
    root.setAttribute('data-paese',country);
    if(ch){
      (country==='CH'?ch:it).checked=true;
      ch.dispatchEvent(new w.Event('change',{bubbles:true}));
    }
    d.dispatchEvent(new w.Event('meg:paese'));
  }

  var zone='', nav=w.navigator, languages=(nav.languages&&nav.languages.join(','))||nav.language||'';
  try{zone=w.Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  show(zone==='Europe/Zurich'||/(?:^|,)[a-z]{2,3}-CH(?:,|$)/i.test(languages)?'CH':'IT');

  if(!w.fetch||!w.AbortController){return}
  var stop=new w.AbortController();
  w.setTimeout(function(){stop.abort()},5000);
  w.fetch('https://megwebstudio.myshopify.com/cdn-cgi/trace',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:stop.signal})
    .then(function(r){return r.ok?r.text():''})
    .then(function(text){var m=/^loc=(CH|IT)$/m.exec(text);if(m){show(m[1])}})
    .catch(function(){});
})();
