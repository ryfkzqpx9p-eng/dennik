'use strict';
const VER='D-01',KEY='dennik1',TOK='dennik1-kluc';
const API='https://api.airtable.com/v0/appR5DyFuM5yr6TCI/tblmJBPcPnrfOqwvD';
const F={date:'fldAU8nXzxcXphmKp',kg:'fld5ZImPJkBcTb4Gp',tuk:'fldFE6PTgbUkNpQX8',podk:'fldppXbApgYYGZRJr',visc:'fldefXxTjEHXenAXg',pas:'fldS1XoOlTkJQJbta',drinky:'fld8lDynTiBRKjQ1p',
 abc:'fldvdK0gfQRxdopce',cv:'fldQsgk7hQKPIRBcX',ch:'fld35u3SjEszDMCiV',kava:'fld0XHlaJrxxv1mcl',mask:'fldG0H487Kc1OvHes',esp:'fld755req3ncvPFOf',ua:'fldANg69M44GBvXrb',spanok:'fldr4InRsoAWiIePa'};
const F_ALK='fldgpI83QKFsVZFw9',F_SUM='fldrFY3PVCF4di8iV';
const NUM={kg:['Hmotnosť',40,200],tuk:['Tuk %',3,70],podk:['Podk. %',3,70],visc:['Viscer.',1,60],pas:['Pás cm',50,200]};
const H=[['abc','ABC strava','ABC','#F2C230'],['cv','Cvičenie','Cvič','#2F6FB5'],['ch','Chôdza','Chôd','#5B9BD5'],['kava','Bez kávy','Káva','#B5533C'],['mask','Bez maškrtenia','Mašk','#7A5AA6'],['esp','ESP','ESP','#4F6B5F'],['ua','UA','UA','#4F6B5F'],['spanok','Spánok 7 h+','Spán','#33527A']];
const DN=['Ne','Po','Ut','St','Št','Pi','So'],DL=['Nedeľa','Pondelok','Utorok','Streda','Štvrtok','Piatok','Sobota'];
const MES=['Január','Február','Marec','Apríl','Máj','Jún','Júl','August','September','Október','November','December'];
const $=i=>document.getElementById(i),pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),dt=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const add=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)},today=()=>iso(new Date());
const f=(x,n=1)=>x==null?'':(Math.round(x*10**n+1e-6)/10**n).toFixed(n).replace('.',','),fkg=x=>x==null?'':f(x,2).replace(/0$/,'');
const wide=()=>matchMedia('(min-width:900px)').matches;

let st=load(),cur=today(),wasToday=cur,view='den',rv='tab',mon=cur.slice(0,7),span=13,busy=false,again=false,msg='',timer=0;
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.days&&s.dirty)return s}catch{}return{days:{},dirty:{},last:0,full:0}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(st));return true}catch{toast('Pamäť je plná, zápis sa neuložil');return false}}
const token=()=>localStorage.getItem(TOK)||'';
const day=d=>st.days[d]||{};
function toast(t){const e=$('toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2600)}

// ---- zapis ----
function put(d,k,v){const o=st.days[d]||(st.days[d]={});if(v==null||v===false)delete o[k];else o[k]=v;(st.dirty[d]||(st.dirty[d]={}))[k]=1;persist();paint();later()}
function later(){clearTimeout(timer);if(token())timer=setTimeout(()=>sync(),5000)}
function fields(d,keys){const o=day(d),r={[F.date]:d};for(const k of keys)r[F[k]]=k in NUM||k==='drinky'?(o[k]??null):!!o[k];
 if(keys.includes('drinky'))r[F_ALK]=o.drinky===0;
 if(keys.some(k=>['cv','ch','esp','ua','kava','drinky'].includes(k)))r[F_SUM]=['cv','ch','esp','ua','kava'].filter(k=>o[k]).length+(o.drinky===0?1:0);return r}
function parse(x){const r={};for(const k in F){if(k==='date')continue;const v=x[F[k]];if(k in NUM||k==='drinky'){if(typeof v==='number')r[k]=v}else if(v===true)r[k]=true}
 if(r.drinky==null&&x[F_ALK]===true)r.drinky=0;return r}

// ---- Airtable ----
async function api(q,opt={},tok=token()){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);let r;
 try{r=await fetch(API+q,{...opt,signal:c.signal,headers:{Authorization:'Bearer '+tok,...(opt.body?{'Content-Type':'application/json'}:{})}});
  if(r.ok)return await r.json()}catch{throw Error('Bez pripojenia')}finally{clearTimeout(t)}
 throw Error(r.status===401?'Kľúč neplatí':r.status===403||r.status===404?'Kľúč nemá prístup k báze':r.status===429?'Airtable je zaneprázdnený alebo je vyčerpaný mesačný limit':'Airtable odmietol zápis ('+r.status+')')}
async function push(){
 for(;;){const ds=Object.keys(st.dirty).slice(0,10);if(!ds.length)return;
  const snap=ds.map(d=>[d,Object.keys(st.dirty[d]),JSON.stringify(day(d))]);
  await api('',{method:'PATCH',body:JSON.stringify({performUpsert:{fieldsToMergeOn:[F.date]},returnFieldsByFieldId:true,records:snap.map(([d,k])=>({fields:fields(d,k)}))})});
  for(const[d,k,old]of snap){const was=JSON.parse(old),now=day(d);for(const x of k)if(was[x]===now[x])delete st.dirty[d][x];if(!Object.keys(st.dirty[d]).length)delete st.dirty[d]}
  persist();if(Object.keys(st.dirty).length)await new Promise(r=>setTimeout(r,250))}}
async function pull(full,tok){
 const start=Date.now(),got={};let off='';
 const flt=full?'':'&filterByFormula='+encodeURIComponent(`IS_AFTER(LAST_MODIFIED_TIME(),'${new Date(st.last-180000).toISOString()}')`);
 do{const j=await api('?returnFieldsByFieldId=true&pageSize=100'+flt+(off?'&offset='+encodeURIComponent(off):''),{},tok);
  for(const r of j.records){const d=r.fields[F.date];if(/^\d{4}-\d\d-\d\d$/.test(d||''))got[d]={...got[d],...parse(r.fields)}}off=j.offset||''}while(off);
 if(full)for(const d in st.days)if(!got[d])got[d]={};
 for(const d in got){const n=got[d],o=day(d);for(const k in st.dirty[d]||{}){if(o[k]==null)delete n[k];else n[k]=o[k]}if(Object.keys(n).length)st.days[d]=n;else delete st.days[d]}
 st.last=start;if(full)st.full=start;persist()}
async function sync(o={}){
 if(!token())return;if(busy){again=true;return}busy=true;clearTimeout(timer);paint();
 try{await push();if(o.full||!st.full)await pull(true);else if(o.pull)await pull(false);msg=''}catch(e){msg=e.message}
 busy=false;draw();if(again){again=false;later()}}
function wake(){const t=today();if(t!==wasToday){if(cur===wasToday)cur=t;if(mon===wasToday.slice(0,7))mon=t.slice(0,7);wasToday=t}
 draw();if(Date.now()-st.last>180000||Object.keys(st.dirty).length)sync({pull:Date.now()-st.last>180000})}

// ---- den ----
function stateText(){const n=Object.keys(st.dirty).length,dn=n===1?'1 deň':n<5?n+' dni':n+' dní';
 if(!token())return'Airtable nie je pripojený, údaje sú len tu';if(busy)return'Ukladám do Airtable…';
 if(msg)return msg+(n?' · čaká '+dn:'');if(n)return'Čaká na odoslanie: '+dn;return st.last?'Uložené v Airtable':''}
function lastKg(d){let b='';for(const k in st.days)if(k<d&&k>b&&st.days[k].kg!=null)b=k;return b?st.days[b].kg:null}
function avg7(d){const a=[];for(let i=0;i<7;i++){const v=day(add(d,-i)).kg;if(v!=null)a.push(v)}return a.length?a.reduce((x,y)=>x+y,0)/a.length:null}
function build(){
 $('day').innerHTML=`<div class="card"><div class="w"><button data-k="-.05" aria-label="Menej">−</button><div><input data-n="kg" inputmode="decimal" autocomplete="off" aria-label="Hmotnosť"> kg</div><button data-k=".05" aria-label="Viac">+</button></div><div class="sub" id="avg"></div>
 <div class="four">${['tuk','podk','visc','pas'].map(k=>`<label>${NUM[k][0]}<input data-n="${k}" inputmode="decimal" autocomplete="off"></label>`).join('')}</div></div>
 <div class="card row"><b>Drinky</b><div class="seg">${[0,1,2,3].map(n=>`<button data-a="${n}">${n===3?'3+':n}</button>`).join('')}</div></div>
 <div class="grid">${H.map(h=>`<button class="t" data-h="${h[0]}">${h[1]}<span></span></button>`).join('')}</div><div class="sub" id="state"></div>`;
 $('day').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const v=day(cur).kg??lastKg(cur);if(v==null)return toast('Prvú hmotnosť napíš číslom');put(cur,'kg',Math.round((v+ +b.dataset.k)*20)/20)});
 $('day').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>put(cur,'drinky',day(cur).drinky=== +b.dataset.a?null:+b.dataset.a));
 $('day').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>put(cur,b.dataset.h,!day(cur)[b.dataset.h]));
 $('day').querySelectorAll('[data-n]').forEach(i=>{const k=i.dataset.n,val=()=>{const s=i.value.trim().replace(',','.');if(!s)return null;const v=/^\d+(\.\d+)?$/.test(s)?+(+s).toFixed(k==='kg'?2:1):NaN;return v>=NUM[k][1]&&v<=NUM[k][2]?v:NaN};
  i.oninput=()=>{const v=val();if(!Number.isNaN(v)&&(v??undefined)!==day(cur)[k])put(cur,k,v)};
  i.onchange=()=>{if(Number.isNaN(val()))toast(`${NUM[k][0]}: číslo od ${NUM[k][1]} do ${NUM[k][2]}`)};
  i.onblur=()=>paint();i.onkeydown=e=>{if(e.key==='Enter')i.blur()}});}
function paint(){const d=day(cur),x=dt(cur),av=avg7(cur);
 $('title').textContent=DL[x.getDay()]+' '+x.getDate()+'. '+(x.getMonth()+1)+'.'+(cur.slice(0,4)===today().slice(0,4)?'':' '+cur.slice(0,4));
 $('next').style.visibility=cur>=today()?'hidden':'';
 $('day').querySelectorAll('[data-n]').forEach(i=>{const k=i.dataset.n;if(i!==document.activeElement)i.value=k==='kg'?fkg(d.kg):f(d[k]).replace(/,0$/,'');if(k==='kg')i.placeholder=fkg(lastKg(cur))||'0,0'});
 $('avg').textContent=av==null?'':'7-dňový priemer '+f(av)+' kg';
 $('day').querySelectorAll('[data-a]').forEach(b=>{const on=d.drinky=== +b.dataset.a;b.className=(on?'on':'')+(b.dataset.a==='0'?' zero':'');b.setAttribute('aria-pressed',on)});
 $('day').querySelectorAll('[data-h]').forEach(b=>{const on=!!d[b.dataset.h];b.className='t'+(on?' on':'');b.style.background=on?H.find(h=>h[0]===b.dataset.h)[3]:'';b.setAttribute('aria-pressed',on);b.lastChild.textContent=on?'✓':''});
 $('state').textContent=stateText();$('state').classList.toggle('err',!!msg&&!busy);
 if(wide()&&rv!=='viac')right()}

// ---- tabulka, graf, viac ----
function table(){const t=today(),n=new Date(+mon.slice(0,4),+mon.slice(5),0).getDate(),R=[];
 for(let i=n;i>0;i--){const d=mon+'-'+pad(i);if(d>t)continue;const o=day(d),x=dt(d),w=x.getDay();
  R.push(`<tr data-d="${d}" class="${w%6===0?'we':''}${wide()&&d===cur?' sel':''}"><td>${DN[w]}<br> ${i}.${+mon.slice(5)}.</td><td><b>${f(o.kg)}</b></td><td class="x">${f(o.tuk)}</td><td class="x">${f(o.podk)}</td><td class="x">${f(o.visc).replace(/,0$/,'')}</td><td class="x">${f(o.pas).replace(/,0$/,'')}</td><td style="${o.drinky===0?'background:#2E7D32;color:#fff':''}">${o.drinky==null?'':o.drinky===0?'✓':o.drinky>=3?'3+':o.drinky}</td>${H.map((h,j)=>`<td class="${j>4?'x':''}" style="${o[h[0]]?'background:'+h[3]:''}"></td>`).join('')}</tr>`)}
 $('right').innerHTML=`<table><thead><tr><th>Deň</th><th>kg</th><th class="x">Tuk %</th><th class="x">Podk. %</th><th class="x">Viscer.</th><th class="x">Pás</th><th>Alk</th>${H.map((h,j)=>`<th class="${j>4?'x':''}">${h[2]}</th>`).join('')}</tr></thead><tbody>${R.join('')}</tbody></table>`;
 $('right').querySelectorAll('tr[data-d]').forEach(r=>r.onclick=()=>{cur=r.dataset.d;if(!wide())view='den';draw()})}
function graph(){const t=today(),mo=add(t,-((dt(t).getDay()+6)%7)),W=[];
 for(let i=span-1;i>=0;i--){const s=add(mo,-7*i),k=[];let n=0,z=0;for(let j=0;j<7;j++){const o=day(add(s,j));if(o.kg!=null)k.push(o.kg);if(o.drinky!=null)z=1;if(o.drinky===0)n++}W.push({s,w:k.length?k.reduce((a,b)=>a+b,0)/k.length:null,n,z})}
 const v=W.filter(x=>x.w!=null).map(x=>x.w),seg=`<div class="row" style="margin-bottom:8px"><div class="seg wide">${[[13,'3 mesiace'],[26,'6 mesiacov'],[52,'Rok']].map(([n,l])=>`<button data-s="${n}" class="${n===span?'on':''}">${l}</button>`).join('')}</div></div>`;
 let g='<p>Zatiaľ tu nie je žiadna hmotnosť.</p>';
 if(v.length){let lo=Math.floor(Math.min(...v)),hi=Math.ceil(Math.max(...v));if(hi-lo<2)hi=lo+2;const step=Math.ceil((hi-lo)/5);hi=lo+Math.ceil((hi-lo)/step)*step;
  const w=Math.min(1000,$('right').clientWidth-(wide()?32:20))-20,p=wide()?300:200,b=p+36,X=i=>34+(i+.5)*(w-38)/span,Y=q=>12+(hi-q)/(hi-lo)*(p-12),bw=Math.max(3,Math.min(28,(w-38)/span*.66));let path='',pen=false,lab='',lx=-99;
  W.forEach((q,i)=>{if(q.w==null)pen=false;else{path+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(q.w).toFixed(1);pen=true}});
  W.forEach((q,i)=>{const d=dt(q.s),x=X(i);if(x-lx>=40&&x<w-12){lab+=`<text x="${x}" y="${b+86}" text-anchor="middle">${d.getDate()}.${d.getMonth()+1}.</text>`;lx=x}});
  const grid=[];for(let q=lo;q<=hi;q+=step)grid.push(q);
  g=`<h2>Týždenný priemer (kg)</h2><svg viewBox="0 0 ${w} ${b+92}" role="img" aria-label="Týždenná hmotnosť a dni bez alkoholu">${grid.map(q=>`<line x1="32" x2="${w}" y1="${Y(q)}" y2="${Y(q)}" stroke="#dfe5e1"/><text x="26" y="${Y(q)+4}" text-anchor="end">${q}</text>`).join('')}<path d="${path}" fill="none" stroke="#123D2E" stroke-width="2.5" stroke-linejoin="round"/>${W.map((q,i)=>(q.w==null?'':`<circle cx="${X(i)}" cy="${Y(q.w)}" r="${span>26?2:3.5}" fill="#123D2E"><title>Týždeň od ${dt(q.s).getDate()}.${dt(q.s).getMonth()+1}.: ${f(q.w)} kg</title></circle>`)+(q.z?`<rect x="${X(i)-bw/2}" y="${b+70-q.n*8}" width="${bw}" height="${Math.max(1,q.n*8)}" rx="1.5" fill="${q.n>=5?'#2E7D32':'#9CC79A'}"><title>${q.n} dní bez alkoholu</title></rect>`:'')).join('')}<text x="32" y="${b+2}" style="font-weight:600;fill:#17251f">Dni bez alkoholu v týždni</text>${lab}</svg>`}
 $('right').innerHTML=seg+`<div class="card">${g}</div><div class="sub">Tmavozelený stĺpec = aspoň 5 dní bez alkoholu</div>`;
 $('right').querySelectorAll('[data-s]').forEach(e=>e.onclick=()=>{span=+e.dataset.s;graph()})}
function more(){const on=!!token();
 $('right').innerHTML=`<div class="card"><h2>Airtable</h2><p id="ms"></p>${on?'<button class="big main" id="full">Načítať všetko znova</button><button class="big" id="out">Odpojiť toto zariadenie</button>':'<p>Vlož prístupový kľúč. Uloží sa len v tomto zariadení.</p><input class="key" id="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Prístupový kľúč"><button class="big main" id="conn">Pripojiť</button>'}</div>
 <div class="card"><h2>Záloha</h2><p>Zapísaných dní: ${Object.keys(st.days).length}</p><button class="big" id="save">Uložiť zálohu</button><button class="big" id="imp" ${on&&st.full?'':'disabled'}>Načítať zo súboru</button><p class="sub">${on&&st.full?'Doplní len prázdne miesta, nič neprepíše.':'Súbor sa dá načítať až po pripojení.'}</p><input type="file" id="file" accept=".json,application/json" hidden></div><div class="sub">Denník, verzia ${VER}</div>`;
 $('ms').textContent=stateText();$('ms').className=msg&&!busy?'err':'';
 if(on){$('full').onclick=()=>sync({full:true}).then(()=>toast(msg||'Hotovo'));
  $('out').onclick=()=>{const n=Object.keys(st.dirty).length;if(confirm((n?'Pozor, '+n+' zmenených dní ešte nie je v Airtable. ':'')+'Odpojiť? Kľúč aj údaje sa z tohto zariadenia vymažú, v Airtable zostanú.')){localStorage.removeItem(TOK);localStorage.removeItem(KEY);st=load();msg='';draw()}}}
 else $('conn').onclick=async()=>{const k=$('key').value.trim();if(!k)return;$('conn').disabled=true;$('ms').textContent='Overujem…';
  try{busy=true;await pull(true,k);localStorage.setItem(TOK,k);msg='';toast('Pripojené')}catch(e){msg=e.message}busy=false;const m=msg;draw();if(m){$('ms').textContent=m;$('ms').className='err';msg=''}else sync()};
 $('save').onclick=backup;$('imp').onclick=()=>$('file').click();$('file').onchange=e=>{const x=e.target.files[0];if(x)restore(x)}}
async function backup(){const n='dennik-zaloha-'+today()+'.json',file=new File([JSON.stringify({dennik:1,days:st.days})],n,{type:'application/json'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]})}catch{}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function restore(file){let j;try{j=JSON.parse(await file.text())}catch{}if(j?.dennik!==1||typeof j.days!=='object'||!j.days)return toast('Toto nie je súbor denníka');
 let n=0;for(const d in j.days){if(!/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d)||d>today())continue;const s=j.days[d]||{};let hit=0;
  for(const k in F){if(k==='date'||day(d)[k]!=null)continue;const v=s[k],r=NUM[k];const ok=r?typeof v==='number'&&v>=r[1]&&v<=r[2]:k==='drinky'?[0,1,2,3].includes(v):v===true;
   if(ok){(st.days[d]||(st.days[d]={}))[k]=v;(st.dirty[d]||(st.dirty[d]={}))[k]=1;hit=1}}n+=hit}
 persist();draw();toast(n?'Doplnené dni: '+n:'Nič nové na doplnenie');if(n)sync()}
function right(){const s=$('right').scrollTop,m=rv==='tab';$('mPrev').style.visibility=m?'':'hidden';$('mNext').style.visibility=m&&mon<today().slice(0,7)?'':'hidden';
 $('rTitle').textContent=m?MES[+mon.slice(5)-1]+' '+mon.slice(0,4):rv==='graf'?'Hmotnosť a alkohol':'Viac';m?table():rv==='graf'?graph():more();$('right').scrollTop=s}
function draw(){if(view!=='den')rv=view;$('app').dataset.view=view;document.querySelectorAll('nav button').forEach(b=>b.className=(wide()?rv:view)===b.dataset.v?'on':'');
 const typing=document.activeElement?.id==='key';if((view!=='den'||wide())&&!typing)right();if(rv==='viac'||!wide())paint();else paint()}
const mm=n=>{const d=new Date(+mon.slice(0,4),+mon.slice(5)-1+n,1);mon=iso(d).slice(0,7);$('right').scrollTop=0;right()};
const go=d=>{document.activeElement?.blur();cur=d>today()?today():d;$('day').scrollTop=0;if(wide()&&cur.slice(0,7)!==mon)mon=cur.slice(0,7);wide()?draw():paint()};
$('prev').onclick=()=>go(add(cur,-1));$('next').onclick=()=>go(add(cur,1));$('title').onclick=()=>go(today());$('mPrev').onclick=()=>mm(-1);$('mNext').onclick=()=>mm(1);
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{view=b.dataset.v;$('right').scrollTop=0;draw()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wake();else if(Object.keys(st.dirty).length)sync()});
addEventListener('online',()=>sync({pull:true}));addEventListener('resize',()=>{if(document.activeElement?.tagName!=='INPUT')draw()});
addEventListener('storage',e=>{if(e.key===KEY){st=load();draw()}});
build();wake();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
