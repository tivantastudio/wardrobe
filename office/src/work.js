/* ---------- kaarigar ka page: malik ke dikhaye hue design ki list ---------- */
{
 const T=(hi,en)=>LANG=='en'?en:hi,box=$('jobs');
 const el=(t,s,c)=>{const e=document.createElement(t);if(s)e.textContent=s;if(c)e.className=c;return e};
 $('back').textContent=T('← सारे design','← All designs');$('back').onclick=()=>{location.hash='';scrollTo(0,0)};
 $('bye').textContent=T('बाहर निकलो','Log out');$('bye').onclick=async()=>{try{await fetch('crew.php',{method:'POST',headers:{'Content-Type':'application/json','X-Tivanta':'1'},body:'{"a":"out"}'});location.replace('./')}catch(e){alert(T('Internet नहीं चल रहा। दोबारा दबाओ।','No internet. Press again.'))}};
 const load=async()=>{let r,j;try{r=await fetch('crew.php',{cache:'no-store'});j=await r.json()}catch(e){}
  if(r&&r.status==401){location.reload();return}
  box.replaceChildren(el('h2',T('काटने के लिए design','Designs to cut')));
  if(!j||!j.jobs){box.append(el('p',T('List नहीं खुली। Internet देखकर page दोबारा खोलो।','The list did not load. Check the internet and reopen the page.')));return}
  const ul=el('ul');for(const o of j.jobs){const q=dec(o.h);if(!q||q.bad)continue;const d=q.d,li=el('li'),a=el('a');a.href='#'+o.h;a.append(el('b',d.code+' · W'+d.no+(d.ty?' · '+TR(tyN(d)):'')),el('span',fmtU(d.W)+' × '+fmtU(d.H)+' × '+fmtU(d.D)+' · Revision '+(d.rev||1)+' · '+new Date(o.t*1000).toLocaleDateString('en-GB')));li.append(a);ul.append(li)}
  box.append(ul.children.length?ul:el('p',T('अभी कोई design नहीं भेजा गया है। मालिक के भेजते ही यहाँ दिखेगा।','No designs yet. They appear here once the owner shows them.')))};
 load();addEventListener('hashchange',()=>{if(!location.hash.slice(1))load();else scrollTo(0,0)});
}
