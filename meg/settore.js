const q=new URLSearchParams(location.search);
for(const a of document.querySelectorAll('main a')){
 const u=new URL(a.href);
 if(['maps','referral'].includes(q.get('meg_origin')))u.searchParams.set('meg_origin',q.get('meg_origin'));
 if(['IT','CH'].includes(q.get('paese')))u.searchParams.set('paese',q.get('paese'));
 a.href=u.pathname+u.search+u.hash;
}
