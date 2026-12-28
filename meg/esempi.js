/* I siti d'esempio (28/12/2026): paese, lingua e provenienza passano da una pagina all'altra; telefono, WhatsApp, mail e strada dicono che
   cosa fanno nel sito del cliente; nel Premium AI l'assistente si prova davvero, ma non prenota e non manda niente. */
(() => {
'use strict';
const d = document, p = new URLSearchParams(location.search), lang = ['de', 'en'].includes(p.get('lang')) ? p.get('lang') : 'it';
const t = (it, en, de) => ({ it, en, de })[lang], uno = id => d.getElementById(id), paese = p.get('paese'), origine = p.get('meg_origin');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

const con = (u, lingua) => {
  if (['IT', 'CH'].includes(paese)) u.searchParams.set('paese', paese);
  if (['barber', 'restaurant', 'maps', 'referral'].includes(origine)) u.searchParams.set('meg_origin', origine);
  if (lingua && lang !== 'it') u.searchParams.set('lang', lang);
  return u.pathname + u.search + u.hash;
};
d.querySelectorAll('a[href*=".html"],a.altra').forEach(a => { const u = new URL(a.href); if (u.origin === location.origin) a.href = con(u, true); });
const chiede = new URL(d.querySelector('.meg-request').href);
if (lang !== 'it') chiede.pathname = '/' + lang + '/';
const richiesta = con(chiede, false);
d.querySelectorAll('.meg-request,[data-finto]').forEach(a => { a.href = richiesta; });
d.querySelectorAll('a[data-siti]').forEach(a => { const u = new URL(a.href); if (lang !== 'it') u.pathname = '/' + lang + u.pathname; a.href = con(u, false); });
if (lang !== 'it') d.querySelectorAll('[data-' + lang + ']').forEach(x => { x.textContent = x.dataset[lang]; x.lang = lang; });

/* La capsula si stringe quando si legge, e sparisce davanti al pannello in fondo. */
const alto = uno('meg-alto'), basso = uno('meg-basso');
const stringi = () => alto.classList.toggle('stretta', scrollY > 140);
alto.style.setProperty('--meg-largo', alto.querySelector('a').offsetWidth + 12 + 'px');
addEventListener('scroll', stringi, { passive: true });
stringi();
if (window.IntersectionObserver) new IntersectionObserver(v => d.documentElement.classList.toggle('meg-in-fondo', v[0].isIntersecting), { rootMargin: '0px 0px -35% 0px' }).observe(basso);

/* Un recapito finto non chiama nessuno: dice che cosa succede nel sito vero. */
const nuovo = (nome, classe, testo, dentro) => { const x = d.createElement(nome); if (classe) x.className = classe; if (testo) x.textContent = testo; if (dentro) dentro.append(x); return x; };
const CHE = {
  telefono: t('Nel tuo sito qui parte la telefonata.', 'On your site, this starts the call.', 'Auf deiner Website beginnt hier der Anruf.'),
  whatsapp: t('Nel tuo sito qui si apre WhatsApp, già sul tuo numero.', 'On your site, this opens WhatsApp on your number.', 'Auf deiner Website öffnet sich hier WhatsApp mit deiner Nummer.'),
  mail: t('Nel tuo sito qui si apre una mail per te.', 'On your site, this opens an email to you.', 'Auf deiner Website öffnet sich hier eine E-Mail an dich.'),
  mappa: t('Nel tuo sito qui parte la strada per arrivare da te.', 'On your site, this shows the way to your door.', 'Auf deiner Website startet hier der Weg zu dir.')
};
let finto;
const mostra = (che, da) => {
  if (!finto) {
    finto = nuovo('dialog', '', '', d.body);
    finto.id = 'meg-finto';
    finto.lang = lang;
    finto.titolo = nuovo('p', 'che', '', finto);
    nuovo('p', '', t('Questo negozio è inventato: non risponde nessuno.', 'This shop is made up: nobody would answer.', 'Dieses Geschäft ist erfunden: Es würde niemand antworten.'), finto);
    const si = nuovo('a', 'si', t('Voglio un sito così', 'I want a site like this', 'So eine Website möchte ich'), finto);
    si.href = richiesta;
    const no = nuovo('button', 'no', t('Chiudi', 'Close', 'Schliessen'), finto);
    no.type = 'button';
    no.onclick = () => finto.close();
    finto.addEventListener('click', ev => { if (ev.target === finto) finto.close(); });
    finto.addEventListener('close', () => finto.da && finto.da.focus({ preventScroll: true }));
    finto.setAttribute('aria-labelledby', finto.titolo.id = 'meg-che');
  }
  finto.titolo.textContent = CHE[che];
  finto.da = da;
  finto.showModal();
};
d.addEventListener('click', ev => {
  const a = ev.target.closest && ev.target.closest('[data-finto]');
  if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey || !window.HTMLDialogElement) return;
  ev.preventDefault();
  mostra(a.dataset.finto, a);
});

/* L'assistente. Stesse domande e stesso ordine di quello vero: che cosa, che giorno, a che ora, a che nome. */
const dati = uno('meg-prova'), panno = uno('chatPanel');
if (!dati || !panno) return;
const q = JSON.parse(dati.textContent), corpo = uno('chatBody'), fab = uno('chatFab'), scrivi = uno('chatInput'), n = { it: 0, en: 1, de: 2 }[lang];
const GIORNI = { g: ['Giovedì', 'Thursday', 'Donnerstag'], v: ['Venerdì', 'Friday', 'Freitag'], s: ['Sabato', 'Saturday', 'Samstag'] };
const tavolo = q.come === 'tavolo', telefonata = q.come === 'telefonata', nome = 'Giulia Bianchi';
const voci = q.voci.map(v => v[n]), giorni = [...q.giorni].map(g => GIORNI[g][n]);
const minuscola = s => lang === 'de' && !tavolo ? s : s[0].toLowerCase() + s.slice(1);
let stato, sa, persi, coda = Promise.resolve(), vivo = 0;      // sa: quello che ha già detto prima che glielo si chieda
const attesa = ms => new Promise(ok => setTimeout(ok, calmo ? 0 : ms));
const giu = () => { corpo.scrollTop = corpo.scrollHeight; };
const messaggio = (classe, testo) => { const m = nuovo('div', 'chat-msg ' + classe, testo, corpo); giu(); return m; };
/* Una frase per volta, coi puntini mentre «scrive»; quello che era in coda cade se si ricomincia. */
const dice = (testo, poi) => { const mio = vivo; coda = coda.then(async () => {
  if (mio !== vivo) return;
  const m = messaggio('bot', '…');
  await attesa(520);
  if (mio !== vivo) return m.remove();
  m.textContent = testo;
  giu();
  if (poi) poi();
}); };
const tasti = (scelte, quando) => {
  const riga = nuovo('div', 'chat-quick scelte', '', corpo);
  scelte.forEach(s => { const b = nuovo('button', '', s, riga); b.type = 'button'; b.onclick = () => { if (b.disabled) return; quando(s); }; });
  giu();
};
const togli = () => corpo.querySelectorAll('.chat-quick').forEach(x => x.remove());
const risponde = testo => { togli(); messaggio('user', testo); };

const PASSI = [
  { chiede: () => tavolo ? t('In quanti siete?', 'How many of you?', 'Wie viele seid ihr?') : telefonata ? t('Che camera ti serve?', 'Which room do you need?', 'Welches Zimmer brauchst du?') : t('Che cosa ti serve?', 'What do you need?', 'Was brauchst du?'), scelte: () => voci },
  { chiede: () => telefonata ? t('Che giorno ti possiamo chiamare?', 'Which day can we call you?', 'An welchem Tag dürfen wir dich anrufen?') : t('Che giorno?', 'Which day?', 'An welchem Tag?'), scelte: () => giorni },
  { chiede: () => t(stato[1] + ' ho questi orari.', stato[1] + ': these times are free.', stato[1] + ' ist noch frei:'), scelte: () => q.ore },
  { chiede: () => t('Bene. A che nome?', 'Good. What name?', 'Gut. Auf welchen Namen?'), scelte: () => [nome] }
];
const avanti = () => {
  while (stato.length < 3 && sa[stato.length]) stato.push(sa[stato.length]);
  const passo = PASSI[stato.length];
  if (passo) return dice(passo.chiede(), () => tasti(passo.scelte(), s => { risponde(s); stato.push(s); avanti(); }));
  const [cosa, giorno, ora, nome] = stato;
  dice(telefonata ? t(`Fatto: ${minuscola(giorno)} alle ${ora} ti chiamiamo per la ${minuscola(cosa)}.`, `Done: we call you on ${giorno} at ${ora} about the ${minuscola(cosa)}.`, `Erledigt: Wir rufen dich am ${giorno} um ${ora} Uhr an, wegen ${cosa}.`)
    : tavolo ? t(`Fatto: ${minuscola(giorno)} alle ${ora}, ${minuscola(cosa)}. Vi aspettiamo.`, `Done: a table on ${giorno} at ${ora}, ${minuscola(cosa).replace(' of us', ' of you')}. See you then.`, `Erledigt: ein Tisch am ${giorno} um ${ora} Uhr, ${minuscola(cosa)}. Bis dann.`)
    : t(`Fatto: ${minuscola(cosa)}, ${minuscola(giorno)} alle ${ora}. Ti aspettiamo.`, `Done: ${minuscola(cosa)}, ${giorno} at ${ora}. See you then.`, `Erledigt: ${cosa}, ${giorno} um ${ora} Uhr. Bis dann.`), () => {
    const a = nuovo('div', 'meg-agenda', '', corpo);
    nuovo('small', '', t('Intanto, nell’agenda del titolare', 'Meanwhile, in the owner’s diary', 'Gleichzeitig im Kalender des Inhabers'), a);
    nuovo('b', '', giorno + ' · ' + ora, a);
    nuovo('span', '', cosa + ' · ' + nome, a);
    const si = nuovo('a', 'chat-wa', t('Voglio un sito così', 'I want a site like this', 'So eine Website möchte ich'), corpo);
    si.href = richiesta;
    nuovo('p', 'meg-fine', t('Era una prova: non è partito niente. Nel sito vero chiede anche telefono e mail, e manda la conferma.', 'That was a trial: nothing was sent. The real one also asks for phone and email, and sends the confirmation.', 'Das war eine Probe: Es wurde nichts gesendet. Die echte fragt auch nach Telefon und E-Mail und schickt die Bestätigung.'), corpo);
    tasti([t('Ricomincia', 'Start again', 'Nochmal')], comincia);
  });
};
const prenota = tavolo ? t('Prenota un tavolo', 'Book a table', 'Tisch reservieren') : telefonata ? t('Fissa una telefonata', 'Arrange a call', 'Anruf vereinbaren') : q.come === 'ritiro' ? t('Vorrei prenotare', 'I would like to book', 'Ich möchte reservieren') : t('Prenota un appuntamento', 'Book an appointment', 'Termin buchen');
const saluta = () => {
  messaggio('bot', t(`Ciao! Sono l’assistente di ${q.nome}. È una prova: scegli quello che vuoi, non parte niente.`, `Hi! I am the assistant of ${q.nome}. This is a trial: choose anything, nothing gets sent.`, `Hallo! Ich bin die Assistentin von ${q.nome}. Das ist eine Probe: Wähle, was du willst, es wird nichts gesendet.`));
  tasti([prenota], s => { risponde(s); avanti(); });
};
function comincia() { vivo++; coda = Promise.resolve(); stato = []; sa = []; persi = 0; corpo.textContent = ''; saluta(); }

/* Chi scrive invece di toccare. Capisce che cosa, che giorno, a che ora e a che nome, anche in una frase sola e in qualsiasi ordine; se poi cambia idea
   vale l'ultima; alle domande del sito risponde. Di quello che non sa lo dice, e riparte da dove si era. */
const NUMERI = [['uno', 'una', 'one', 'eins', 'ein', 'eine', 'einen'], ['due', 'two', 'zwei', 'zweit'], ['tre', 'three', 'drei', 'dritt'], ['quattro', 'four', 'vier', 'viert'], ['cinque', 'five', 'funf', 'funft'],
  ['sei', 'six', 'sechs', 'sechst'], ['sette', 'seven', 'sieben', 'siebt'], ['otto', 'eight', 'acht'], ['nove', 'nine', 'neun', 'neunt'], ['dieci', 'ten', 'zehn', 'zehnt']];
const SETTIMANA = ['domenic|sunday|sonntag', 'luned|monday|montag', 'marted|tuesday|dienstag', 'mercoled|wednesday|mittwoch', 'gioved|thursday|donnerstag', 'venerd|friday|freitag', 'sabat|saturday|samstag|fine settimana|weekend|wochenende'];
const piatto = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[a-z]+/g, w => { const i = NUMERI.findIndex(r => r.includes(w)); return i < 0 ? w : i + 1; });
const somiglia = (s, nome) => piatto(nome).split(/[^a-z]+/).filter(w => w.length > 3 && new RegExp('\\b' + w.slice(0, Math.max(4, w.length - 1))).test(s)).length;
const inQuanti = k => k === 1 ? t('Per uno', 'Just me', 'Allein') : k > 10 ? t('In ' + k, k + ' of us', 'Zu ' + k + 't')
  : t('In ' + NUMERI[k - 1][0], NUMERI[k - 1][1][0].toUpperCase() + NUMERI[k - 1][1].slice(1) + ' of us', 'Zu ' + ['zweit', 'dritt', 'viert', 'fünft', 'sechst', 'siebt', 'acht', 'neunt', 'zehnt'][k - 2]);
const cheCosa = s => {
  if (tavolo) {
    const m = s.match(/\b(?:in|per|siamo|saremo|for|are|zu|fur|sind)\s+(\d{1,2})\b(?!\s*[:.]\d)/) || s.match(/\b(\d{1,2})\s+(?:person|people|post|copert|adult|of us|platz)/) || !stato.length && s.match(/^\s*(\d{1,2})\s*$/);
    return m && +m[1] ? inQuanti(+m[1]) : '';
  }
  const dette = [...q.voci.map((v, i) => [voci[i], Math.max(...v.map(x => somiglia(s, x)))]), ...(telefonata ? [] : q.servizi.map(r => r.split(':')[0]).filter(x => !voci.includes(x)).map(x => [x, somiglia(s, x)]))];
  const quanto = Math.max(...dette.map(x => x[1])), prime = dette.filter(x => quanto && x[1] === quanto), mie = prime.filter(x => voci.includes(x[0]));
  return mie.length > 1 ? '' : (mie[0] || prime[0] || [''])[0];      // «una camera» va bene per tutte e due: si chiede quale
};
const cheGiorno = s => {
  const i = SETTIMANA.findIndex(r => new RegExp('\\b(?:' + r + ')').test(s)), k = { 4: 'g', 5: 'v', 6: 's' }[i];
  return k && q.giorni.includes(k) ? GIORNI[k][n] : i >= 0 || /\b(oggi|domani|dopodomani|stasera|today|tomorrow|tonight|heute|morgen)\b/.test(s.replace('guten morgen', '')) ? 'altro' : '';
};
const cheOra = s => {
  if (stato.length === 2 && /^\s*\d/.test(s)) s = 'alle ' + s;
  let h, m = 0, x = s.match(/\b(\d{1,2})\s?[:.h]\s?(\d{2})\b/);
  if (x) [h, m] = [+x[1], +x[2]];
  else if (x = s.match(/\b(?:halb|half past)\s+(\d{1,2})\b/)) [h, m] = [/halb/.test(s) ? x[1] - 1 : +x[1], 30];
  else if (x = s.match(/\b(?:alle|all|le|ore|dalle|verso|at|around|um|gegen)\s+(\d{1,2})\b(?:\s+e\s+(mezz|\d{1,2}(?! quart)))?/)) [h, m] = [+x[1], !x[2] ? 0 : x[2] === 'mezz' ? 30 : +x[2]];
  else if (x = s.match(/\b(\d{1,2})\s?(?:pm|uhr)\b/)) h = +x[1];
  else if (/mezzogiorno|\bnoon\b|\bmittags?\b/.test(s)) h = 12;
  if (h === undefined || h > 23 || m > 59) return '';
  if (h < 12 && !q.ore.some(o => parseInt(o) === h)) h += h < 8 || tavolo || /\dpm|\d pm/.test(s) ? 12 : 0;
  return h + ':' + String(m).padStart(2, '0');
};
const elenco = v => v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + t(' e ', ' and ', ' und ') + v[v.length - 1];
const capisce = testo => {
  if (stato.length > 3) {
    if (/^\s*(grazie|thank|danke)/i.test(testo)) { risponde(testo); return dice(t('Prego.', 'You’re welcome.', 'Gern.'), () => tasti([t('Ricomincia', 'Start again', 'Nochmal')], comincia)); }
    comincia();
  }
  vivo++;
  const s = piatto(testo), cosa = cheCosa(s), giorno = cheGiorno(s), ora = cheOra(s);
  risponde(testo);
  if (/\b(ricominc|annull|start again|cancel|abbrech|nochmal)/.test(s)) return comincia();
  const orari = /\b(orari|apert|aprit|apre|chius|chiud|opening|open|close|offen|offnung|geoffnet)/.test(s) && !/liber|\bpost[oi]\b|\bfree\b|\bfrei/.test(s), dove = /\b(dove|indirizz|where|address|wo|adresse)\b/.test(s);
  if (orari || dove) return dice([dove && q.dove, orari && q.orari].filter(Boolean).join('. ') + '.', riprendi);
  if (/\b(serviz|menu|prezz|cost|listino|servic|price|how much|leistung|preis|kost)/.test(s)) {
    const sue = q.servizi.filter(r => somiglia(s.replace(/\b(menu|serviz\w*)\b/g, ''), r.split(':')[0]));
    return dice((sue.length ? sue : q.servizi).join('\n'), riprendi);
  }
  if (stato.length === 3 && !/\b(cambi|invece|anzi|spost|meglio|change|instead|rather|lieber|doch|ander)/.test(s)) {
    const chi = testo.replace(/^\s*(mi chiamo|il mio nome [eè]|sono|a nome( di)?|nome|my name is|i am|i['’]m|it['’]s|ich heisse|ich heiße|mein name ist|ich bin|auf)\s+/i, '').replace(/[^\p{L}\s.'’-]/gu, '').trim().slice(0, 40);
    if (chi.length > 1 && !/^(si|ok|okay|va bene|yes|ja|grazie|thanks|danke)$/.test(chi.toLowerCase().replace('ì', 'i'))) { stato.push(chi.replace(/(^|[\s'’-])\p{L}/gu, m => m.toUpperCase())); return avanti(); }
    return dice(PASSI[3].chiede(), riprendi);
  }
  const libera = q.ore.includes(ora);
  [cosa, giorno !== 'altro' && giorno, libera && ora].forEach((detto, i) => { if (detto) { sa[i] = detto; if (i < stato.length) stato[i] = detto; } });
  if (giorno === 'altro') dice(t(`In questa prova ho posto solo ${elenco(giorni).toLowerCase()}.`, `In this trial I only have ${elenco(giorni)}.`, `In dieser Probe habe ich nur ${elenco(giorni)} frei.`));
  if (ora && !libera) dice(t(`Alle ${ora} non ho posto.`, `${ora} is taken.`, `Um ${ora} Uhr ist nichts frei.`));
  if (cosa || giorno || ora || !stato.length && /prenot|appunt|tavol|vorrei|voglio|cerco|serve|ciao|salve|buon|book|appointment|table|would like|need|hello|\bhi\b|termin|reserv|tisch|mochte|brauche|hallo|guten|telefon|^\s*(si|ok|yes|ja)\s*$/.test(s)) return avanti();
  if (/^\s*(grazie|thank|danke)/.test(s)) return dice(t('Prego.', 'You’re welcome.', 'Gern.'), riprendi);
  dice(persi++ ? t('Scegli da qui, o dimmi che cosa, che giorno e a che ora.', 'Pick from here, or tell me what, which day and what time.', 'Wähle hier, oder schreib mir was, welchen Tag und welche Uhrzeit.')
    : t('Questa è una prova: capisco che cosa ti serve, il giorno e l’ora. Nel sito vero, quando non so una cosa, ti do il numero del negozio.', 'This is a trial: I understand what you need, the day and the time. On the real site, when I don’t know something, I give you the shop’s number.', 'Das ist eine Probe: Ich verstehe, was du brauchst, den Tag und die Uhrzeit. Auf der echten Website gebe ich dir die Nummer des Geschäfts, wenn ich etwas nicht weiss.'), riprendi);
};
const riprendi = () => { const passo = PASSI[stato.length]; if (!stato.length && !sa.some(Boolean)) tasti([prenota], s => { risponde(s); avanti(); }); else if (passo) tasti(passo.scelte(), s => { risponde(s); stato.push(s); avanti(); }); };

if (lang !== 'it') {
  scrivi.placeholder = t('', 'Write a message…', 'Schreib eine Nachricht…');
  panno.querySelector('.chat-status').textContent = t('', 'Automatic assistant · trial', 'Automatische Assistentin · Probe');
}
const aperta = () => panno.classList.contains('open');
fab.onclick = () => { panno.classList.toggle('open'); if (aperta() && !stato) comincia(); };
uno('chatClose').onclick = () => panno.classList.remove('open');
const manda = () => { const v = scrivi.value.trim(); if (!v) return; scrivi.value = ''; if (!stato) comincia(); capisce(v); };
uno('chatSend').onclick = manda;
scrivi.addEventListener('keydown', ev => { if (ev.key === 'Enter') manda(); });
if (p.get('prova') === '1') addEventListener('load', () => { if (!aperta()) fab.click(); });
})();
