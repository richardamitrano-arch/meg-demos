/* MEG Web Studio · landing in stile Apple. Composto da verifiche/apple/componi_apple.py: non modificare a mano. */
(function(){
  var d=document;
  var TX=({en:['Play the video','Pause the video'],de:['Video abspielen','Video anhalten']})[d.documentElement.lang]||['Riproduci il video','Metti in pausa il video'];
  var els=[].slice.call(d.querySelectorAll('.reveal'));
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')})}
  else{
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{threshold:.1,rootMargin:'0px 0px -5% 0px'});
    els.forEach(function(e){io.observe(e)});
  }
  var nav=d.getElementById('nav');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var par=[].slice.call(d.querySelectorAll('[data-par]')), stage=d.querySelector('.stage'), tick=false;
  function onScroll(){
    nav.classList.toggle('scrolled',window.scrollY>8);
    if(!stage) return;
    if(reduce||window.innerWidth<577){par.forEach(function(e){e.style.transform=''});return}
    var r=stage.getBoundingClientRect(), vh=window.innerHeight;
    var p=Math.max(-1,Math.min(1,((r.top+r.height/2)-vh/2)/vh));
    par.forEach(function(e){e.style.transform='translate3d(0,'+(p*parseFloat(e.getAttribute('data-par'))).toFixed(1)+'px,0)'});
  }
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){tick=false;onScroll()})}},{passive:true});
  window.addEventListener('resize',onScroll);
  onScroll();
  var paese=[].slice.call(d.querySelectorAll('input[name="paese"]'));
  function valuta(){d.documentElement.setAttribute('data-cur',d.getElementById('paese-ch').checked?'chf':'eur')}
  paese.forEach(function(i){i.addEventListener('change',valuta)});
  valuta();
  var rail=d.getElementById('rail'), btns=[].slice.call(d.querySelectorAll('.rail-nav button'));
  function step(){var c=rail.querySelector('.card');return c?c.getBoundingClientRect().width+20:340}
  function upd(){var max=rail.scrollWidth-rail.clientWidth-2;btns[0].disabled=rail.scrollLeft<=2;btns[1].disabled=rail.scrollLeft>=max}
  btns.forEach(function(b){b.addEventListener('click',function(){rail.scrollBy({left:step()*parseInt(b.getAttribute('data-dir'),10),behavior:reduce?'auto':'smooth'})})});
  rail.addEventListener('scroll',upd,{passive:true});
  window.addEventListener('resize',upd);
  upd();
  var film=d.querySelector('.film video'), fb=d.querySelector('.film-btn');
  if(film&&fb){
    var fermo=reduce;
    var stato=function(){var p=film.paused;fb.classList.toggle('is-paused',p);fb.setAttribute('aria-label',p?TX[0]:TX[1])};
    var parti=function(){var q=film.play();if(q&&q.catch){q.catch(function(){})}};
    fb.addEventListener('click',function(){if(film.paused){fermo=false;parti()}else{fermo=true;film.pause()}});
    film.addEventListener('play',stato);film.addEventListener('pause',stato);
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){if(!fermo){parti()}}else{film.pause()}})},{threshold:.4}).observe(film);
    }
    stato();
  }
})();

/* Effetti legati allo scroll, versione forte: avanzano scendendo e tornano indietro salendo.
   Si muovono solo transform e opacity. Senza script, o con «Riduci movimento», la pagina resta ferma
   nello stato finale e nessun hero si blocca. */
(function(){
  var d=document, w=window, root=d.documentElement;
  if(!w.requestAnimationFrame||!w.matchMedia||w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var q=function(s,r){return (r||d).querySelector(s)};
  var qa=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  var clamp=function(x){return x<0?0:x>1?1:x};
  var out=function(x){return 1-(1-x)*(1-x)};
  var io=function(x){return x<.5?2*x*x:1-2*(1-x)*(1-x)};
  var small=w.matchMedia('(max-width:36rem)');
  var k=function(){return small.matches?.6:1};
  var px=function(v){return v.toFixed(1)+'px'};
  var Y=function(){return w.pageYOffset||root.scrollTop||0};
  var NAV=52, items=[];
  /* m(vh) dice a che punto deve stare l'effetto (da 0 a 1), draw(p) lo disegna. keep: a fine pagina non va forzato a 1 */
  function item(m,draw,keep){var it={m:m,draw:draw,cur:0,tgt:0,keep:!!keep};items.push(it);return it}
  /* from/to: dove si trova il bordo alto dell'elemento, in frazioni di altezza della finestra, a inizio e a fine effetto */
  function byTop(el,from,to){return function(vh){return clamp((from*vh-el.getBoundingClientRect().top)/((from-to)*vh))}}
  function add(el,from,to,draw){if(el){item(byTop(el,from,to),draw)}}
  /* sale dal basso, con dissolvenza e (se chiesto) crescendo dal bordo alto */
  function rise(el,from,to,dist,sc){
    if(!el) return;
    el.classList.remove('reveal');
    if(sc){el.style.transformOrigin='50% 0'}
    var off=0;
    item(function(vh){return clamp((from*vh-(el.getBoundingClientRect().top-off))/((from-to)*vh))},function(p){
      if(p>=.999){off=0;el.style.transform='';el.style.opacity='';return}
      var e=out(p);off=(1-e)*dist*k();
      el.style.transform='translate3d(0,'+px(off)+',0)'+(sc?' scale('+(sc+(1-sc)*e).toFixed(4)+')':'');
      el.style.opacity=clamp(e*1.4).toFixed(3);
    });
  }
  /* cresce dal bordo alto senza spostarsi: i link che puntano dentro arrivano al posto giusto */
  function grow(el,from,to,sc){
    if(!el) return;
    el.classList.remove('reveal');
    el.style.transformOrigin='50% 0';
    item(byTop(el,from,to),function(p){
      if(p>=.999){el.style.transform='';el.style.opacity='';return}
      var e=out(p);
      el.style.transform='translate3d(0,0,0) scale('+(sc+(1-sc)*e).toFixed(4)+')';
      el.style.opacity=clamp(e*1.3).toFixed(3);
    });
  }

  /* le due scene che si fermano: l'hero resta fermo mentre telefoni e schede si aprono.
     Se l'hero sta tutto nella finestra resta fermo intero; se è più alto, il testo sfuma e resta la grafica al centro */
  var probe=d.createElement('div');
  probe.setAttribute('aria-hidden','true');
  probe.style.cssText='position:fixed;top:0;left:0;width:0;height:100vh;visibility:hidden;pointer-events:none';
  d.body.appendChild(probe);
  var pins=qa('.pin').map(function(wrap){
    var hero=q('.hp',wrap), phones=hero&&q('.lineup',hero);
    /* i telefoni escono apposta dal bordo basso: quell'hero si ferma col bordo basso sul fondo della finestra */
    return {wrap:wrap,hero:hero,copy:hero&&q('.hp-copy',hero),box:hero&&q('.hp-art',hero),art:phones||(hero&&q('.fan',hero)),
      run:q('.pin-run',wrap),min:phones?.6:.72,bottom:!!phones,T:0,V:0,fit:true};
  }).filter(function(p){return p.hero&&p.run});
  /* se all'hero manca poco per stare tutto nella finestra, la grafica si rimpicciolisce quel tanto che basta */
  function setPins(){
    var V=probe.offsetHeight||w.innerHeight;
    pins.forEach(function(p){
      var H, aT, aH, need, S, f;
      p.V=V;
      p.wrap.style.removeProperty('--fit');
      if(p.run.offsetHeight>=8&&p.copy&&p.box&&p.art){
        need=(parseFloat(w.getComputedStyle(p.hero).paddingTop)||0)+p.copy.offsetHeight+p.box.offsetHeight;
        S=p.art.offsetHeight;
        if(need>V&&S>0){f=(S-(need-V)-2)/S;if(f>=p.min){p.wrap.style.setProperty('--fit',f.toFixed(4))}}
      }
      H=p.hero.offsetHeight; aT=p.box?p.box.offsetTop:0; aH=p.box?p.box.offsetHeight:H;
      p.fit=H<=V+1;
      p.T=Math.round(p.fit?V-H:((!p.bottom&&aH<=V-NAV)?NAV+(V-NAV-aH)/2-aT:V-H));
      p.wrap.style.setProperty('--pin-top',p.T+'px');
    });
  }
  setPins();
  function pinOf(el){for(var i=0;i<pins.length;i++){if(pins[i].wrap.contains(el)){return pins[i]}}return null}
  /* a che punto è la scena: parte poco prima che l'hero si fermi, finisce poco prima che riparta */
  function scene(el,from,to){
    var p=pinOf(el), fb=byTop(el,from,to);
    if(!p) return fb;
    return function(vh){
      var D=p.run.offsetHeight;
      if(D<8) return fb(vh);
      var a=p.T+.12*p.V, b=p.T-.8*D;
      return clamp((a-p.wrap.getBoundingClientRect().top)/(a-b));
    };
  }
  pins.forEach(function(p){
    if(!p.copy) return;
    p.copy.classList.remove('reveal');
    item(function(){return (p.fit||p.run.offsetHeight<8)?1:clamp((p.wrap.getBoundingClientRect().top-p.T)/160)},function(v){
      p.copy.style.opacity=v>=.999?'':v.toFixed(3);
      p.copy.style.pointerEvents=v<.3?'none':'';
    },true);
  });

  /* hero 1, il testo: mentre esce resta indietro, si rimpicciolisce e sfuma */
  var hero1=q('.hp-studio'), copy1=hero1&&q('.hp-copy',hero1), art1=hero1&&q('.hp-art',hero1);
  if(copy1&&art1){
    var drawCopy=function(p){
      if(p<=.001||copy1.contains(d.activeElement)){copy1.style.transform='';copy1.style.opacity='';copy1.style.pointerEvents='';return}
      var o=1-clamp((p-.15)/.75);
      copy1.style.transform='translate3d(0,'+px(p*72*k())+',0) scale('+(1-.08*p).toFixed(4)+')';
      copy1.style.opacity=o.toFixed(3);
      copy1.style.pointerEvents=o<.3?'none':'';
    };
    var itCopy=item(function(){var end=art1.getBoundingClientRect().top+Y()-NAV;return end>40?clamp(Y()/end):0},drawCopy,true);
    copy1.addEventListener('focusin',function(){drawCopy(itCopy.cur)});
    copy1.addEventListener('focusout',function(){w.requestAnimationFrame(function(){drawCopy(itCopy.cur)})});
  }

  /* hero 1, la scena: la foto si allontana, telefono e foglio partono girati di lato e si raddrizzano.
     Il foglio ruota e cresce attorno al suo bordo basso: non scende mai, quindi non copre la didascalia */
  var stage=q('.stage'), bg=q('.stage-bg img'), c1=q('.col-phone'), c2=q('.col-sheet');
  if(stage&&bg&&c1&&c2){
    c2.style.transformOrigin='50% 100%';
    item(function(vh){
      var top=stage.getBoundingClientRect().top, from=Math.min(1,Math.max(.37,(top+Y())/vh));
      return clamp((from*vh-top)/((from-.12)*vh));
    },function(p){
      if(p>=.999){bg.style.transform=c1.style.transform=c2.style.transform='';return}
      var e=out(p), r=1-e, s=out(clamp((p-.1)/.9)), rs=1-s;
      bg.style.transform='translate3d(0,0,0) scale('+(1.5-.5*e).toFixed(4)+')';
      c1.style.transform='perspective(1200px) translate3d(0,'+px(r*84*k())+',0) rotateY('+(r*20).toFixed(2)+'deg) rotateZ('+(-r*3).toFixed(2)+'deg)';
      c2.style.transform='perspective(1200px) rotateY('+(-rs*18).toFixed(2)+'deg) scale('+(.8+.2*s).toFixed(4)+')';
    });
  }

  /* hero 2: da un solo telefono escono gli altri quattro, come un mazzo di carte che si apre */
  var lineup=q('.lineup'), lps=lineup?qa('.lp',lineup):[];
  var LX=[27,13.6,0,-13.6,-27], LR=[-10,-5.5,0,5.5,10], LS=[.9,.92,.94,.92,.9];
  if(lps.length===5){
    lps.forEach(function(el){el.style.transformOrigin='50% 100%'});
    item(scene(lineup,1,.3),function(p){
      var e=io(p), r=1-e, done=p>=.999;
      lps.forEach(function(el,i){
        el.style.transform=done?'':'translate3d('+(LX[i]*r).toFixed(3)+'em,0,0) rotate('+(LR[i]*r).toFixed(2)+'deg) scale('+(LS[i]+(1-LS[i])*e).toFixed(4)+')';
      });
    });
  }

  /* hero 3: le due schede escono da sotto quella centrale, che cresce dal suo bordo basso; la luce si allarga */
  var fan=q('.fan'), fmain=fan&&q('.wc.main',fan), fsides=fan?qa('.wc.side',fan):[], glow=fan&&q('.glow',fan);
  if(fmain&&fsides.length===2){
    fmain.style.transformOrigin='50% 100%';
    item(scene(fan,1,.4),function(p){
      var done=p>=.999, e=io(p), s=io(clamp((p-.06)/.94)), r=1-s, m=small.matches;
      fmain.style.transform=done?'':'translate3d(0,0,0) scale('+(.82+.18*e).toFixed(4)+')';
      fsides.forEach(function(el,i){
        var dir=i?-1:1;
        el.style.transform=done?'':(m?'translate3d(0,'+(-r*(10+i*10)).toFixed(3)+'em,0) scale('+(.9+.1*s).toFixed(4)+')'
          :'translate3d('+(dir*r*15).toFixed(3)+'em,0,0) rotate('+(-dir*r*9).toFixed(2)+'deg) scale('+(.8+.2*s).toFixed(4)+')');
        el.style.opacity=done?'':clamp(s*2.4).toFixed(3);
      });
      if(glow){glow.style.opacity=done?'':(.1+.9*e).toFixed(3);glow.style.transform=done?'':'translate3d(0,0,0) scale('+(.55+.45*e).toFixed(4)+')'}
    });
  }

  /* i titoli grandi degli hero crescono mentre entrano */
  qa('.pin .hp-h').forEach(function(h){
    h.style.transformOrigin='50% 100%';
    add(h.parentNode,1,.5,function(p){
      if(p>=.999){h.style.transform='';h.style.opacity='';return}
      var e=out(p);
      h.style.transform='translate3d(0,0,0) scale('+(.7+.3*e).toFixed(4)+')';
      h.style.opacity=(.2+.8*e).toFixed(3);
    });
  });

  /* riquadri dei pacchetti: la grafica parte sdraiata all'indietro, sale e si alza */
  qa('.tl-art').forEach(function(box,i){
    var a=box.firstElementChild, lag=(i%2)*.05;
    if(!a) return;
    a.style.transformOrigin='50% 100%';
    add(box,1.02-lag,.55-lag,function(p){
      if(p>=.999){a.style.transform='';return}
      var e=out(p), r=1-e;
      a.style.transform='perspective(1100px) translate3d(0,'+px(r*110*k())+',0) rotateX('+(r*16).toFixed(2)+'deg) scale('+(.82+.18*e).toFixed(4)+')';
    });
  });

  /* titoli di sezione: su più righe salgono e si accendono una dopo l'altra, poi arriva il testo sotto
     (così una riga che sta ancora salendo non passa mai sopra il testo); su una riga crescono */
  qa('.sec-head .h2').forEach(function(h){
    var ln=qa('.ln',h), n=ln.length, sub=q('.sub',h.parentNode);
    if(n>1){
      add(h,.95,.45,function(p){
        for(var i=0;i<n;i++){
          var o=clamp(p*(n+.6)-i*.9);
          if(o>=.999){ln[i].style.opacity='';ln[i].style.transform=''}
          else{ln[i].style.opacity=(.08+.92*o).toFixed(3);ln[i].style.transform='translate3d(0,'+px((1-out(o))*30*k())+',0)'}
        }
        if(sub){
          var u=clamp((p-.68)/.32);
          if(u>=.999){sub.style.opacity='';sub.style.transform=''}
          else{sub.style.opacity=u.toFixed(3);sub.style.transform='translate3d(0,'+px((1-out(u))*22*k())+',0)'}
        }
      });
    }else{
      h.style.transformOrigin='50% 100%';
      add(h.parentNode,.98,.55,function(p){
        if(p>=.999){h.style.transform='';h.style.opacity='';return}
        var e=out(p);
        h.style.transform='translate3d(0,0,0) scale('+(.8+.2*e).toFixed(4)+')';
        h.style.opacity=(.15+.85*e).toFixed(3);
      });
    }
  });

  /* le tre schede della storia salgono una dopo l'altra, crescendo */
  qa('.steps .step').forEach(function(el,i){rise(el,1-i*.07,.62-i*.07,110,.9)});

  /* le due schede di «Come si comincia»: affiancate arrivano dai lati, in colonna salgono dal basso */
  var hows=qa('.start .how');
  hows.forEach(function(el,i){
    el.classList.remove('reveal');
    var off=0;
    item(function(vh){return clamp(((1-i*.06)*vh-(el.getBoundingClientRect().top-off))/(.34*vh))},function(p){
      if(p>=.999){off=0;el.style.transform='';el.style.opacity='';return}
      var e=out(p), r=1-e, side=hows.length===2&&hows[0].offsetTop===hows[1].offsetTop;
      off=r*(side?36:100)*k();
      el.style.transform='translate3d('+(side?px((i?1:-1)*r*110):'0')+','+px(off)+',0)';
      el.style.opacity=clamp(e*1.4).toFixed(3);
    });
  });

  /* le schede dei prezzi crescono dal bordo alto, una dopo l'altra */
  qa('.packs .plan').forEach(function(el){
    var i=[].indexOf.call(el.parentNode.children,el);
    grow(el,1-i*.04,.66-i*.04,.9);
  });

  /* la fila dei mestieri entra da destra */
  var rail=q('#rail');
  if(rail){rail.classList.remove('reveal');add(rail,1,.55,function(p){
    if(p>=.999){rail.style.transform='';rail.style.opacity='';return}
    var e=out(p);
    rail.style.transform='translate3d('+px((1-e)*320*k())+',0,0)';
    rail.style.opacity=clamp(e*1.5).toFixed(3);
  })}

  /* il foglio dell'esempio per mestiere cresce dal bordo alto: i collegamenti che lo aprono arrivano al posto giusto */
  grow(q('#esempi-agenti'),1,.6,.93);

  /* la chiusura: la domanda cresce da piccola, testo e pulsanti salgono. Il traguardo si adatta a dove la pagina finisce */
  var closing=q('.closing'), ch=closing&&q('.h2',closing), cparts=closing?[q('.sub',closing),q('.cta',closing)]:[];
  if(ch){item(function(vh){
    var top=closing.getBoundingClientRect().top, lastTop=top+Y()-(root.scrollHeight-vh);
    var to=Math.max(.45*vh,lastTop+.05*vh);
    return to>=.92*vh?1:clamp((vh-top)/(vh-to));
  },function(p){
    var done=p>=.999, e=out(p), s=out(clamp((p-.25)/.75));
    ch.style.transform=done?'':'translate3d(0,0,0) scale('+(.6+.4*e).toFixed(4)+')';
    ch.style.opacity=done?'':e.toFixed(3);
    cparts.forEach(function(el,i){
      if(!el) return;
      el.style.transform=done?'':'translate3d(0,'+px((1-s)*(50+i*30)*k())+',0)';
      el.style.opacity=done?'':s.toFixed(3);
    });
  })}

  /* un solo motore: legge le posizioni allo scroll, poi insegue il valore con dolcezza */
  var raf=0, last=0;
  function measure(){
    var vh=w.innerHeight, end=Y()+vh>=root.scrollHeight-2;
    for(var i=0;i<items.length;i++){var it=items[i];it.tgt=(end&&!it.keep)?1:it.m(vh)}
  }
  function frame(t){
    raf=0;
    var a=1-Math.exp(-Math.min(64,Math.max(1,t-last))/100), busy=false;
    last=t;
    for(var i=0;i<items.length;i++){
      var it=items[i], df=it.tgt-it.cur;
      if(!df) continue;
      if(Math.abs(df)<.0015){it.cur=it.tgt}else{it.cur+=df*a;busy=true}
      it.draw(it.cur);
    }
    if(busy){raf=w.requestAnimationFrame(frame)}
  }
  function kick(){measure();if(!raf){last=w.performance.now();raf=w.requestAnimationFrame(frame)}}
  measure();
  items.forEach(function(it){it.cur=it.tgt;it.draw(it.cur)});
  w.addEventListener('scroll',kick,{passive:true});
  w.addEventListener('resize',function(){setPins();measure();items.forEach(function(it){it.draw(it.cur)});kick()});
  w.addEventListener('load',function(){setPins();kick()});
  if(w.ResizeObserver){var ro=new w.ResizeObserver(function(){setPins();kick()});pins.forEach(function(p){ro.observe(p.hero)})}
  w.__megScroll={items:items,kick:kick,pins:pins};
})();

/* Parti della landing: lingue, Paese, cookie, finestre ed esempi da provare.
   Sono illustrazioni locali: da qui non parte nessun dato verso un'attività, una casella o un'agenda. */
(function(){
  var d=document, w=window, root=d.documentElement;
  var q=function(s,r){return (r||d).querySelector(s)};
  var qa=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
  var reduce=!!(w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var L=root.lang;
  function t(it,en,de){return L==='en'?en:L==='de'?de:it}
  function params(){try{return new w.URLSearchParams(w.location.search)}catch(e){return null}}
  function setState(obj,url){try{w.history.replaceState(obj,'',url||w.location.href)}catch(e){if(e.name!=='SecurityError'){throw e}}}
  function plain(e){return !(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)}
  function outsideClose(dlg){dlg.addEventListener('click',function(e){
    if(e.target!==dlg){return}
    var r=dlg.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){dlg.close()}
  })}

  /* lingue: il menu si chiude con un clic fuori, con Esc e quando il fuoco esce */
  var lm=q('details.lang');
  if(lm){
    d.addEventListener('click',function(e){if(lm.open&&!lm.contains(e.target)){lm.open=false}});
    lm.addEventListener('focusout',function(e){if(lm.open&&e.relatedTarget&&!lm.contains(e.relatedTarget)){lm.open=false}});
  }

  /* cookie: l'avviso compare solo se lo chiedi con «Privacy e preferenze» */
  var notice=q('#cookie-bar'), ok=notice&&q('button',notice), asked=null;
  function hideNotice(){
    notice.hidden=true;
    if(asked){(asked.getClientRects().length?asked:q('.brand')).focus({preventScroll:true});asked=null}
  }
  if(notice&&ok){
    ok.addEventListener('click',function(){try{w.localStorage.setItem('meg_cookie_ok','1')}catch(e){}hideNotice()});
    d.addEventListener('click',function(e){
      var p=e.target.closest?e.target.closest('[data-privacy]'):null;
      if(p){asked=p;notice.hidden=false;ok.focus({preventScroll:true})}
      else if(!notice.hidden&&!e.target.closest('#cookie-bar')){asked=null;hideNotice()}
    });
  }
  d.addEventListener('keydown',function(e){
    if(e.key!=='Escape'){return}
    if(lm&&lm.open){lm.open=false;q('summary',lm).focus();return}
    if(notice&&!notice.hidden&&!q('dialog[open]')){hideNotice()}
  });

  /* Paese: la scelta fatta qui segue il visitatore nelle altre pagine. Senza una scelta esplicita non passa niente */
  var pIt=q('#paese-it'), pCh=q('#paese-ch');
  if(pIt&&pCh){
    var chosen=false;
    var carry=function(){
      if(!chosen){return}
      var val=pCh.checked?'CH':'IT';
      qa('a[href]').forEach(function(a){
        var h=a.getAttribute('href');
        if(!/^\/(?:en\/|de\/)?(?:siti-web|segretari-ai)\//.test(h)&&!a.hasAttribute('hreflang')){return}
        var u=new w.URL(a.href);
        u.searchParams.set('paese',val);
        a.setAttribute('href',u.pathname+u.search+u.hash);
      });
    };
    /* «click» e non «change»: anche chi conferma il Paese già segnato ha scelto. I prezzi secondo il collegamento sono in paese.js */
    [pIt,pCh].forEach(function(r){r.addEventListener('click',function(e){if(e.isTrusted){chosen=true;carry()}})});
    var p0=params(), m=p0&&p0.get('paese');
    if(m==='CH'||m==='IT'){
      chosen=true;
      var r0=m==='CH'?pCh:pIt;
      r0.checked=true;
      r0.dispatchEvent(new w.Event('change',{bubbles:true}));
      carry();
    }
  }

  /* «Scrivi a MEG»: mostra l'indirizzo e lo copia, per chi non ha un programma di posta sul dispositivo */
  var mail=q('#write-meg');
  if(mail&&mail.showModal){
    var copy=q('.copy-mail',mail), addr=q('a',mail), mailFrom=null;
    qa('[data-write]').forEach(function(a){
      a.setAttribute('aria-haspopup','dialog');
      a.addEventListener('click',function(e){
        if(!plain(e)){return}
        e.preventDefault();
        mailFrom=a;
        copy.textContent=t('Copia indirizzo','Copy address','Adresse kopieren');
        mail.showModal();
      });
    });
    q('.dismiss',mail).addEventListener('click',function(){mail.close()});
    mail.addEventListener('close',function(){if(mailFrom){mailFrom.focus({preventScroll:true})}});
    outsideClose(mail);
    copy.addEventListener('click',function(){
      var done=function(){copy.textContent=copy.getAttribute('data-copied')};
      var select=function(){w.getSelection().selectAllChildren(addr);copy.textContent=t('Indirizzo selezionato. Usa Copia.','Address selected. Use Copy.','Adresse markiert. Bitte kopieren.')};
      if(w.navigator.clipboard&&w.navigator.clipboard.writeText){w.navigator.clipboard.writeText(addr.textContent.trim()).then(done,select)}else{select()}
    });
  }

  /* la cartella dell'officina: segue la situazione scelta nella pagina e la riporta al ritorno */
  var folder=q('#folder');
  if(folder&&folder.showModal){
    var stock=JSON.parse(q('#stock-variants').textContent);
    var radios=qa('input[name="scorta"]',folder), head=q('[data-head]',folder);
    var story=[q('#caso-a'),q('#caso-b')], folderFrom=null;
    var availability=function(i){
      radios[i].checked=true;
      qa('[data-explain]',folder).forEach(function(el,k){el.textContent=stock[i][k]});
      head.textContent=head.getAttribute(i?'data-missing':'data-standard');
      folder.classList.toggle('awaiting',!!i);
      if(story[i]){story[i].checked=true}
    };
    var openFolder=function(i,from){
      folderFrom=from||null;
      availability(i);
      if(!folder.open){folder.showModal()}
      folder.scrollTop=0;
    };
    radios.forEach(function(r,i){r.addEventListener('change',function(){availability(i)})});
    qa('[data-open-folder]').forEach(function(b){
      b.setAttribute('aria-haspopup','dialog');
      b.addEventListener('click',function(){openFolder(story[1]&&story[1].checked?1:0,b)});
    });
    q('[data-shut]',folder).addEventListener('click',function(){folder.close()});
    folder.addEventListener('close',function(){if(folderFrom){folderFrom.focus({preventScroll:true})}});
    outsideClose(folder);
    q('.folder-actions a',folder).addEventListener('click',function(e){
      if(!plain(e)||e.defaultPrevented){return}
      var st={}, cur=w.history.state||{}, k;
      for(k in cur){st[k]=cur[k]}
      st.garageVariant=folder.classList.contains('awaiting')?1:0;
      setState(st);
    });
    w.addEventListener('pageshow',function(){
      var cur=w.history.state||{}, v=cur.garageVariant, rest={}, k;
      if(v!==0&&v!==1){return}
      for(k in cur){if(k!=='garageVariant'){rest[k]=cur[k]}}
      setState(rest);
      openFolder(v,q('[data-open-folder]'));
      radios[v].focus({preventScroll:true});
    });
    q('[data-print]',folder).addEventListener('click',function(){w.print()});
  }

  /* l'esempio per mestiere: nell'indirizzo restano solo il mestiere e la variante inventata, così «Indietro» riapre lo stesso foglio */
  var pick=q('#work-sector');
  if(pick){
    var work=JSON.parse(q('#work-data').textContent), keys=Object.keys(work);
    var opts=qa('[data-work-choice]'), pic=q('.work-photo img'), brief=q('.work-brief'), res=q('#work-result'), sheet=q('#esempi-agenti');
    var outcome=function(i){
      var item=work[pick.value], c=item.choices[i], s=item.stats;
      opts.forEach(function(b,n){b.setAttribute('aria-pressed',String(n===i))});
      qa('dt',res).forEach(function(el,n){el.textContent=s[n]});
      qa('dd',res).forEach(function(el,n){el.textContent=s[(i+1)*3+n]});
      q('[data-work-head]',res).textContent=c[1];
      q('[data-work-text]',res).textContent=c[2];
    };
    var remember=function(i){
      var u=new w.URL(w.location.href);
      u.searchParams.set('esempio',pick.value);
      u.searchParams.set('caso',String(i));
      if(u.href!==w.location.href){setState(w.history.state,u.href)}
    };
    var choose=function(key,i,save){
      if(keys.indexOf(key)<0){key='retail'}
      var item=work[key], u;
      pick.value=key;
      pic.hidden=!item.photo;
      if(item.photo&&pic.getAttribute('src')!==item.photo){pic.src=item.photo}
      q('[data-work-title]').textContent=item.title;
      q('[data-work-intro]').textContent=item.intro;
      opts.forEach(function(b,n){b.textContent=item.choices[n][0]});
      outcome(i);
      if(save){remember(i)}
      u=new w.URL(brief.href);
      u.searchParams.set('esempio',key);
      brief.setAttribute('href',u.pathname+u.search+u.hash);
    };
    var flash=function(){if(!reduce&&res.animate){res.animate([{opacity:.45},{opacity:1}],{duration:240,easing:'ease-out'})}};
    opts.forEach(function(b,i){b.addEventListener('click',function(){outcome(i);remember(i);flash()})});
    pick.addEventListener('change',function(){choose(pick.value,0,true);flash()});
    qa('[data-work-step]').forEach(function(b){b.addEventListener('click',function(){
      var n=keys.length;
      choose(keys[(keys.indexOf(pick.value)+Number(b.getAttribute('data-work-step'))+n)%n],0,true);
      flash();
    })});
    var restore=function(){
      var p=params(), key=p&&p.get('esempio'), v=keys.indexOf(key)>=0?Number(p.get('caso')):0;
      choose(key,(v===1||v===2)?v:0,false);
    };
    restore();
    w.addEventListener('pageshow',restore);
    w.addEventListener('popstate',restore);
    /* le schede dei mestieri aprono l'esempio qui sotto, senza ricaricare la pagina */
    qa('a.card[data-trade]').forEach(function(a){a.addEventListener('click',function(e){
      if(!plain(e)){return}
      e.preventDefault();
      var v=Number(a.getAttribute('data-case'));
      choose(a.getAttribute('data-trade'),(v===1||v===2)?v:0,true);
      sheet.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
      w.setTimeout(function(){pick.focus({preventScroll:true})},reduce?0:700);
    })});
  }
})();
