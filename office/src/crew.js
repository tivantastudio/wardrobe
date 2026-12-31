/* ---------- kaarigar: design dikhana aur unke login (sirf malik) ---------- */
{
 const T=(hi,en)=>LANG=='en'?en:hi,box=$('crew');let D={jobs:[],staff:[]};
 const el=(t,s,c)=>{const e=document.createElement(t);if(s)e.textContent=s;if(c)e.className=c;return e},btn=(s,f,c)=>{const b=el('button',s,c);b.type='button';b.onclick=f;return b};
 const ERR={login:['पहले login करो, फिर यह page दोबारा खोलो।','Log in first, then reopen this page.'],perm:['यह सिर्फ़ मालिक कर सकते हैं।','Only the owner can do this.'],name:['नाम लिखो (40 अक्षर तक)।','Write a name (up to 40 letters).'],full:['जगह भर गई है। पहले कोई पुराना हटाओ।','The list is full. Remove an old one first.'],design:['यह design नहीं भेजा जा सका।','This design could not be sent.'],net:['Internet या server से बात नहीं हो पाई। दोबारा कोशिश करो।','Could not reach the server. Try again.']};
 const msg=el('p','','note');msg.setAttribute('aria-live','polite');const say=(hi,en)=>{msg.textContent=T(hi,en)};
 const call=async b=>{let j;try{const r=await fetch('crew.php',b?{method:'POST',headers:{'Content-Type':'application/json','X-Tivanta':'1'},body:JSON.stringify(b)}:{cache:'no-store'});j=await r.json()}catch(e){throw 'net'}if(j.error)throw j.error;return j};
 const go=async(b,ok)=>{say('…','…');try{const j=await call(b);D=j;lists();ok(j)}catch(e){say(...(ERR[e]||ERR.net))}};
 const jobs=el('ul'),staff=el('ul'),fresh=el('div'),name=document.createElement('input');name.id='crewN';name.maxLength=40;name.autocomplete='off';
 const row=(t,l,f)=>{const li=el('li');li.append(el('span',t),btn(l,f));return li};
 function lists(){
  jobs.replaceChildren(...D.jobs.map(o=>{const q=dec(o.h),d=q&&q.d;return row(d?d.code+' · W'+d.no+' · Revision '+(d.rev||1):'?',T('मत दिखाओ','Stop showing'),()=>go({a:'hide',h:o.h},()=>say('यह design अब कारीगर को नहीं दिखेगा।','Workers no longer see this design.')))}));
  staff.replaceChildren(...D.staff.map(w=>{let sure=false;const li=row(w.name,T('Login बंद करो','Remove login'),e=>{if(!sure){sure=true;e.currentTarget.textContent=T('पक्का? दोबारा दबाओ','Sure? Press again');return}go({a:'del',id:w.id},()=>say('Login बंद हो गया।','Login removed.'))});return li}))}
 const show=btn(T('यह design कारीगर को दिखाओ','Show this design to workers'),()=>{const bad=checkAll();if(bad){msg.textContent=TR(bad);return}go({a:'show',h:enc(S)},()=>{S._ex=1;save();say('कारीगर को दिख रहा है। Design बदलो तो यह button दोबारा दबाना।','Workers can see it now. If you change the design, press this again.')})},'pri');
 const add=el('form');add.className='row';const lb=el('label',T('कारीगर का नाम','Worker’s name'));lb.htmlFor='crewN';lb.style.width='100%';const ab=el('button',T('नया login बनाओ','Create login'));name.style.cssText='flex:1;min-width:0';add.append(lb,name,ab);
 add.onsubmit=e=>{e.preventDefault();go({a:'add',name:name.value},j=>{name.value='';say('','');const t=T('Tivanta वार्डरोब: ','Tivanta wardrobe: ')+location.origin+location.pathname+'\n'+T('आपका code: ','Your code: ')+j.code,wa=el('a',T('WhatsApp पर भेजो','Send on WhatsApp'),'btn');wa.href='https://wa.me/?text='+encodeURIComponent(t);wa.target='_blank';wa.rel='noopener';
  fresh.replaceChildren(el('p',j.name+T(' का code: ','’s code: ')),el('b',j.code),el('p',T('यह code सिर्फ़ अभी दिखेगा। अभी भेज दो या लिख लो।','This code is shown only now. Send it or write it down.')),wa)})};
 const det=el('details'),st=el('summary',T('कारीगर के login','Worker logins'));fresh.className='cf';det.append(st,add,fresh,staff);
 box.append(el('h3',T('कारीगर','Workers')),el('p',T('कारीगर को सिर्फ़ यहाँ से भेजे design, drawing और cutting दिखते हैं। Client का नाम, material और AI नहीं दिखते।','Workers see only the designs you show here, with drawing and cutting. They do not see the client’s name, materials or AI.'),'note'),show,msg,jobs,det);
 call().then(j=>{if(!j.staff)return;D=j;lists();box.hidden=false}).catch(()=>{});
}
