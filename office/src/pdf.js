/* ---------- job ki PDF Hostinger par (sirf malik) ---------- */
{
 const T=(hi,en)=>LANG=='en'?en:hi,box=$('pdfs');let F=[],max=0,busy=0,on=false,shown=null;
 const el=(t,s,c)=>{const e=document.createElement(t);if(s)e.textContent=s;if(c)e.className=c;return e};
 const ERR={login:['पहले login करो, फिर यह page दोबारा खोलो।','Log in first, then reopen this page.'],perm:['यह सिर्फ़ मालिक कर सकते हैं।','Only the owner can do this.'],big:['PDF 25 MB से बड़ी है, सेव नहीं हुई।','The PDF is over 25 MB and was not saved.'],pdf:['यह PDF file नहीं है, सेव नहीं हुई।','This is not a PDF, so it was not saved.'],full:['PDF की जगह भर गई है। पहले कोई पुरानी PDF हटाओ।','PDF storage is full. Remove an old PDF first.'],job:['पहले Job ID भरो।','Fill in the Job ID first.'],cut:['PDF पूरी नहीं पहुँची। दोबारा कोशिश करो।','The PDF did not arrive in full. Try again.'],net:['Internet या server से बात नहीं हो पाई। PDF सेव नहीं हुई।','Could not reach the server. The PDF was not saved.']};
 const msg=el('p','','note');msg.setAttribute('aria-live','polite');const say=(hi,en)=>{msg.textContent=T(hi,en)},bad=e=>say(...(ERR[e]||ERR.net));
 const call=async(q,b)=>{let j;try{const r=await fetch('pdf.php'+q,b!=null?{method:'POST',headers:{'X-Tivanta':'1','Content-Type':'application/pdf'},body:b}:{cache:'no-store'});j=await r.json()}catch(e){throw 'net'}if(j.error)throw j.error;F=j.files;max=j.max;return j};
 const mb=n=>n<1048576?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(1)+' MB';
 const row=(f,job)=>{const li=el('li'),a=el('a',f.name),d=el('small',(job?f.job+' · ':'')+new Date(f.t*1000).toLocaleDateString('en-GB')+' · '+mb(f.size)),w=el('span'),x=el('button',T('हटाओ','Remove'));a.href='pdf.php?id='+f.id;x.type='button';let sure=false;
  x.onclick=async()=>{if(!sure){sure=true;x.textContent=T('पक्का? दोबारा दबाओ','Sure? Press again');return}try{await call('?a=del&id='+f.id,'');say('PDF हटा दी।','PDF removed.')}catch(e){bad(e)}draw()};w.append(a,d);li.append(w,x);return li};
 const mine=el('ul'),all=el('ul'),det=el('details'),sum=el('summary'),head=el('h3'),pick=document.createElement('input'),lb=el('label',T('+ PDF जोड़ो','+ Add PDF'),'btn');
 pick.type='file';pick.accept='.pdf,application/pdf';pick.id='pdfF';lb.htmlFor='pdfF';
 function draw(){shown=S.code;const m=F.filter(f=>f.job==S.code);head.textContent=T('जॉब ','PDFs of job ')+S.code+T(' की PDF','');mine.replaceChildren(...m.map(f=>row(f)));if(!m.length)mine.append(el('li',T('अभी कोई PDF सेव नहीं है।','No PDF saved yet.')));
  all.replaceChildren(...F.map(f=>row(f,1)));sum.textContent=T('सारी PDF (','All PDFs (')+F.length+') · '+mb(F.reduce((z,f)=>z+f.size,0))+' / '+Math.round(max/1073741824)+' GB';det.hidden=!F.length}
 async function put(f){if(!on||!f)return;if(!/\.pdf$/i.test(f.name)&&f.type!='application/pdf')return bad('pdf');if(f.size>25*1048576)return bad('big');const job=S.code;busy++;say('PDF सेव हो रही है…','Saving the PDF…');
  try{const j=await call('?a=add&job='+encodeURIComponent(job)+'&name='+encodeURIComponent(f.name),f);if(j.same)say('यह PDF जॉब '+job+' में पहले से सेव है।','This PDF is already saved in job '+job+'.');else say('PDF जॉब '+job+' में सेव हो गई ✓','PDF saved in job '+job+' ✓')}catch(e){bad(e)}busy--;draw()}
 pick.onchange=()=>{const f=pick.files[0];put(f).finally(()=>{pick.value=''})};
 /* drawing se design banao to wahi PDF bhi rakh lo. capture: neeche wala handler input khaali kar deta hai */
 $('dxfF').addEventListener('change',e=>{const f=e.target.files[0];if(f&&(/\.pdf$/i.test(f.name)||f.type=='application/pdf'))put(f)},true);
 addEventListener('beforeunload',e=>{if(busy)e.preventDefault()});
 const chk=()=>{if(on&&S.code!=shown)draw()};setInterval(chk,500);
 det.append(sum,all);box.append(head,el('p',T('ऊपर डाली PDF यहाँ अपने-आप सेव होती है। सिर्फ़ मालिक को दिखती है।','A PDF you load above is saved here by itself. Only the owner sees it.'),'note'),pick,lb,msg,mine,det);
 call('').then(()=>{on=true;draw();box.hidden=false}).catch(()=>{});
}
