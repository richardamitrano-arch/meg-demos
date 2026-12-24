const q=new URLSearchParams(location.search);
if(['IT','CH'].includes(q.get('paese')))document.documentElement.dataset.paese=q.get('paese'); // se manca, il Paese lo mette paese.js
for(const a of document.querySelectorAll('main a')){
 const u=new URL(a.href);
 if(['maps','referral'].includes(q.get('meg_origin')))u.searchParams.set('meg_origin',q.get('meg_origin'));
 if(['IT','CH'].includes(q.get('paese')))u.searchParams.set('paese',q.get('paese'));
 a.href=u.pathname+u.search+u.hash;
}
