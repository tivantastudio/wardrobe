/* ---------- saare job Hostinger par (sirf malik) ----------
   Q = jo abhi server par nahin pahuncha. Pehle isi browser mein rakhte hain, phir bhejte hain: internet na ho to bhi kuch nahin khota.
   K = is tab ne har job ka kaunsa roop dekha hai. Server purane roop par likhne nahin deta (clash). */
{
 const T=(hi,en)=>LANG=='en'?en:hi,box=$('cloud'),QK='tivanta-cl-q',KK='tivanta-cl',MK='tivanta-cl-mig';
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const el=(t,s,c)=>{const e=document.createElement(t);if(s)e.textContent=s;if(c)e.className=c;return e},btn=(s,f,c)=>{const b=el('button',s,c);b.type='button';b.onclick=f;return b};
 const ERR={login:['सेव नहीं हुआ: पहले login करो। काम इस फ़ोन/कंप्यूटर में सुरक्षित है।','Not saved: log in first. Your work is safe on this device.'],full:['जॉब की जगह भर गई है, सेव नहीं हुआ।','Job storage is full, so this was not saved.'],big:['यह जॉब बहुत बड़ा है, सेव नहीं हुआ।','This job is too big to save.'],design:['यह जॉब सेव नहीं हो पाया।','This job could not be saved.'],gone:['यह जॉब server पर नहीं मिला।','This job was not found on the server.'],net:['Internet नहीं है। काम इस फ़ोन/कंप्यूटर में सुरक्षित है, internet आते ही सेव होगा।','No connection. Your work is safe on this device and will be saved when the connection is back.']};
 const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}return (a>>>0).toString(36)+(b>>>0).toString(36)};
 let J=[],on=false,Q=get(QK,{}),K=get(KK,{}),busy=false,clash=null,wait=0,find='',more=false,base=null,last='';
 const fresh=new Set(),mem=c=>K[c]||(K[c]={v:0,h:''});
 const keepK=c=>{const a=get(KK,{});a[c]=K[c];const k=Object.keys(a);if(k.length>400)delete a[k[0]];put(KK,a)};
 const setQ=(c,e)=>{const a=get(QK,{});if(e){Q[c]=a[c]=e}else{delete Q[c];delete a[c]}put(QK,a)};
 const clean=(list,code,job)=>JSON.stringify(list.map(w=>{const d=clone(w);d.code=code;d.job=job;d.secs.forEach(s=>(s.items||[]).forEach(i=>{delete i._h;delete i._ry}));return d}));
 const now=()=>clean(wl(),S.code,S.job||'');
 /* do phone par ek hi din ki Job ID na takraye */
 const taken=c=>J.some(j=>j.code==c)||!!Q[c]||recentList().some(r=>r.code==c),nid=newId;
 newId=()=>{let c,n=0;do c=nid();while(taken(c)&&++n<99);fresh.add(c);return c};
 const msg=el('p','','note');msg.setAttribute('aria-live','polite');const say=(hi,en)=>{const t=T(hi,en);if(msg.textContent!=t)msg.textContent=t};
 const call=async(q,b)=>{let j;try{const r=await fetch('jobs.php'+q,b?{method:'POST',headers:{'Content-Type':'application/json','X-Tivanta':'1'},body:JSON.stringify(b)}:{cache:'no-store'});j=await r.json()}catch(e){throw {error:'net'}}if(j.error)throw j;return j};
 const hm=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),dm=t=>new Date(t).toLocaleDateString('en-GB')+' '+hm(t);
 /* abhi ka kaam Q mein: naya khaali job tab tak nahin jab tak kuch badla na ho */
 function snap(force){if(!on||!S||!/^[A-Z0-9]{1,10}$/.test(S.code||'')||!force&&document.activeElement==$('code'))return;const c=S.code,s=now(),h=hash(s);if(c+h==last)return;last=c+h;
  if(fresh.has(c)&&!K[c]){if(!base||base.c!=c){base={c,h};return}if(base.h==h)return}
  if(mem(c).h==h){if(Q[c])setQ(c);return}
  setQ(c,{data:s,name:S.job||'',h,v:mem(c).v,t:Date.now(),n:!mem(c).v&&(fresh.has(c)||Q[c]&&Q[c].n)&&!wl().some(w=>w._ex)?1:0});wait=Date.now()+1200;say('सेव हो रहा है…','Saving…')}
 async function send(){if(busy||!on||Date.now()<wait)return;const c=Object.keys(Q).find(c=>!clash||clash.c!=c);if(!c)return;const e=Q[c];busy=true;
  try{const r=await call('',{a:'save',code:c,v:e.v,name:e.name,data:e.data});J=r.jobs;Object.assign(mem(c),{v:r.v,h:e.h});keepK(c);if(Q[c]&&Q[c].h==e.h)setQ(c);else if(Q[c])setQ(c,{...Q[c],v:r.v});draw();if(!Object.keys(Q).length)say('Hostinger पर सेव है ✓ '+hm(Date.now()),'Saved on Hostinger ✓ '+hm(Date.now()))}
  catch(x){if(x.error=='clash'){if(x.jobs)J=x.jobs;if(e.n){if(c==S.code)renum();else other(c,e,1)}else if(c==S.code){clash={c,v:x.v,t:x.t};ask()}else other(c,e)}else{say(...(ERR[x.error]||ERR.net));wait=Date.now()+15000}}
  busy=false}
 const spare=()=>{const c=newId();fresh.delete(c);return c};
 /* dono roop bachao: ek nayi Job ID par */
 /* bilkul naya job, par wahi ID doosre phone par le li gayi: khud agli ID */
 function renum(){const a=S.code,h=hist.length;setQ(a);delete K[a];S.code=newId();fresh.delete(S.code);wl().forEach(w=>{w.code=S.code});fillInputs();rebuild(false);hist.length=h;last='';snap(true);if(Q[S.code])Q[S.code].n=1;toast('Job ID '+a+' pehle se thi, ab '+S.code+' hai')}
 function other(c,e,plain){const n=spare(),w=JSON.parse(e.data),nm=plain?e.name:((e.name||c)+T(' (दूसरा रूप)',' (other version)')).slice(0,120),s=clean(w,n,nm);setQ(c);setQ(n,{data:s,name:nm,h:hash(s),v:0,t:Date.now()});return n}
 const cb=el('div','','cl');cb.hidden=true;cb.setAttribute('role','alert');
 function ask(){const {c,t,v}=clash;say('','');cb.hidden=false;cb.replaceChildren(el('p',T('जॉब '+c+' कहीं और भी बदला गया है ('+dm(t*1000)+')। कौन-सा रखना है? दूसरा भी अलग जॉब बनकर लिस्ट में रहेगा, कुछ नहीं मिटेगा।','Job '+c+' was also changed on another device ('+dm(t*1000)+'). Which one do you want here? The other one stays in the list as a separate job, so nothing is lost.')),
   btn(T('वहाँ वाला खोलो','Open the other device’s version'),async()=>{snap(true);try{const r=await call('?code='+c);if(Q[c])other(c,Q[c]);end();load(r)}catch(x){say(...(ERR[x.error]||ERR.net))}},'pri'),
   btn(T('यही वाला रखो','Keep this one'),async()=>{snap(true);try{const r=await call('?code='+c),q=Q[c];other(c,{data:r.data,name:r.name});mem(c).v=r.v;if(q)setQ(c,{...q,v:r.v});end();wait=0}catch(x){say(...(ERR[x.error]||ERR.net))}}))}
 const end=()=>{clash=null;cb.hidden=true;cb.replaceChildren();last=''};
 function load(r){const w=JSON.parse(r.data);if(!Array.isArray(w)||!w.length||!w.every(x=>x&&x.secs))throw {error:'design'};if(S.code!=r.code)saveRecent();fresh.delete(r.code);WL=w;WI=0;S=WL[0];S.job=r.name;hist.length=0;cur=0;sel=0;placing=null;fillInputs();rebuild(false);secPanel();if(!MPON)playBuild();
  const h=hash(now());Object.assign(mem(r.code),{v:r.v,h});keepK(r.code);last=r.code+h;if(Q[r.code])setQ(r.code);draw()}
 async function open(c){snap(true);if(clash){say('पहले ऊपर वाला सवाल चुनो।','Answer the question above first.');cb.scrollIntoView({block:'nearest'});return}if(c==S.code)return;say('खुल रहा है…','Opening…');
  try{if(Q[c]){load({code:c,name:Q[c].name,data:Q[c].data,v:Q[c].v});mem(c).h='';last=''}else load(await call('?code='+c));say('जॉब '+c+' खुल गया।','Job '+c+' opened.');$('job').scrollIntoView({block:'center'})}catch(x){say(...(ERR[x.error]||ERR.design))}}
 async function fetchList(){if(!on||busy||document.hidden)return;try{J=(await call('')).jobs;draw();const j=J.find(j=>j.code==S.code);
   if(j&&!clash&&!Q[S.code]&&document.activeElement!=$('code')){snap();if(!Q[S.code]&&K[S.code]&&j.v>K[S.code].v){const c=S.code,r=await call('?code='+c);if(S.code==c&&!Q[c]&&hash(now())==K[c].h){load(r);say('दूसरे फ़ोन/कंप्यूटर वाला नया रूप आ गया।','Loaded the newer version from your other device.')}}}}catch(x){if(x.error=='login')say(...ERR.login)}}
 const ul=el('ul'),s=document.createElement('input'),lb=el('label',T('सारे जॉब (नाम या Job ID से ढूँढो)','All jobs (search by name or job ID)')),mb=btn('',()=>{more=!more;draw()}),bin=el('details'),bs=el('summary'),bu=el('ul');s.id='clS';s.type='search';s.autocomplete='off';lb.htmlFor='clS';s.oninput=()=>{find=s.value.trim().toLowerCase();draw()};bin.append(bs,bu);
 const kind=t=>{const n={};t.split(',').forEach(x=>{const k=TR(tyN({ty:x}));n[k]=(n[k]||0)+1});return Object.keys(n).map(k=>k+(n[k]>1?' × '+n[k]:'')).join(', ')};
 const row=(j,...b)=>{const li=el('li'),i=el('span'),w=el('span','','clb');i.append(el('b',j.name||T('बिना नाम','No name')),el('small',j.code+' · '+kind(j.ty)+' · '+dm(j.t*1000)));w.append(...b);li.append(i,w);return li};
 let sure=null;
 function draw(){const L=J.filter(j=>!j.del),D=J.filter(j=>j.del),F=L.filter(j=>!find||(j.name+' '+j.code).toLowerCase().includes(find)),n=more?F.length:6;
  ul.replaceChildren(...F.slice(0,n).map(j=>row(j,j.code==S.code?el('em',T('खुला है','Open now')):btn(T('खोलो','Open'),()=>open(j.code)),btn(sure==j.code?T('पक्का?','Sure?'):T('हटाओ','Remove'),()=>{if(sure!=j.code){sure=j.code;draw();setTimeout(()=>{if(sure==j.code){sure=null;draw()}},4000);return}sure=null;act('del',j.code)}))));
  if(!F.length)ul.append(el('li',find?T('इस नाम का जॉब नहीं मिला।','No job matches.'):T('अभी कोई जॉब सेव नहीं है।','No jobs saved yet.')));
  mb.hidden=F.length<=6;mb.textContent=more?T('कम दिखाओ','Show fewer'):T('सारे '+F.length+' दिखाओ','Show all '+F.length);bin.hidden=!D.length;bs.textContent=T('हटाए हुए जॉब (','Removed jobs (')+D.length+')';bu.replaceChildren(...D.map(j=>row(j,btn(T('वापस लाओ','Restore'),()=>act('back',j.code)))))}
 async function act(a,c){try{J=(await call('',{a,code:c})).jobs;draw();a=='del'?say('जॉब '+c+' लिस्ट से हटा दिया। नीचे "हटाए हुए" से वापस ला सकते हो।','Job '+c+' removed. You can restore it from "Removed jobs" below.'):say('जॉब '+c+' वापस आ गया।','Job '+c+' is back.')}catch(x){say(...(ERR[x.error]||ERR.net))}}
 /* pehli baar: is browser ke purane design bhi upar bhejo */
 function migrate(){if(get(MK,0))return;const g={};recentList().forEach(o=>{const r=dec(o.h);if(!r||r.bad||o.code==S.code||!/^[A-Z0-9]{1,10}$/.test(o.code))return;(g[o.code]=g[o.code]||{n:o.job,w:[]}).w.push({...r.d,job:o.job})});
  Object.keys(g).forEach(c=>{if(Q[c]||K[c])return;const w=g[c].w.sort((a,b)=>a.no-b.no),d=clean(w,c,g[c].n||'');setQ(c,{data:d,name:g[c].n||'',h:hash(d),v:0,t:Date.now()})});put(MK,1)}
 ['click','change'].forEach(t=>addEventListener(t,e=>{const x=e.target.closest&&e.target.closest('#newJob,#openRecent,#newId,#code');if(x&&(x.id!='code'||t=='change'))snap(x.id!='code')},true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)snap(true);else{fetchList();wait=0}});addEventListener('online',()=>{wait=0});addEventListener('pagehide',()=>snap(true));
 box.append(msg,cb,lb,s,ul,mb,bin);
 let seen='';setInterval(()=>{if(!on)return;snap();send();if(S.code!=seen){seen=S.code;draw()}if(clash&&clash.c!=S.code)end()},700);setInterval(fetchList,60000);
 call('').then(r=>{J=r.jobs;on=true;box.hidden=false;$('recRow').hidden=true;if(fresh.has(S.code)&&J.some(j=>j.code==S.code)){const h=hist.length;S.code=newId();wl().forEach(w=>{w.code=S.code});fillInputs();rebuild(false);hist.length=h}migrate();draw();fetchList();say('यहाँ के सारे जॉब अपने-आप Hostinger पर सेव होते हैं। सिर्फ़ मालिक को दिखते हैं।','Jobs here are saved on Hostinger by themselves. Only the owner sees them.')}).catch(()=>{});
}
