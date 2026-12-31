/* ---------- likhkar design: AI sirf form bharta hai, naap ka hisaab parseL() aur build() karte hain ---------- */
{
 const T=(hi,en)=>LANG=='en'?en:hi,box=$('aiMsg');let busy=false,before=null;
 const put=(id,hi,en)=>{$(id).textContent=T(hi,en)};
 put('aiH','लिखकर डिज़ाइन बनाओ','Describe the design');
 put('aiL','अलमारी, किचन, वैनिटी, बेड या फर्नीचर कैसा चाहिए, लिखो। क्लाइंट का नाम, फ़ोन या पता मत लिखो।','Say what you need. Do not write the client’s name, phone or address.');
 $('aiT').placeholder=T('जैसे: चौड़ाई 7 फुट, ऊँचाई 8 फुट, 3 shutter, 2 drawer, एक तरफ़ hanging','e.g. 7 ft wide, 8 ft high, 3 shutters, 2 drawers, hanging on one side');
 put('aiGo','फ़ॉर्म भरो','Fill the form');put('aiUndo','पुराना वापस लाओ','Bring back the old one');put('aiSetT','AI की सेटिंग (सिर्फ़ मालिक)','AI settings (owner only)');
 put('aiKeyL','OpenRouter की API key','OpenRouter API key');put('aiKeyB','Key सुरक्षित रखो','Save key');put('aiModL','Model का नाम','Model name');put('aiModB','Model बदलो','Change model');
 const ERR={login:['पहले login करो, फिर यह page दोबारा खोलो।','Log in first, then reopen this page.'],nokey:['अभी API key नहीं डाली गई है। मालिक नीचे "AI की सेटिंग" में डालें।','No API key yet. The owner can add it in AI settings below.'],
  badkey:['OpenRouter ने यह key नहीं मानी। मालिक key दोबारा डालें।','OpenRouter rejected this key. The owner should enter it again.'],credit:['OpenRouter का credit या key की limit ख़त्म है।','OpenRouter credit or the key limit has run out.'],
  busy:['AI अभी व्यस्त है या आज की free limit ख़त्म है। थोड़ी देर बाद कोशिश करो।','The AI is busy or today’s free limit is used up. Try again later.'],limit:['एक साथ बहुत सारे सवाल हो गए या आज की गिनती पूरी हो गई। बाद में कोशिश करो।','Too many requests, or today’s count is used up. Try later.'],
  model:['यह model नहीं मिला। मालिक सेटिंग में model बदलें।','This model was not found. The owner can change it in settings.'],answer:['AI का जवाब समझ नहीं आया। दोबारा दबाओ, या थोड़ा साफ़ लिखो।','The AI answer was not usable. Try again, or write it more clearly.'],
  keyform:['यह OpenRouter की key नहीं लगती। वह sk-or- से शुरू होती है।','This does not look like an OpenRouter key. It starts with sk-or-.'],net:['Internet या server से बात नहीं हो पाई। दोबारा कोशिश करो।','Could not reach the server. Try again.'],perm:['यह सिर्फ़ मालिक कर सकते हैं।','Only the owner can do this.']};
 const say=c=>T(...(ERR[c]||ERR.net));
 const call=async body=>{let r,j;try{r=await fetch('ai.php',body?{method:'POST',headers:{'Content-Type':'application/json','X-Tivanta':'1'},body:JSON.stringify(body)}:{cache:'no-store'});j=await r.json()}catch(e){throw {code:'net'}}if(j.error)throw {code:j.error};return j};
 const lines=(ok,list)=>{box.replaceChildren();if(ok){const p=document.createElement('p');p.className='aiok';p.textContent=ok;box.append(p)}if(list.length){const u=document.createElement('ul');list.forEach(([c,t])=>{const l=document.createElement('li');l.className=c;l.textContent=t;u.append(l)});box.append(u)}};
 const digits=s=>String(s).replace(/[०-९]/g,c=>c.charCodeAt(0)-0x966);
 /* AI ka jawab -> design. Har cheez yahin jaanchi jaati hai. */
 function fromAI(a,text){
  let n=clone(S);const said=digits(text).toLowerCase(),nums=(said.match(/\d+(?:\.\d+)?/g)||[]).map(Number),info=[],NM={W:['चौड़ाई','Width'],H:['ऊँचाई','Height'],D:['गहराई','Depth'],P:['Skirting','Skirting'],L:['Loft','Loft']};
  /* alag kism ho to us kism ke taiyaar design se shuru, job aur material wahi rehta hai */
  if(!TY[a.type]&&/almari|almira|wardrobe|अलमारी|वार्डरोब/.test(said))a.type='W';const ty=a.type=='W'?'':TY[a.type]?a.type:S.ty||'';if(ty=='B'){NM.W=['गद्दे की चौड़ाई','Mattress width'];NM.D=['गद्दे की लंबाई','Mattress length'];NM.H=['बॉक्स की ऊँचाई','Box height'];NM.L=['Headboard','Headboard']}
  if(ty!=(S.ty||'')){const p=PRESETS.find(x=>(x.d.ty||'')==ty);['door','sn','sgl','pw','L','Ls','ty','nm'].forEach(k=>delete n[k]);Object.assign(n,clone(p.d))}
  if(TY[a.type]||a.type=='W')info.push(['aig',TR(tyN(n))]);const lim=limOf(ty);
  const known=v=>(digits(v).match(/\d+(?:\.\d+)?/g)||[]).every(x=>nums.includes(+x)||+x==0);
  const len=v=>typeof v=='string'&&/[a-z'"]/i.test(v)?Math.round(parseL(digits(v))):NaN;
  for(const k of ['W','H','D','P','L']){const nm=T(...NM[k]),mm=len(a[k]);
   if(a[k]==null||isNaN(mm)){if('WHD'.includes(k))info.push(['aiw',nm+': '+T('नहीं लिखा था, पुराना ','not given, kept ')+fmtU(n[k])]);continue}
   if(k=='L'&&ty&&ty!='B')continue;const v=clamp(mm,...lim[k]);n[k]=v;
   if(v!=mm)info.push(['aiw',nm+': '+fmtU(mm)+T(' नहीं बन सकता, ',' is not possible, set to ')+fmtU(v)+T(' रखा','')]);
   else info.push([known(a[k])?'aig':'aiw',nm+': '+a[k]+' = '+v+' mm'+(known(a[k])?'':T(' (AI का अंदाज़ा, जाँचो)',' (AI’s guess, check it)'))])}
  if(ty){}else if(a.door=='S'){n.door='S';const c=a.sliding|0;n.sn=c>=2&&c<=4?c:0;if(a.glass)n.sgl=1;else delete n.sgl}else if(a.door=='H'){delete n.door;delete n.sn;delete n.sgl}
  if(ty!='B'&&Array.isArray(a.sections)&&a.sections.length){
   let shr=false;
   n.secs=a.sections.slice(0,5).map(q=>{q=q||{};const w=len(q.w),s={w:w>0?clamp(w,150,3000):0,sh:n.door=='S'?1:clamp(q.shutters|0,0,2),items:[]};
    if(q.open){s.o=1;s.sh=0;s.items=[{k:'F',h:0}];return s}
    if(q.glass&&s.sh)s.g=1;
    (Array.isArray(q.items)?q.items:[]).slice(0,10).forEach(i=>{if(!i||!'DFR'.includes(i.k)||!i.k)return;const h=len(i.h),it={k:i.k,h:h>0?clamp(h,60,3000):ty?-1:{D:200,F:350,R:1000}[i.k]};const c=clamp(i.across|0,1,4);if(i.k=='D'&&c>1)it.c=c;s.items.push(it)});
    if(!s.items.length||!ty&&s.items[s.items.length-1].k=='D')s.items.push({k:'F',h:0});
    /* jagah se zyada ho to khane aur hanging ko barabar chhota karo, drawer waise hi rahenge */
    const its=s.items,m=its.length,sum=f=>its.slice(0,-1).reduce((z,i)=>z+(f(i)?i.h:0),0);let gap=0;its.forEach((i,j)=>{if(j<m-1&&!(i.k=='D'&&its[j+1].k=='D'))gap+=n.t});
    /* furniture: jiska naap nahin likha, unme bachi jagah barabar */
    const auto=its.filter((i,j)=>i.h<0||j==m-1).length,free=n.H-n.P-2*n.t-gap-its.slice(0,-1).reduce((z,i)=>z+Math.max(0,i.h),0),each=Math.max(100,Math.floor(free/auto));its.forEach(i=>{if(i.h<0)i.h=each});
    const room=n.H-n.P-2*n.t-gap-(ty?100:300)-sum(i=>i.k=='D'),rest=sum(i=>i.k!='D');if(rest>room&&room>0){shr=true;its.slice(0,-1).forEach(i=>{if(i.k!='D')i.h=Math.max(60,Math.floor(i.h*room/rest/10)*10)})}
    its[m-1].h=0;return s});
   if(n.secs.every(s=>s.w)){n.secs[n.secs.length-1].w=0}
   if(shr)info.push(['aiw',T('अंदर की ऊँचाई में बैठाने के लिए कुछ खाने छोटे किए','Some compartments were made smaller to fit the height')]);
   if(a.sections.length>5)info.push(['aiw',T('5 से ज़्यादा section नहीं बनते, पहले 5 लिए','Only 5 sections are possible, the first 5 were used')]);
  }
  /* likhi hui ginti ka milaan: AI par bharosa nahin, khud ginte hain */
  const cnt={shutter:n.door=='S'?(n.sn||null):n.secs.reduce((z,s)=>z+(s.o?0:s.sh),0),drawer:n.secs.reduce((z,s)=>z+s.items.reduce((y,i)=>y+(i.k=='D'?i.c||1:0),0),0),section:n.secs.length};
  const RX={shutter:/(\d+)\s*(?:sliding\s*)?(?:shutter|शटर|darwaz|दरवाज|door)/g,drawer:/(\d+)\s*(?:drawer|draw|ड्रॉ|ड्रा|दराज)/g,section:/(\d+)\s*(?:section|सेक्शन)/g};
  for(const k in RX){const m=[...said.matchAll(RX[k])];if(!m.length||cnt[k]==null)continue;const want=m.reduce((z,x)=>z+ +x[1],0);info.push(cnt[k]==want?['aig',cnt[k]+' '+k]:['aiw',T('आपने '+want+' '+k+' लिखे, बने '+cnt[k]+'। नीचे ठीक कर लो।','You wrote '+want+' '+k+', got '+cnt[k]+'. Correct it below.')])}
  if(typeof a.note=='string'&&a.note.trim())info.push(['ain','AI: '+a.note.trim().slice(0,240)]);
  return {n,info}}
 $('aiGo').onclick=async()=>{const text=$('aiT').value.trim();if(busy)return;if(text.length<4){lines('',[['aiw',T('पहले लिखो कि क्या बनाना है।','First write what you need.')]]);return}
  busy=true;$('aiGo').disabled=true;put('aiGo','AI पढ़ रहा है…','AI is reading…');lines('',[]);const at=S,was=JSON.stringify(S);
  try{const r=await call({a:'fill',text});
   if(S!==at||JSON.stringify(S)!==was){lines('',[['aiw',T('इस बीच design बदल गया, इसलिए AI का जवाब नहीं लगाया। दोबारा दबाओ।','The design changed meanwhile, so the answer was not applied. Press again.')]]);return}
   const {n,info}=fromAI(r.d,text);before=was;push();for(const k of Object.keys(S))if(!(k in n))delete S[k];Object.assign(S,n);cur=0;sel=0;fillInputs();rebuild(false);playBuild();syncTools();$('aiUndo').hidden=false;
   lines(T('फ़ॉर्म भर गया। काटने से पहले नाप जाँच लो:','Form filled. Check the sizes before cutting:'),info)}
  catch(e){lines('',[['aiw',e&&e.code?say(e.code):say('answer')]])}
  finally{busy=false;$('aiGo').disabled=false;put('aiGo','फ़ॉर्म भरो','Fill the form')}};
 $('aiUndo').onclick=()=>{if(!before)return;push();const o=JSON.parse(before);for(const k of Object.keys(S))delete S[k];Object.assign(S,o);before=null;cur=0;sel=0;fillInputs();rebuild(false);syncTools();$('aiUndo').hidden=true;lines(T('पुराना design वापस आ गया।','The old design is back.'),[])};
 const setm=t=>{$('aiSetMsg').textContent=t};
 const state=j=>{$('aiSet').hidden=!j.owner;if(j.owner){$('aiMod').value=j.model;setm(j.key?T('Key रखी हुई है। ','A key is saved. ')+(j.left!=null?T('बची limit: $','Limit left: $')+j.left:''):T('अभी key नहीं है।','No key yet.'));if(!j.key)$('aiSet').open=true}};
 $('aiKeyF').onsubmit=async e=>{e.preventDefault();const k=$('aiKey').value.trim();$('aiKey').value='';if(!k)return;setm('…');try{const j=await call({a:'key',key:k});state(j);setm(T('Key सुरक्षित रख ली और OpenRouter ने मान ली। ','Key saved and accepted by OpenRouter. ')+(j.left!=null?T('बची limit: $','Limit left: $')+j.left:T('इस key पर खर्च की limit नहीं है, OpenRouter में लगा दो।','This key has no spending limit, set one in OpenRouter.')))}catch(x){setm(say(x.code))}};
 $('aiModF').onsubmit=async e=>{e.preventDefault();try{state(await call({a:'model',model:$('aiMod').value.trim()}));setm(T('Model बदल गया।','Model changed.'))}catch(x){setm(say(x.code))}};
 call().then(state).catch(e=>{if(e.code=='login')lines('',[['aiw',say('login')]])});
}
