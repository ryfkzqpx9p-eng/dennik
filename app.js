'use strict';
const VER='D-03',KEY='dennik1',TOK='dennik1-kluc';
const API='https://api.airtable.com/v0/appR5DyFuM5yr6TCI/tblmJBPcPnrfOqwvD';
const F={date:'fldAU8nXzxcXphmKp',kg:'fld5ZImPJkBcTb4Gp',tuk:'fldFE6PTgbUkNpQX8',podk:'fldppXbApgYYGZRJr',visc:'fldefXxTjEHXenAXg',pas:'fldS1XoOlTkJQJbta',drinky:'fld8lDynTiBRKjQ1p',
 abc:'fldvdK0gfQRxdopce',cv:'fldQsgk7hQKPIRBcX',ch:'fld35u3SjEszDMCiV',kava:'fld0XHlaJrxxv1mcl',mask:'fldG0H487Kc1OvHes',esp:'fld755req3ncvPFOf',ua:'fldANg69M44GBvXrb',spanok:'fldr4InRsoAWiIePa'};
const F_ALK='fldgpI83QKFsVZFw9',F_SUM='fldrFY3PVCF4di8iV';
const NUM={kg:['Hmotnosť',40,200],tuk:['Tuk %',3,70],podk:['Podk. %',3,70],visc:['Viscer.',1,60],pas:['Pás cm',50,200]};
const H=[["abc","ABC strava","ABC","#a87a1f","ABC"],["mask","Bez maškrtenia","Mašk","#75548f","Bez maškrt."],["kava","Bez kávy","Káva","#9c4a34","Bez kávy"],["cv","Cvičenie","Cvič","#3b6a93","Cvičenie"],["ch","Chôdza","Chôd","#3f7f7a","Chôdza"],["spanok","Spánok 7 h+","Spán","#3e4a78","Spánok 7 h+"],["ua","UA","UA","#5d6b3c","UA"],["esp","ESP","ESP","#7d5236","ESP"]];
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

// ---- kresba ----
const slash='<path d="M4 20.5 20 3.5" stroke="var(--no)" stroke-width="2.6"/>';
const I={abc:'<path d="M3.6 13.2C3.2 8.3 7.2 4 12.4 4c4.6 0 8.2 2.4 8.2 6 0 2.700-2 3.900-3.800 5-2 1.200-2.900 4.800-7.300 4.800-3.600 0-5.600-3-5.900-6.600Z"/><path d="M6.300 13c0-3.300 2.600-6.200 6-6.200"/><circle cx="14.600" cy="10" r="1.900"/><path d="M8.300 15.800c1.200-.2 2-1 2.400-2.200"/>',
mask:'<circle cx="12" cy="12" r="4.300"/><path d="M8.300 9.800 3.600 7.400 4.400 12l-.8 4.600 4.700-2.400M15.700 9.800l4.700-2.400-.8 4.600.8 4.600-4.700-2.400M10.200 14.800c.2-2 1.500-4.200 3.700-5.300"/>'+slash,
kava:'<path d="M4.500 10h12v5.500a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4Z"/><path d="M16.500 11.500h1.300a2.500 2.500 0 0 1 0 5h-1.500M8 7.300c-.9-1.200.9-2 0-3.300M12.500 7.300c-.9-1.200.9-2 0-3.300"/>'+slash,
cv:'<path d="M8 12h8"/><rect x="5" y="6.500" width="3" height="11" rx="1"/><rect x="16" y="6.500" width="3" height="11" rx="1"/><path d="M2.800 9.500v5M21.200 9.500v5"/>',
ch:'<circle cx="13" cy="4" r="1.800"/><path d="M12.500 8 11 14l3.300 2.700L15.300 21M11 14l-1 3.200L6.800 21M12.500 8 8.700 9.800 7.700 13M12.800 8.300l2 3 3.200 1.200"/>',
spanok:'<path d="M19.500 14.700A8.300 8.300 0 1 1 10 4a6.700 6.700 0 0 0 9.500 10.700Z"/><path d="M14.500 4h4l-4 4.800h4"/>',
ua:'<g stroke="none"><path d="M3 5h18v7H3Z" fill="#3f74b8"/><path d="M3 12h18v7H3Z" fill="#e8bf3a"/></g><rect x="3" y="5" width="18" height="14" stroke="#5a3f1a"/>',
esp:'<g stroke="none"><path d="M3 5h18v14H3Z" fill="#a8322a"/><path d="M3 8.500h18v7H3Z" fill="#e3b03c"/></g><rect x="3" y="5" width="18" height="14" stroke="#5a3f1a"/>',
drink:'<path d="M7 3.500h10l-.6 5.300a4.400 4.400 0 0 1-8.800 0ZM12 13.200v6.800M8.500 20.500h7M7.500 8h9"/>'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${I[k]}</svg>`;
const BUD={kg:[70,100,86,84],tuk:[10,40,212,37],podk:[10,35,273,37],visc:[1,20,212,167],pas:[70,120,273,167]};
const ang=(k,v)=>{const[a,b]=BUD[k];return -135+270*(Math.max(a,Math.min(b,v))-a)/(b-a)};
const at=(k,v,r)=>{const[,,x,y]=BUD[k],a=(ang(k,v)-90)*Math.PI/180;return[(x+r*Math.cos(a)).toFixed(1),(y+r*Math.sin(a)).toFixed(1)]};
const bolt=(x,y,r=3.4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#kov)" stroke="#20140a" stroke-width=".7"/><path d="M${x-r*.6} ${y-r*.4}L${x+r*.6} ${y+r*.4}" stroke="#2a1a0a" stroke-width=".9"/>`;
function gear(cx,cy,r,n,fill,dir){let d='';const q=(a,R)=>(cx+R*Math.cos(a)).toFixed(1)+' '+(cy+R*Math.sin(a)).toFixed(1),st=2*Math.PI/n,h=r*.86;
 for(let i=0;i<n;i++){const a=i*st;d+=(i?'L':'M')+q(a-st*.3,h)+'L'+q(a-st*.17,r)+'L'+q(a+st*.17,r)+'L'+q(a+st*.3,h)}d+='Z';
 const k=r>20?5:4,o=r*.7,j=r*.32;for(let i=0;i<k;i++){const a=i*2*Math.PI/k+.18,b=(i+1)*2*Math.PI/k-.18;d+=`M${q(a,o)}A${o} ${o} 0 0 1 ${q(b,o)}L${q(b-.12,j)}A${j} ${j} 0 0 0 ${q(a+.12,j)}Z`}
 return `<g filter="url(#sh)"><g class="gear" data-d="${dir*30/r}" style="transform-origin:${cx}px ${cy}px"><path d="${d}" fill="url(#${fill})" fill-rule="evenodd" stroke="#1a1007" stroke-width=".8"/><circle cx="${cx}" cy="${cy}" r="${r*.2}" fill="url(#kov)" stroke="#1a1007" stroke-width=".7"/><circle cx="${cx}" cy="${cy}" r="${r*.07}" fill="#1a1007"/></g></g>`}
const needle=(k,s)=>{const[,,x,y]=BUD[k];return`<g class="nd" id="r-${k}" style="transform-origin:${x}px ${y}px">${s}</g>`};
const old=(k,r,w)=>{const[,,x,y]=BUD[k];return`<circle id="o-${k}" cx="${x}" cy="${y-r}" r="${w}" fill="#0f7a70" stroke="#f0e2bd"/>`};
const hit=(k,l,s)=>`<g data-n="${k}" class="hit" role="button" tabindex="0" aria-label="${l}">${s}</g>`;
// sipka oproti hodnote spred 30 dni: nadol zelena, nahor cervena
const arrow=(k,x,y,r)=>`<path id="s-${k}" d="M${x} ${y+r*1.3}L${x-r} ${y}h${r*.55}v${-r*1.3}h${r*.9}v${r*1.3}h${r*.55}Z" data-c="${x} ${y}"/>`;
function small(k){const[a,b,x,y]=BUD[k];let t='';for(let i=0;i<=10;i++){const v=a+(b-a)*i/10;t+=`<path d="M${at(k,v,21.5)}L${at(k,v,i%5?18.5:16)}" stroke="#3a2817" stroke-width="${i%5?1:1.8}"/>`}
 return hit(k,NUM[k][0],`<rect x="${x-30}" y="${y-32}" width="60" height="114" fill="transparent"/><g filter="url(#sh)"><circle cx="${x}" cy="${y}" r="29.5" fill="url(#kov)" stroke="#1a1007"/><rect x="${x-28.5}" y="${y+34}" width="57" height="26" rx="3" fill="#17100a" stroke="#c39a50" stroke-width="1.5"/></g><circle cx="${x}" cy="${y}" r="24" fill="#f0e2bd" stroke="#2a1a0a" stroke-width="2"/>${t}${old(k,20,2.9)}${needle(k,`<path d="M${x} ${y-19}l3 19h-6Z" fill="#a3260f"/>`)}<circle cx="${x}" cy="${y}" r="4" fill="url(#kov)" stroke="#2a1a0a" stroke-width=".8"/><path d="M${x-16} ${y-10}a19 19 0 0 1 26-6" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/><text id="v-${k}" class="num" x="${x-6}" y="${y+52.5}" font-size="16"></text>${arrow(k,x+20,y+47,4.5)}<text class="lab" x="${x}" y="${y+76}">${NUM[k][0]}</text>`)}
function key(x,t,step,l){return`<g data-k="${step}" class="hit kl" role="button" tabindex="0" aria-label="${l}"><circle cx="${x}" cy="188" r="20" fill="transparent"/><circle cx="${x}" cy="188" r="16" fill="url(#klv)" stroke="#b8904c" stroke-width="2.5" filter="url(#sh)"/><path d="M${x-5.5} 188h11${t==='+'?`M${x} 182.5v11`:''}" stroke="#f3e3b6" stroke-width="2.6" stroke-linecap="round"/></g>`}
function machine(){const[a,b,x,y]=BUD.kg;let s='',t='';for(let i=0;i<8;i++){const q=i*Math.PI/4+.39;s+=bolt(x+68*Math.cos(q),y+68*Math.sin(q))}
 for(let v=a;v<=b;v++){const m=v%5===0;t+=`<path d="M${at('kg',v,53)}L${at('kg',v,m?45:49)}" stroke="#3a2817" stroke-width="${m?2:.9}"/>`;if(m){const p=at('kg',v,36);t+=`<text x="${p[0]}" y="${+p[1]+4}" class="ink" font-size="11.5" font-weight="700">${v}</text>`}}
 return`<svg viewBox="0 0 304 268"><defs><linearGradient id="kov" x2="1" y2="1"><stop stop-color="#f6dda0"/><stop offset=".45" stop-color="#a97f3c"/><stop offset="1" stop-color="#4b3416"/></linearGradient><linearGradient id="med" x2="1" y2="1"><stop stop-color="#d99a63"/><stop offset=".5" stop-color="#8a4f28"/><stop offset="1" stop-color="#3d200e"/></linearGradient><linearGradient id="oc" x2="1" y2="1"><stop stop-color="#a59b88"/><stop offset=".5" stop-color="#5b5446"/><stop offset="1" stop-color="#26221b"/></linearGradient><radialGradient id="klv" cx=".4" cy=".28" r=".75"><stop stop-color="#4b4742"/><stop offset=".85" stop-color="#14110e"/></radialGradient><radialGradient id="sklo" cx=".42" cy=".3" r=".8"><stop stop-color="#fffaf0"/><stop offset=".55" stop-color="#ece0c0"/><stop offset="1" stop-color="#b7a67c"/></radialGradient><filter id="sh" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.8" flood-opacity=".75"/></filter></defs>
 <path d="M178 0v268" stroke="#150c05" stroke-width="10"/><path d="M178 0v268" stroke="#a7683a" stroke-width="6.5"/><path d="M176.500 0v268" stroke="#eab98a" stroke-width="1.2" opacity=".7"/><path d="M172 132h12M172 6h12M172 262h12" stroke="#c79f57" stroke-width="7"/>
 ${gear(86,238,27,18,'kov',1)}${gear(131,241,19,13,'med',-1)}${gear(41,241,19,13,'oc',-1)}${gear(242,134,22,15,'oc',1)}${Object.keys(BUD).slice(1).map(small).join('')}
 ${hit('kg','Hmotnosť',`<g filter="url(#sh)"><rect x="0" y="66" width="16" height="36" rx="2" fill="url(#kov)" stroke="#1a1007"/><circle cx="${x}" cy="${y}" r="78" fill="url(#kov)" stroke="#1a1007"/></g><circle cx="${x}" cy="${y}" r="76" fill="none" stroke="#f9e7b5" stroke-opacity=".5"/><circle cx="${x}" cy="${y}" r="59.5" fill="#1a120a" stroke="#3a2812" stroke-width="2"/>${s}${bolt(5,73,2.4)}${bolt(5,95,2.4)}<circle cx="${x}" cy="${y}" r="56" fill="url(#sklo)"/>${t}<text x="${x}" y="${y+33}" class="ink" font-size="12">kg</text><text x="${x}" y="${y+47}" class="ink" font-size="10.5" id="avg"></text>${old('kg',51,4)}${needle('kg',`<path d="M${x} ${y-49}l4 49-1.500 15h-5l-1.500-15Z" fill="#a3260f" stroke="#5c1306" stroke-width=".6"/>`)}<circle cx="${x}" cy="${y}" r="8" fill="url(#kov)" stroke="#2a1a0a"/><circle cx="${x}" cy="${y}" r="2.5" fill="#2a1a0a"/><path d="M44 62a48 48 0 0 1 42-27c14 0 25 4 33 11-24-6-52-2-75 16Z" fill="#fff" opacity=".35"/><rect x="42" y="170" width="88" height="36" rx="4" fill="#17100a" stroke="#c39a50" stroke-width="2" filter="url(#sh)"/><text id="v-kg" class="num" x="79" y="195.5" font-size="22"></text>${arrow('kg',120,188,5.5)}`)}
 ${key(21,'-',-.05,'Menej')}${key(151,'+',.05,'Viac')}</svg>`}

// ---- den ----
function stateText(){const n=Object.keys(st.dirty).length,dn=n===1?'1 deň':n<5?n+' dni':n+' dní';
 if(!token())return msg||'Airtable nie je pripojený, údaje sú len tu';if(busy)return'Ukladám do Airtable…';
 if(msg)return msg+(n?' · čaká '+dn:'');if(n)return'Čaká na odoslanie: '+dn;return st.last?'Uložené v Airtable':''}
function last(k,d){let b='';for(const x in st.days)if(x<d&&x>b&&st.days[x][k]!=null)b=x;return b?st.days[b][k]:null}
function ago(k,d){const m=add(d,-30);for(let i=0;i<=5;i++)for(const j of i?[-i,i]:[0]){const v=day(add(m,j))[k];if(v!=null)return v}return null}
function avg7(d){const a=[];for(let i=0;i<7;i++){const v=day(add(d,-i)).kg;if(v!=null)a.push(v)}return a.length?a.reduce((x,y)=>x+y,0)/a.length:null}
const tap=(e,fn)=>{e.onclick=fn;if(e.tagName==='g')e.onkeydown=x=>{if(x.key==='Enter'||x.key===' '){x.preventDefault();fn()}}};
function build(){
 $('day').innerHTML=`<div class="m br">${machine()}</div><div class="d br"><span>${ic('drink')}Drinky</span><i>${[0,1,2,3].map(n=>`<button class="key" data-a="${n}">${n===3?'3+':n}</button>`).join('')}</i></div><div class="g">${H.map(h=>`<button class="t br" data-h="${h[0]}">${ic(h[0])}${h[4]}</button>`).join('')}</div>`;
 const q=(s,fn)=>$('day').querySelectorAll(s).forEach(e=>tap(e,()=>fn(e)));
 q('[data-k]',e=>{const v=day(cur).kg??last('kg',cur);if(v==null)return ask('kg');put(cur,'kg',Math.round((v+ +e.dataset.k)*20)/20)});
 q('[data-n]',e=>ask(e.dataset.n));
 q('[data-a]',e=>put(cur,'drinky',day(cur).drinky=== +e.dataset.a?null:+e.dataset.a));
 q('[data-h]',e=>put(cur,e.dataset.h,!day(cur)[e.dataset.h]))}
let asked=null;
function ask(k){asked=[k,cur];const v=day(cur)[k];$('askL').textContent=NUM[k][0]+(k==='kg'?' (kg)':'')+' · '+dt(cur).getDate()+'. '+(dt(cur).getMonth()+1)+'.';$('askI').value=v==null?'':k==='kg'?fkg(v):f(v).replace(/,0$/,'');$('askE').textContent='';$('askDel').style.visibility=v==null?'hidden':'';$('ask').hidden=false;$('askI').focus();$('askI').select()}
function askEnd(){$('askI').blur();$('ask').hidden=true;asked=null}
$('askF').onsubmit=e=>{e.preventDefault();if(!asked)return;const[k,d]=asked,s=$('askI').value.trim().replace(',','.'),v=/^\d+(\.\d+)?$/.test(s)?+(+s).toFixed(k==='kg'?2:1):NaN;
 if(!(v>=NUM[k][1]&&v<=NUM[k][2])){$('askE').textContent=`Napíš číslo od ${NUM[k][1]} do ${NUM[k][2]}`;return}askEnd();put(d,k,v)};
$('askDel').onclick=()=>{const[k,d]=asked;askEnd();put(d,k,null)};$('askX').onclick=askEnd;$('ask').onclick=e=>{if(e.target===$('ask'))askEnd()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&asked)askEnd()});
function paint(){const d=day(cur),x=dt(cur),av=avg7(cur),yr=cur.slice(0,4)!==today().slice(0,4);
 $('title').innerHTML=`<span class="dn">${yr?DN[x.getDay()]+' '+cur.slice(0,4):DL[x.getDay()]}</span>${[...pad(x.getDate())].map(c=>`<span class="key sm">${c}</span>`).join('')}<span class="sl">/</span>${[...pad(x.getMonth()+1)].map(c=>`<span class="key sm">${c}</span>`).join('')}`;
 $('title').setAttribute('aria-label',DL[x.getDay()]+' '+x.getDate()+'. '+(x.getMonth()+1)+'. '+cur.slice(0,4)+', prejsť na dnešok');
 $('next').style.visibility=cur>=today()?'hidden':'';
 for(const k in BUD){const v=d[k]??last(k,cur),o=ago(k,cur),t=$('v-'+k),[a,,cx,cy]=BUD[k];t.textContent=v==null?'–':k==='kg'?fkg(v):f(v,k==='tuk'||k==='podk'?1:v%1?1:0);t.classList.toggle('dim',d[k]==null);
  $('r-'+k).style.transform=`rotate(${ang(k,v??a)}deg)`;$('r-'+k).classList.toggle('dim',d[k]==null);const w=$('s-'+k),df=v==null||o==null?0:Math.round((v-o)*100)/100;w.style.display=df?'':'none';w.setAttribute('fill',df<0?'#7ddc6a':'#ff5a45');w.setAttribute('transform',df>0?`rotate(180 ${w.dataset.c})`:'');w.classList.toggle('dim',d[k]==null);t.parentNode.setAttribute('aria-label',NUM[k][0]+' '+t.textContent+(df?df<0?', klesá':', stúpa':''));const c=$('o-'+k);c.style.display=o==null?'none':'';if(o!=null)c.setAttribute('transform',`rotate(${ang(k,o)} ${cx} ${cy})`)}
 $('avg').textContent=av==null?'':'7 dní '+f(av);const g=(d.kg??last('kg',cur)??80)-80;$('day').querySelectorAll('.gear').forEach(e=>e.style.transform=`rotate(${g*e.dataset.d*140}deg)`);
 $('day').querySelectorAll('[data-a]').forEach(b=>{const on=d.drinky=== +b.dataset.a;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 $('day').querySelectorAll('[data-h]').forEach(b=>{const on=!!d[b.dataset.h];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 $('lamp').className=!token()?'':msg&&!busy?'bad':busy||Object.keys(st.dirty).length?'wait':'good';$('lamp').title=stateText();
 if(wide()&&rv!=='viac')right();else if(rv==='viac'&&$('ms')){$('ms').textContent=stateText()}}

// ---- tabulka, graf, viac ----
function table(){const t=today(),n=new Date(+mon.slice(0,4),+mon.slice(5),0).getDate(),R=[];
 for(let i=n;i>0;i--){const d=mon+'-'+pad(i);if(d>t)continue;const o=day(d),w=dt(d).getDay();
  R.push(`<tr data-d="${d}" class="${w%6===0?'we':''}${wide()&&d===cur?' sel':''}"><td>${DN[w]} <b>${i}.</b></td><td><b>${f(o.kg)}</b></td><td class="x">${f(o.tuk)}</td><td class="x">${f(o.podk)}</td><td class="x">${f(o.visc).replace(/,0$/,'')}</td><td class="x">${f(o.pas).replace(/,0$/,'')}</td><td>${o.drinky==null?'':o.drinky===0?'<i style="background:#3f7a3a">0</i>':o.drinky>=3?'3+':o.drinky}</td>${H.map((h,j)=>`<td class="${j>4?'x':''}">${o[h[0]]?`<i style="background:${h[3]}">${ic(h[0])}</i>`:''}</td>`).join('')}</tr>`)}
 $('right').innerHTML=`<div class="paper br flat"><table><thead><tr><th>Deň</th><th>kg</th><th class="x">Tuk %</th><th class="x">Podk. %</th><th class="x">Viscer.</th><th class="x">Pás</th><th>Alk</th>${H.map((h,j)=>`<th class="${j>4?'x':''}">${h[2]}</th>`).join('')}</tr></thead><tbody>${R.join('')}</tbody></table></div>`;
 $('right').querySelectorAll('tr[data-d]').forEach(r=>r.onclick=()=>{cur=r.dataset.d;if(!wide())view='den';draw()})}
const G=[['kg','Hmotnosť','kg','#8f2410',2],['tuk','Telesný tuk','%','#8a5200',1],['visc','Viscerálny tuk','','#2f6a2b',1],['pas','Pás','cm','#2c5680',1]];
let gOn={kg:1,tuk:1,visc:1,pas:1};try{const s=JSON.parse(localStorage.getItem('dennik1-graf'));if(s&&G.some(x=>s[x[0]]))gOn=s}catch{}
function graph(){const t=today(),mo=add(t,-((dt(t).getDay()+6)%7)),R=$('right');
 const W=[];for(let i=span-1;i>=0;i--){const s=add(mo,-7*i),o={s};for(const[k]of G){const a=[];for(let j=0;j<7;j++){const v=day(add(s,j))[k];if(v!=null)a.push(v)}o[k]=a.length?a.reduce((x,y)=>x+y,0)/a.length:null}W.push(o)}
 const on=G.filter(g=>gOn[g[0]]),w=Math.min(1000,R.clientWidth-(wide()?32:16))-26;
 const free=R.clientHeight-(wide()?122:112)-on.length*(wide()?30:24)-34,h=Math.max(56,Math.min(wide()?300:230,free/on.length));
 const X=i=>36+(i+.5)*(w-42)/span;
 const one=([k,n,un,c])=>{const P=W.map((q,i)=>[i,q[k]]).filter(p=>p[1]!=null),head=x=>`<div class="gh"><b>${n}</b><span>${x}</span></div>`;
  if(!P.length)return head('')+`<p class="sub">V tomto období nie je žiadny údaj.</p>`;
  const v=P.map(p=>p[1]);let lo=Math.floor(Math.min(...v)),hi=Math.ceil(Math.max(...v));if(hi===lo){lo--;hi++}else if(hi-lo<2)hi=lo+2;
  const st0=Math.max(1,Math.ceil((hi-lo)/(h>150?5:h>90?3:2)));hi=lo+Math.ceil((hi-lo)/st0)*st0;
  const Y=q=>8+(hi-q)/(hi-lo)*(h-16);let a='',b='';P.forEach(([i,q],j)=>{const p=X(i).toFixed(1)+' '+Y(q).toFixed(1);if(j){const m=X(P[j-1][0]).toFixed(1)+' '+Y(P[j-1][1]).toFixed(1);i-P[j-1][0]===1?a+=`M${m}L${p}`:b+=`M${m}L${p}`}});
  let gr='';for(let q=lo;q<=hi;q+=st0)gr+=`<line x1="34" x2="${w}" y1="${Y(q)}" y2="${Y(q)}" stroke="#8c6c3a" stroke-opacity=".4"/><text x="28" y="${Y(q)+4}" text-anchor="end">${q}</text>`;
  const l=v[v.length-1],d=Math.round((l-v[0])*10)/10;
  return head(`${f(l)}${un?' '+un:''}${d?` <em class="${d<0?'dn-':'up-'}">${d<0?'▼':'▲'} ${f(Math.abs(d))}</em>`:''}`)+`<svg class="gr" viewBox="0 0 ${w} ${h}" role="img" aria-label="${n}, týždenný priemer">${gr}<path d="${b}" stroke="${c}" stroke-width="1.6" stroke-dasharray="2 4" fill="none"/><path d="${a}" stroke="${c}" stroke-width="2.4" stroke-linecap="round" fill="none"/>${P.map(([i,q])=>`<circle cx="${X(i)}" cy="${Y(q)}" r="${span>26&&!wide()?1.8:3}" fill="${c}"><title>Týždeň od ${dt(W[i].s).getDate()}.${dt(W[i].s).getMonth()+1}.: ${f(q)} ${un}</title></circle>`).join('')}</svg>`};
 let lab='',lx=-99;W.forEach((q,i)=>{const d=dt(q.s),x=X(i);if(x-lx>=44){lab+=`<text x="${Math.min(x,w-19)}" y="12" text-anchor="middle">${d.getDate()}.${d.getMonth()+1}.</text>`;lx=x}});
 R.innerHTML=`<div class="seg">${[[13,'3 mes.'],[26,'6 mes.'],[52,'Rok']].map(([n,l])=>`<button data-s="${n}" class="plate${n===span?' on':''}">${l}</button>`).join('')}</div>
 <div class="sw">${G.map(([k,n,,c])=>`<button class="swb${gOn[k]?' on':''}" data-g="${k}" aria-pressed="${!!gOn[k]}"><i style="--c:${c}"></i>${{kg:'Hmotn.',tuk:'Tuk',visc:'Viscer.',pas:'Pás'}[k]}</button>`).join('')}</div>
 <div class="paper br gp">${on.map(one).join('')}<svg class="gr" viewBox="0 0 ${w} 16">${lab}</svg></div>`;
 R.querySelectorAll('[data-s]').forEach(e=>e.onclick=()=>{span=+e.dataset.s;graph()});
 R.querySelectorAll('[data-g]').forEach(e=>e.onclick=()=>{const k=e.dataset.g;if(gOn[k]&&on.length===1)return;gOn[k]=gOn[k]?0:1;try{localStorage.setItem('dennik1-graf',JSON.stringify(gOn))}catch{}graph()})}
function more(){const on=!!token();
 $('right').innerHTML=`<div class="paper br"><h2>Airtable</h2><p id="ms"></p>${on?'<button class="plate big" id="full">Načítať všetko znova</button><button class="plate big" id="out">Odpojiť zariadenie</button>':'<p>Vlož prístupový kľúč. Uloží sa len v tomto zariadení.</p><input class="inp" id="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Prístupový kľúč"><button class="plate big" id="paste">Vložiť zo schránky</button><button class="plate big" id="conn">Pripojiť</button>'}</div>
 <div class="paper br"><h2>Záloha</h2><p>Zapísaných dní: ${Object.keys(st.days).length}</p><button class="plate big" id="save">Uložiť zálohu</button><button class="plate big" id="imp" ${on&&st.full?'':'disabled'}>Načítať zo súboru</button><p class="sub">${on&&st.full?'Doplní len prázdne miesta, nič neprepíše.':'Súbor sa dá načítať až po pripojení.'}</p><input type="file" id="file" accept=".json,application/json" hidden></div><div class="paper br"><p><span class="leg"></span> Bodka na budíku = hodnota spred 30 dní. Šípka ukazuje zmenu oproti nej.</p><p class="sub">Denník, verzia ${VER}</p></div>`;
 $('ms').textContent=stateText();$('ms').className=msg&&!busy?'err':'';
 if($('paste'))$('paste').onclick=async()=>{let t='';try{t=(await navigator.clipboard.readText()).trim()}catch{return toast('Schránka sa nedá prečítať, podrž prst v poli')}if(!t)return toast('Schránka je prázdna, skopíruj kľúč znova');if(!/^pat\w+\.\w+$/.test(t))return toast('V schránke nie je kľúč z Airtable');$('key').value=t;toast('Kľúč je vložený, ťukni Pripojiť')};
 if(on){$('full').onclick=()=>sync({full:true}).then(()=>toast(msg||'Hotovo'));
  $('out').onclick=()=>{const n=Object.keys(st.dirty).length;if(confirm((n?'Pozor, '+n+' zmenených dní ešte nie je v Airtable. ':'')+'Odpojiť? Kľúč aj údaje sa z tohto zariadenia vymažú, v Airtable zostanú.')){localStorage.removeItem(TOK);localStorage.removeItem(KEY);st=load();msg='';draw()}}}
 else $('conn').onclick=async()=>{const k=$('key').value.trim();if(!k)return;$('conn').disabled=true;$('ms').textContent='Overujem…';
  try{busy=true;await pull(true,k);localStorage.setItem(TOK,k);msg='';toast('Pripojené')}catch(e){msg=e.message}busy=false;draw();if(!msg)sync()};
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
 $('rTitle').textContent=m?MES[+mon.slice(5)-1]+' '+mon.slice(0,4):rv==='graf'?'Graf':'Viac';m?table():rv==='graf'?graph():more();$('right').scrollTop=s}
function draw(){if(view!=='den')rv=view;$('app').dataset.view=view;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',(wide()?rv:view)===b.dataset.v));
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
