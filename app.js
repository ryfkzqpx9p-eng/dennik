'use strict';
const VER='D-16',KEY='dennik1',TOK='dennik1-kluc';
const API='https://api.airtable.com/v0/appR5DyFuM5yr6TCI/tblmJBPcPnrfOqwvD';
const F={date:'fldAU8nXzxcXphmKp',kg:'fld5ZImPJkBcTb4Gp',tuk:'fldFE6PTgbUkNpQX8',podk:'fldppXbApgYYGZRJr',visc:'fldefXxTjEHXenAXg',pas:'fldS1XoOlTkJQJbta',drinky:'fld8lDynTiBRKjQ1p',
 abc:'fldvdK0gfQRxdopce',cv:'fldQsgk7hQKPIRBcX',ch:'fld35u3SjEszDMCiV',kava:'fld0XHlaJrxxv1mcl',mask:'fldG0H487Kc1OvHes',esp:'fld755req3ncvPFOf',ua:'fldANg69M44GBvXrb',spanok:'fldr4InRsoAWiIePa',kroky:'fldQLiQGJavG3uO68',spanh:'fldtAv42X8F85K65O',liek:'fldBr0uq0zM2zPxk7',hr:'fldNQpa7GxiqgVRkD',dr:'fldUPujfJFNQZ1r6G',hv:'fldN5rX3vS5PgLcti',dv:'fldcFiXziqZXbv5W4'};
const F_ALK='fldgpI83QKFsVZFw9',F_SUM='fldrFY3PVCF4di8iV';
const NUM={kg:['Hmotnosť',40,200],tuk:['Tuk %',3,70],podk:['Podk. %',3,70],visc:['Viscerálny',1,60],pas:['Pás cm',50,200],kroky:['Kroky',0,100000],spanh:['Spánok h',0,24],hr:['Horný',60,260],dr:['Dolný',30,160],hv:['Horný',60,260],dv:['Dolný',30,160]};
const ne=(t,l)=>`<del aria-label="${l||{Sacharidy:"Bez sacharidov",Drinky:"Bez drinkov",Káva:"Bez kávy"}[t]}">${t}</del>`;
const H=[["abc","ABC strava","ABC","#ffc04d","ABC"],["mask",ne("Sacharidy"),ne("Sach","Bez sacharidov"),"#ff9b45",ne("Sacharidy")],["kava",ne("Káva"),ne("Káva"),"#ff8266",ne("Káva")],["cv","Cvičenie","Cvič","#7fe391","Cvičenie"],["ch","Chôdza","Chôd","#4fd3a6","Chôdza"],["spanok","Spánok 7 h+","Spán","#74bbff","Spánok 7 h+"],["ua","UA","UA","#ffd83d","UA"],["esp","ESP","ESP","#ff7a6b","ESP"],["liek","Na spanie","Liek","#a9b6e8","Na spanie"]];
const DN=['Ne','Po','Ut','St','Št','Pi','So'],DL=['Nedeľa','Pondelok','Utorok','Streda','Štvrtok','Piatok','Sobota'];
const MES=['Január','Február','Marec','Apríl','Máj','Jún','Júl','August','September','Október','November','December'];
const $=i=>document.getElementById(i),pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),dt=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const add=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)},today=()=>iso(new Date());
const f=(x,n=1)=>x==null?'':(Math.round(x*10**n+1e-6)/10**n).toFixed(n).replace('.',','),fkg=x=>x==null?'':f(x,2).replace(/0$/,'');
const tis=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'\u00a0'),AUTO={ch:['kroky',v=>tis(v),'Chôdza'],spanok:['spanh',v=>f(v)+'\u00a0h','Spánok']};
const wide=()=>matchMedia('(min-width:900px)').matches;

let st=load(),cur=today(),wasToday=cur,view='den',rv='tab',mon=cur.slice(0,7),span=13,busy=false,again=false,msg='',timer=0;
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.days&&s.dirty)return s}catch{}return{days:{},dirty:{},last:0,full:0}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(st));return true}catch{toast('Pamäť je plná, zápis sa neuložil');return false}}
const token=()=>localStorage.getItem(TOK)||'';
const day=d=>st.days[d]||{};
function toast(t,ms=2600){const e=$('toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',ms)}

// ---- zapis ----
function put(d,k,v){const o=st.days[d]||(st.days[d]={});if(v==null||v===false)delete o[k];else o[k]=v;(st.dirty[d]||(st.dirty[d]={}))[k]=1;persist();paint();if((k==='liek'||k==='drinky')&&v&&mix(o))toast('Pozor: lieky na spanie a alkohol sa môžu navzájom zosilniť. Over si to u lekárnika.',8000);later()}
const mix=o=>!!o.liek&&o.drinky>0;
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
 for(const d in got){const n=got[d],o=day(d);for(const k in st.dirty[d]||{}){if(o[k]==null)delete n[k];else n[k]=o[k]}if(!full&&d>=add(today(),-1))for(const h in AUTO){const a=AUTO[h][0];if(n[a]!=null&&n[a]!==o[a]){if(n[h]&&!o[h])((st.auto||(st.auto={}))[d]||(st.auto[d]={}))[h]=1;if(h==='ch'&&n.ch&&!o.ch){(st.dirty[d]||(st.dirty[d]={})).ch=1;later()}if(h==='ch'&&d<today())toast('Včera '+tis(n[a])+' krokov'+(n[h]&&!o[h]?', Chôdza zapnutá':''),5000)}}
  if(Object.keys(n).length)st.days[d]=n;else delete st.days[d]}
 st.last=start;if(full)st.full=start;persist()}
async function sync(o={}){
 if(!token())return;if(busy){again=true;return}busy=true;clearTimeout(timer);paint();
 try{await push();if(o.full||!st.full)await pull(true);else if(o.pull)await pull(false);msg=''}catch(e){msg=e.message}
 busy=false;draw();if(again){again=false;later()}}
function wake(){const t=today();if(t!==wasToday){if(cur===wasToday)cur=t;if(mon===wasToday.slice(0,7))mon=t.slice(0,7);wasToday=t}
 draw();const p=Date.now()-st.last>15000;if(p||Object.keys(st.dirty).length)sync({pull:p})}

// ---- kresba ----
const slash='<path d="M4 20.5 20 3.5" stroke="var(--no)" stroke-width="2.6"/>';
const I={abc:'<path d="M3.6 13.2C3.2 8.3 7.2 4 12.4 4c4.6 0 8.2 2.4 8.2 6 0 2.700-2 3.900-3.800 5-2 1.200-2.900 4.800-7.300 4.800-3.600 0-5.600-3-5.900-6.600Z"/><path d="M6.300 13c0-3.300 2.600-6.200 6-6.200"/><circle cx="14.600" cy="10" r="1.900"/><path d="M8.300 15.800c1.200-.2 2-1 2.400-2.200"/>',
mask:'<circle cx="12" cy="12" r="4.300"/><path d="M8.300 9.800 3.600 7.400 4.400 12l-.8 4.600 4.700-2.400M15.700 9.800l4.700-2.400-.8 4.600.8 4.600-4.700-2.400M10.200 14.800c.2-2 1.500-4.200 3.700-5.300"/>'+slash,
kava:'<path d="M4.500 10h12v5.500a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4Z"/><path d="M16.500 11.500h1.300a2.500 2.500 0 0 1 0 5h-1.500M8 7.300c-.9-1.200.9-2 0-3.300M12.500 7.300c-.9-1.200.9-2 0-3.300"/>'+slash,
cv:'<path d="M8 12h8"/><rect x="5" y="6.500" width="3" height="11" rx="1"/><rect x="16" y="6.500" width="3" height="11" rx="1"/><path d="M2.800 9.500v5M21.200 9.500v5"/>',
ch:'<circle cx="13" cy="4" r="1.800"/><path d="M12.500 8 11 14l3.300 2.700L15.300 21M11 14l-1 3.200L6.800 21M12.500 8 8.700 9.800 7.700 13M12.800 8.300l2 3 3.200 1.200"/>',
spanok:'<path d="M19.500 14.700A8.300 8.300 0 1 1 10 4a6.700 6.700 0 0 0 9.500 10.700Z"/><path d="M14.500 4h4l-4 4.800h4"/>',
ua:'<g stroke="none"><path d="M3 5h18v7H3Z" fill="#2f7fe0"/><path d="M3 12h18v7H3Z" fill="#ffd83d"/></g><rect x="3" y="5" width="18" height="14" stroke="none"/>',
esp:'<g stroke="none"><path d="M3 5h18v14H3Z" fill="#d3352f"/><path d="M3 8.500h18v7H3Z" fill="#ffc83d"/></g><rect x="3" y="5" width="18" height="14" stroke="none"/>',
liek:'<g transform="rotate(-45 12 12)"><rect x="3" y="8" width="18" height="8" rx="4"/><path d="M12 8v8"/></g>',
nodrink:'<path d="M7 3.500h10l-.6 5.300a4.400 4.400 0 0 1-8.800 0ZM12 13.200v6.800M8.500 20.500h7M7.500 8h9"/>'+slash,
drink:'<path d="M7 3.500h10l-.6 5.300a4.400 4.400 0 0 1-8.800 0ZM12 13.200v6.800M8.500 20.500h7M7.500 8h9"/>'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${I[k]}</svg>`;
const VL='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 5c4-2.500 7 2.500 14 0v9c-7 2.500-10-2.500-14 0M5 9.500c4-2.500 7 2.500 14 0"/></svg>';
const EQ='<span class="ar eq"></span>'; // modry bod = bez zmeny
const LO=['tuk','visc','pas'];
const card=()=>`<div class="p hero"><canvas id="ark" aria-hidden="true"></canvas><div class="w"><button class="pm" data-k="-.05" aria-label="Menej">−</button><button class="kgb" data-n="kg"><span class="n" id="v-kg"></span></button><button class="pm" data-k=".05" aria-label="Viac">+</button></div><div class="pil"><span id="dl"></span></div><svg class="sp" id="sp" viewBox="0 0 280 30" preserveAspectRatio="none" aria-hidden="true"></svg><div class="cap"><span>30 dní</span><span id="avg"></span></div></div><div class="p snap"><div class="four">${LO.map(k=>`<button class="st" data-n="${k}"><small>${NUM[k][0]}</small><b id="v-${k}"></b></button>`).join('')}<button class="st" id="bTl"><small>Tlak</small><b id="v-tl"></b></button></div></div>`;
function spark(){const P=[];for(let i=29;i>=0;i--)P.push(day(add(cur,-i)).kg??null);const v=P.filter(x=>x!=null),lo=Math.min(...v),h=Math.max(...v)-lo||1;
 return P.map((y,i)=>{const x=(3+i*274/29).toFixed(1),n=i===29;return y==null?'<path d="M'+x+' 29v-1.5" stroke="#fff" stroke-opacity=".25" stroke-width="1.5" vector-effect="non-scaling-stroke"/>':'<path d="M'+x+' 30V'+(23-(y-lo)/h*21).toFixed(1)+'" stroke="'+(n?'#86efa0':'#fff')+'" stroke-opacity="'+(n?1:.5)+'" stroke-width="'+(n?3:1.5)+'" vector-effect="non-scaling-stroke"/>'}).join('')}
// obluk z bodiek: rozsvietena cast = splnene navyky dna
const SPL=['abc','mask','kava','cv','ch','spanok','ua','esp'],spl=d=>SPL.filter(k=>d[k]).length+(d.drinky===0?1:0);let arkS='';
function ark(n){const c=$('ark'),w=c.clientWidth,h=c.clientHeight,q=Math.min(3,devicePixelRatio||1),k=[w,h,q,n].join();if(!w||k===arkS)return;arkS=k;c.width=w*q;c.height=h*q;const g=c.getContext('2d');g.scale(q,q);
 const cx=w/2,cy=h*.56,rx=w*.42,ry=h*.47,A=Math.PI*.9,Z=Math.PI*2.1,M=A+(Z-A)*n/9;let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 if(n){g.lineCap='round';for(let i=9;i;i--){g.strokeStyle='rgba(46,190,104,'+(.022+(9-i)*.006)+')';g.lineWidth=i*8;g.beginPath();g.ellipse(cx,cy,rx,ry,0,A,M);g.stroke()}}
 for(let i=0;i<2600;i++){const a=A+R()*(Z-A),on=a<=M,v=Math.sin(a*7)*.05+Math.sin(a*17+1)*.025,d=(R()+R()+R()-1.5)*.24,m=1+v+d*(.5+Math.abs(Math.sin(a*3.1))),s=R()<.06?1.5:.5+R()*.5;
  g.fillStyle=on?'rgba('+(R()<.2?'205,255,220,':'84,232,140,')+(.9-Math.abs(d)*3).toFixed(2)+')':'rgba(190,200,195,'+(.26-Math.abs(d)).toFixed(2)+')';const X=cx+Math.cos(a)*rx*m,Y=cy+Math.sin(a)*ry*m;if(Math.abs(X-cx)<66&&Y>11)continue;g.beginPath();g.arc(X,Y,s,0,7);g.fill()}}

// ---- den ----
function stateText(){const n=Object.keys(st.dirty).length,dn=n===1?'1 deň':n<5?n+' dni':n+' dní';
 if(!token())return msg||'Airtable nie je pripojený, údaje sú len tu';if(busy)return'Ukladám do Airtable…';
 if(msg)return msg+(n?' · čaká '+dn:'');if(n)return'Čaká na odoslanie: '+dn;return st.last?'Uložené v Airtable':''}
function last(k,d){let b='';for(const x in st.days)if(x<d&&x>b&&st.days[x][k]!=null)b=x;return b?st.days[b][k]:null}
function ago(k,d){const m=add(d,-30);for(let i=0;i<=5;i++)for(const j of i?[-i,i]:[0]){const v=day(add(m,j))[k];if(v!=null)return v}return null}
function avg7(d){const a=[];for(let i=0;i<7;i++){const v=day(add(d,-i)).kg;if(v!=null)a.push(v)}return a.length?a.reduce((x,y)=>x+y,0)/a.length:null}
const tap=(e,fn)=>{e.onclick=fn;if(e.tagName==='g')e.onkeydown=x=>{if(x.key==='Enter'||x.key===' '){x.preventDefault();fn()}}};
function build(){
 $('day').innerHTML=`${card()}<div class="p d" id="dr"><span>${ic('drink')}Drinky</span><i>${[0,1,2,3].map(n=>`<button class="dk${n?' z':''}" data-a="${n}">${n===3?'3+':n}</button>`).join('')}</i></div><div class="g">${H.map(h=>`<button class="t" style="--c:${h[3]}" data-h="${h[0]}"><i class="ok"></i>${h[0]==='ua'||h[0]==='esp'?VL:ic(h[0])}<span>${h[4]}</span></button>`).join('')}</div>`;
 const q=(s,fn)=>$('day').querySelectorAll(s).forEach(e=>tap(e,()=>fn(e)));
 q('[data-k]',e=>{const v=day(cur).kg??last('kg',cur);if(v==null)return ask('kg');put(cur,'kg',Math.round((v+ +e.dataset.k)*20)/20)});
 q('[data-n]',e=>ask(e.dataset.n));$('bTl').onclick=askT;
 q('[data-a]',e=>put(cur,'drinky',day(cur).drinky=== +e.dataset.a?null:+e.dataset.a));
 q('[data-h]',e=>put(cur,e.dataset.h,!day(cur)[e.dataset.h]))}
let asked=null;
// ---- tlak ----
const TL=['hr','dr','hv','dv'],pm=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,bp=p=>p&&p[0]!=null?Math.round(p[0])+'/'+Math.round(p[1]):'';
const par=(o,i)=>o[TL[i]]!=null&&o[TL[i+1]]!=null?[o[TL[i]],o[TL[i+1]]]:null,pary=(o,w)=>(w===1?[par(o,0)]:w===2?[par(o,2)]:[par(o,0),par(o,2)]).filter(Boolean);
const pr2=P=>P.length?[pm(P.map(p=>p[0])),pm(P.map(p=>p[1]))]:null,tDen=d=>pr2(pary(day(d)));
// seria = dni s meranim, medzi ktorymi chyba najviac 1 den; priemer az od 3 dni
function serie(){const S=[];for(const d of Object.keys(st.days).sort()){if(!tDen(d))continue;const l=S[S.length-1];if(l&&d<=add(l[l.length-1],2))l.push(d);else S.push([d])}return S}
const sPr=(s,w)=>s.length<3?null:pr2(s.flatMap(d=>pary(day(d),w)));
function tInfo(d){const s=serie().find(s=>s.includes(d));if(!s)return'Pri dvoch meraniach zapíš ich priemer.';const p=sPr(s);return(s.indexOf(d)+1)+'. deň série · '+(p?'priemer '+bp(p):'priemer bude od 3. dňa')}
let tD=null;
function askT(){tD=cur;const o=day(cur),x=dt(cur);$('tlL').textContent='Tlak · '+x.getDate()+'. '+(x.getMonth()+1)+'.';TL.forEach(k=>$('t-'+k).value=o[k]==null?'':Math.round(o[k]));$('tlE').textContent='';$('tlI').textContent=tInfo(cur);$('tlDel').style.visibility=tDen(cur)?'':'hidden';$('tl').hidden=false;const i=TL.find(k=>o[k]==null);if(i)$('t-'+i).focus()}
function tlEnd(){document.activeElement?.blur();$('tl').hidden=true;tD=null}
$('tlF').onsubmit=e=>{e.preventDefault();if(!tD)return;const v=TL.map(k=>$('t-'+k).value.trim()),er=t=>{$('tlE').textContent=t};
 for(const i of[0,2]){if(!v[i]&&!v[i+1])continue;if(!v[i]||!v[i+1])return er('Zadaj horný aj dolný tlak');for(const j of[i,i+1])if(!/^\d+$/.test(v[j])||+v[j]<NUM[TL[j]][1]||+v[j]>NUM[TL[j]][2])return er(NUM[TL[j]][0]+' tlak: číslo od '+NUM[TL[j]][1]+' do '+NUM[TL[j]][2]);if(+v[i]<=+v[i+1])return er('Horný tlak musí byť vyšší než dolný')}
 const d=tD,hi=[0,2].some(i=>+v[i]>=180||+v[i+1]>=110);tlEnd();TL.forEach((k,i)=>{const n=v[i]?+v[i]:null;if((day(d)[k]??null)!==n)put(d,k,n)});
 if(hi)toast(VYS,9000)};
$('tlDel').onclick=()=>{const d=tD;tlEnd();TL.forEach(k=>{if(day(d)[k]!=null)put(d,k,null)})};$('tlX').onclick=tlEnd;$('tl').onclick=e=>{if(e.target===$('tl'))tlEnd()};
TL.forEach((k,i)=>$('t-'+k).oninput=e=>{const x=e.target;x.value=x.value.replace(/\D/g,'').slice(0,3);if(i<3&&(x.value.length===3||x.value.length===2&&+x.value>(i%2?29:30)))$('t-'+TL[i+1]).focus()});
let tS='',tM='s';
const KR={r:'R\u00E1no',v:'Ve\u010Der'};
function tlGraf(w,h,P,N,lab){const al=P.flatMap(q=>q[1]),lo=Math.min(70,Math.floor(Math.min(...al)/10)*10),hi=Math.max(140,Math.ceil(Math.max(...al)/10)*10),Y=v=>6+(hi-v)/(hi-lo)*(h-12),bw=(w-40)/N;
 let g='';for(let v=lo;v<=hi;v+=20)g+=`<line x1="34" x2="${w}" y1="${Y(v)}" y2="${Y(v)}" stroke="#363b3d"/><text x="28" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
 for(const v of[135,85])g+=`<line x1="34" x2="${w}" y1="${Y(v)}" y2="${Y(v)}" stroke="#a3aaa6" stroke-dasharray="5 4"/>`;
 const X=q=>(36+q[0]*bw).toFixed(1);[['#ff9fb2',0],['#8fb8ff',1]].forEach(([c,k])=>{g+=`<path d="M${P.map(q=>X(q)+' '+Y(q[1][k]).toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="2"/>`+P.map(q=>`<circle cx="${X(q)}" cy="${Y(q[1][k]).toFixed(1)}" r="3.6" fill="${q[2]?'#202324':c}" stroke="${c}" stroke-width="2"/>`).join('')});
 return`<svg class="gr" viewBox="0 0 ${w} ${h}" role="img" aria-label="Horn\u00FD a doln\u00FD tlak">${g}</svg><svg class="gr" viewBox="0 0 ${w} 16">${lab.map((t,i)=>`<text x="${36+(i+.5)*bw}" y="12" text-anchor="middle">${t}</text>`).join('')}</svg>`}
function tlak(){const R=$('right'),al=serie().reverse(),S=al.filter((x,i)=>x.length>2||!i&&x[x.length-1]>=add(today(),-7)),yy=today().slice(0,4),w=Math.min(1000,R.clientWidth-(wide()?32:16))-26,h=wide()?230:172;
 const ra=s=>{const a=dt(s[0]),b=dt(s[s.length-1]),m=x=>x.getDate()+'. '+(x.getMonth()+1)+'.';return s.length<2?m(a):(a.getMonth()===b.getMonth()?a.getDate()+'.':m(a))+' \u2013 '+m(b)};
 if(!al.length){R.innerHTML='<div class="paper br"><p class="sub">Zatia\u013E \u017Eiadne meranie.<br>Tlak zad\u00E1\u0161 v \u010Dasti De\u0148 alebo ho na\u010D\u00EDta\u0161 v \u010Dasti Viac.</p></div>';return}
 const sg='<div class="seg t2">'+[['s','S\u00E9rie'],['r','Roky']].map(([k,l])=>'<button data-y="'+k+'" class="plate'+(tM===k?' on':'')+'" aria-pressed="'+(tM===k)+'">'+l+'</button>').join('')+'</div>';
 const hl=(t,a,b,c,l)=>`<div class="th"><span><small>${t}</small><b>${bp(a)||'\u2013'}</b></span><span><small>${l[0]}</small><strong>${bp(b)||'\u2013'}</strong></span><span><small>${l[1]}</small><strong>${bp(c)||'\u2013'}</strong></span></div>`;
 const ro=(k,on,a,b,c)=>`<button class="tr${on?' on':''}" data-t="${k}" aria-pressed="${on}"><b>${a}</b><span>${b}</span><strong>${bp(c)||'\u2013'}</strong></button>`;let top='',li='';
 if(tM==='r'){const G={};for(const d of al.flat())(G[d.slice(0,4)]||(G[d.slice(0,4)]=[])).push(d);const Y=Object.keys(G).sort().reverse(),y=G[tS]?tS:Y.find(x=>G[x].length>4)||Y[0],pd=(D,i)=>pr2(D.map(d=>i==null?tDen(d):par(day(d),i)).filter(Boolean)),P=[];
  for(let m=0;m<12;m++){const D=G[y].filter(d=>+d.slice(5,7)===m+1);if(D.length)P.push([m+.5,pd(D),0])}
  top=hl('Priemer roka '+y,pd(G[y]),pd(G[y],0),pd(G[y],2),['Do 12:00','Po 12:00'])+tlGraf(w,h,P,12,[1,2,3,4,5,6,7,8,9,10,11,12])+'<p class="sub">\u25CF priemer mesiaca &nbsp;- - hranica 135/85</p>';
  li=Y.map(x=>ro(x,x===y,x,dni(G[x].length),pd(G[x]))).join('')}
 else if(!S.length){top='<p class="sub">Zatia\u013E \u017Eiadna s\u00E9ria aspo\u0148 3 dn\u00ED.<br>Jednotliv\u00E9 merania s\u00FA v \u010Dasti Roky.</p>'}
 else{const s=S.find(x=>x[0]===tS)||S[0],p=sPr(s),bezi=S[0][S[0].length-1]>=add(today(),-1)&&S[0].length<7,N=Math.max(7,Math.round((dt(s[s.length-1])-dt(s[0]))/864e5)+1),P=[],lab=[];
  for(let i=0;i<N;i++){const d=add(s[0],i);lab.push(DN[dt(d).getDay()]);if(s.includes(d))[par(day(d),0),par(day(d),2)].forEach((q,j)=>q&&P.push([i+(j?.72:.28),q,j]))}
  top=hl(p?'Priemer s\u00E9rie':'Priemer od 3. d\u0148a',p,p&&sPr(s,1),p&&sPr(s,2),['R\u00E1no','Ve\u010Der'])+tlGraf(w,h,P,N,lab)+'<p class="sub">\u25CF r\u00E1no &nbsp;\u25CB ve\u010Der &nbsp;- - hranica 135/85</p>';
  li=S.map(x=>{const q=x[x.length-1].slice(0,4);return ro(x[0],x===s,ra(x)+(q!==yy?' '+q:''),x===S[0]&&bezi?x.length+'. de\u0148 zo 7':dni(x.length),sPr(x))}).join('')}
 R.innerHTML=sg+'<div class="paper br gp tp">'+top+'</div>'+(li?'<div class="paper br hp">'+li+'</div>':'');
 R.querySelectorAll('[data-y]').forEach(e=>e.onclick=()=>{tM=e.dataset.y;tS='';tlak()});
 R.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>{tS=e.dataset.t;tlak()})}

// ---- tlak zo suboru MedM a z tlakomera ----
// meranie = {d:den, h:'HH:MM', s:horny, y:dolny, z:zdroj}; rano je do 12:00
const RAW='dennik1-tlak',nizke=r=>r.s<90||r.y<50;
function cisti(L){const V={dup:0,datum:0,chyba:0},v=new Set(),U=[];
 for(const r of L){const k=[r.d,r.h,r.s,r.y].join();if(v.has(k)){V.dup++;continue}v.add(k);
  if(r.d>today()||r.d<'2010'||r.z!=='Apple Health'&&r.d<'2021'){V.datum++;continue} // tlakomer s nenastavenymi hodinami
  if(!(r.s>=60&&r.s<=260&&r.y>=30&&r.y<=160&&r.s>r.y)){V.chyba++;continue}U.push(r)}
 const C=U.filter(r=>!nizke(r)).sort((a,b)=>a.d+a.h<b.d+b.h?-1:1);V.chyba+=U.length-C.length;return{C,V}}
const pol=C=>{const G={};for(const r of C){const k=r.d+(r.h<'12'?'r':'v');(G[k]||(G[k]=[])).push([r.s,r.y])}for(const k in G)G[k]=pr2(G[k]).map(Math.round);return G};
function csvTlak(t){const R=t.replace(/^\uFEFF/,'').trim().split(/\r?\n/).map(l=>[...l.matchAll(/"([^"]*)"|([^,;]+)/g)].map(m=>m[1]??m[2])),H=R[0]||[],i=n=>H.findIndex(x=>n.includes(x.trim().toLowerCase())),a=[i(['d\u00E1tum','datum','date']),i(['\u010Das','cas','time']),i(['sys','systolic']),i(['dia','diastolic']),i(['zdroj','source'])];
 if(a.slice(0,4).some(x=>x<0))return null;return R.slice(1).map(c=>({d:c[a[0]],h:(c[a[1]]||'').slice(0,5),s:+c[a[2]],y:+c[a[3]],z:c[a[4]]||''})).filter(r=>/^\d{4}-\d\d-\d\d$/.test(r.d)&&/^\d\d:\d\d$/.test(r.h))}
// co sa ma zapisat: prazdne miesta, pri tlakomere aj priemer, ktory sa zmenil pribudnutim dalsieho merania
function plan(C,old){const N=pol(C),O=old?pol(old):{},W=[];for(const k in N){const d=k.slice(0,10),i=k[10]==='r'?0:2,m=par(day(d),i),o=O[k];if(m?o&&bp(m)===bp(o)&&bp(m)!==bp(N[k]):true)W.push([d,i,N[k]])}return W.sort((a,b)=>a[0]<b[0]?1:a[0]>b[0]?-1:b[1]-a[1])}
let iW=null,iRaw=null,bt=0;
function imDlg(t,h,ok,fn){$('imT').textContent=t;$('imB').innerHTML=h;$('imOk').hidden=!ok;$('imOk').textContent=ok||'';$('imOk').onclick=fn;$('imX').textContent=ok||bt?'Zru\u0161i\u0165':'Zavrie\u0165';$('im').hidden=false}
function imEnd(){bt++;try{bD?.gatt.disconnect()}catch{}$('im').hidden=true;iW=iRaw=null}
const mer=n=>n+(n===1?' meranie':n>1&&n<5?' merania':' meran\u00ED');
function suhrn(nazov,L,tl){const old=tl?JSON.parse(localStorage.getItem(RAW)||'[]'):null,{C,V}=cisti(tl?[...old,...L.filter(r=>!old.some(q=>q.d===r.d&&q.h===r.h&&q.s===r.s&&q.y===r.y))]:L),W=plan(C,old),D=new Set(W.map(x=>x[0])).size;iW=W;iRaw=tl?C.slice(-400):null;bt=0;
 const vy=[V.chyba&&mer(V.chyba)+' s podozrivo n\u00EDzkou alebo chybnou hodnotou',V.datum&&mer(V.datum)+' so zl\u00FDm d\u00E1tumom',!tl&&V.dup&&V.dup+' duplic\u00EDt'].filter(Boolean);
 const tn=new Date(Date.now()+3e5),hod=tl&&L.some(r=>r.d+r.h>iso(tn)+pad(tn.getHours())+':'+pad(tn.getMinutes()));
 imDlg(nazov,'<p class="ib">'+(W.length?'Dopln\u00ED '+dni(D):'Ni\u010D nov\u00E9 na doplnenie')+'</p>'+(W.length&&W.length<7?W.map(([d,i,v])=>'<p class="ir"><span>'+dt(d).getDate()+'. '+(dt(d).getMonth()+1)+'. '+(i?'ve\u010Der':'r\u00E1no')+'</span><b>'+bp(v)+'</b></p>').join(''):'')+'<p class="sub">Prijat\u00E9: '+mer(L.length)+'.'+(vy.length?'<br>Vynechan\u00E9: '+vy.join(', ')+'.':'')+(W.length?'<br>Tvoje zap\u00EDsan\u00E9 hodnoty sa neprep\u00ED\u0161u.':'')+'</p>'+(hod?'<p class="wr">Hodiny v tlakomeri id\u00FA dopredu. Nastav ich, inak m\u00F4\u017Ee ve\u010Der spadn\u00FA\u0165 do \u010Fal\u0161ieho d\u0148a.</p>':''),W.length?'Doplni\u0165':'',zapisTl)}
function zapisTl(){if(!iW)return;const n=new Set(iW.map(x=>x[0])).size;for(const[d,i,v]of iW)[0,1].forEach(j=>{const k=TL[i+j];(st.days[d]||(st.days[d]={}))[k]=v[j];(st.dirty[d]||(st.dirty[d]={}))[k]=1});
 if(iRaw)try{localStorage.setItem(RAW,JSON.stringify(iRaw))}catch{}const hi=iW.some(([d,,v])=>d>=add(today(),-1)&&(v[0]>=180||v[1]>=110));imEnd();persist();draw();hi?toast(VYS,9000):toast('Tlak doplnen\u00FD: '+dni(n));sync()}
const VYS='Vysok\u00E1 hodnota. Zmeraj sa o p\u00E1r min\u00FAt znova. Ak ostane vysok\u00E1, ozvi sa lek\u00E1rovi, pri \u0165a\u017Ekostiach volaj 155.';
async function tlSubor(x){let L=null;try{L=csvTlak(await x.text())}catch{}if(!L||!L.length)return toast('Toto nie je záloha ani súbor z MedM');suhrn('Tlak z MedM',L,false)}
// Web Bluetooth, standardna sluzba Blood Pressure
let bD=null,bOk=false;if(navigator.bluetooth)navigator.bluetooth.getAvailability().then(v=>{bOk=v;if(v){$('tlB').hidden=false;if(rv==='viac'&&(view!=='den'||wide()))right()}}).catch(()=>{});
function sf(v,o){const r=v.getUint16(o,true);let m=r&0xfff,e=r>>12;if(m>=0x7fe&&m<=0x802)return null;if(m>0x7ff)m-=0x1000;if(e>7)e-=16;return m*10**e}
function bpm(v){const f=v.getUint8(0),k=f&1?7.50062:1,n=new Date();let d=iso(n),h=pad(n.getHours())+':'+pad(n.getMinutes());if(f&2&&v.getUint16(7,true)){d=v.getUint16(7,true)+'-'+pad(v.getUint8(9))+'-'+pad(v.getUint8(10));h=pad(v.getUint8(11))+':'+pad(v.getUint8(12))}
 const s=sf(v,1),y=sf(v,3);return s==null||y==null?null:{d,h,s:Math.round(s*k),y:Math.round(y*k),z:'tlakomer'}}
function tlmStart(){if(tD)tlEnd();bt=1;imDlg('Tlakomer','<p>1. Na tlakomeri stla\u010D <b>AVG</b>, k\u00FDm neza\u010Dne blika\u0165 Bluetooth.</p><p>2. \u0164ukni na H\u013Eada\u0165 a vyber tlakomer.</p><p class="sub">Na iPhone maj po\u010Das toho vypnut\u00FD Bluetooth, inak meranie m\u00F4\u017Ee zachyti\u0165 MedM.</p>','H\u013Eada\u0165',tlm)}
async function tlm(){const my=++bt,L=[],w8=ms=>new Promise(r=>setTimeout(r,ms)),say=t=>{if(my===bt)$('imB').innerHTML='<p class="ib">'+t+'</p><p class="sub">Ak Bluetooth na tlakomeri prestane blika\u0165, stla\u010D AVG znova.</p>'};
 try{bD=await navigator.bluetooth.requestDevice({filters:[{services:['blood_pressure']},...['BPM','BP','Smart','TrueLife','Truelife','Pulse'].map(namePrefix=>({namePrefix}))],optionalServices:['blood_pressure']})}catch(e){if(my===bt&&e.name!=='NotFoundError')toast('Bluetooth: '+e.message);return}
 if(my!==bt)return;$('imOk').hidden=true;say('Prip\u00E1jam sa\u2026');let last=0;const got=e=>{const r=bpm(e.target.value);if(r){L.push(r);last=Date.now();say('Prijat\u00E9: '+mer(L.length))}};
 for(const end=Date.now()+18e4;my===bt&&Date.now()<end;){try{const g=await bD.gatt.connect(),c=await(await g.getPrimaryService('blood_pressure')).getCharacteristic('blood_pressure_measurement');c.addEventListener('characteristicvaluechanged',got);await c.startNotifications();if(!L.length)say('Pripojen\u00E9, \u010Dak\u00E1m na hodnoty\u2026');while(my===bt&&g.connected&&!(last&&Date.now()-last>2500))await w8(200)}catch{}
  if(my!==bt)return;if(L.length){try{bD.gatt.disconnect()}catch{}return suhrn('Tlak z tlakomera',L,true)}await w8(1200)}
 if(my===bt){bt=0;imDlg('Tlakomer','<p>Tlakomer sa neozval. Stla\u010D na \u0148om AVG a sk\u00FAs to znova.</p>','Sk\u00FAsi\u0165 znova',tlmStart)}}
// vyber suboru je mimo prekreslovanej casti; oba druhy suborov spozna podla obsahu
$('file').onchange=async e=>{const x=e.target.files[0];e.target.value='';if(!x)return;let t='';try{t=await x.text()}catch{return toast('Súbor sa nedá prečítať')}/^\uFEFF?\s*\{/.test(t)?restore(x):tlSubor(x)};
$('imX').onclick=imEnd;$('tlB').onclick=tlmStart;
function ask(k){asked=[k,cur];const v=day(cur)[k];$('askL').textContent=NUM[k][0]+(k==='kg'?' (kg)':'')+' · '+dt(cur).getDate()+'. '+(dt(cur).getMonth()+1)+'.';$('askI').value=v==null?'':k==='kg'?fkg(v):f(v).replace(/,0$/,'');$('askE').textContent='';$('askDel').style.visibility=v==null?'hidden':'';$('ask').hidden=false;$('askI').focus();$('askI').select()}
function askEnd(){$('askI').blur();$('ask').hidden=true;asked=null}
$('askF').onsubmit=e=>{e.preventDefault();if(!asked)return;const[k,d]=asked,s=$('askI').value.trim().replace(',','.'),v=/^\d+(\.\d+)?$/.test(s)?+(+s).toFixed(k==='kg'?2:1):NaN;
 if(!(v>=NUM[k][1]&&v<=NUM[k][2])){$('askE').textContent=`Napíš číslo od ${NUM[k][1]} do ${NUM[k][2]}`;return}askEnd();put(d,k,v)};
$('askDel').onclick=()=>{const[k,d]=asked;askEnd();put(d,k,null)};$('askX').onclick=askEnd;$('ask').onclick=e=>{if(e.target===$('ask'))askEnd()};
addEventListener('keydown',e=>{if(e.key==='Escape'){if(asked)askEnd();if(tD)tlEnd();if(!$('im').hidden)imEnd()}});
function paint(){const d=day(cur),x=dt(cur),av=avg7(cur),yr=cur.slice(0,4)!==today().slice(0,4);
 $('title').innerHTML='<b>'+DL[x.getDay()]+' '+x.getDate()+'. '+(x.getMonth()+1)+'.'+(yr?' '+cur.slice(0,4):'')+'</b><small>'+spl(d)+' z 9 splnených</small>';ark(spl(d));$('dr').className='p d'+(d.drinky==null?'':d.drinky?' pil1':' nul');
 $('title').setAttribute('aria-label',DL[x.getDay()]+' '+x.getDate()+'. '+(x.getMonth()+1)+'. '+cur.slice(0,4)+', prejsť na dnešok');
 $('next').style.visibility=cur>=today()?'hidden':'';
 for(const k of ['kg',...LO]){const v=d[k]??last(k,cur),o=ago(k,cur),t=$('v-'+k),df=v==null||o==null?0:Math.round((v-o)*100)/100;
  t.innerHTML=(v==null?'–':k==='kg'?fkg(v)+'<small>kg</small>':f(v,k==='tuk'?1:v%1?1:0))+(k==='kg'?'':df?`<span class="ar ${df<0?'dn-':'up-'}">${df<0?'▼':'▲'}</span>`:v!=null&&o!=null?EQ:'');
  if(k==='kg'){const e=$('dl');e.parentNode.style.visibility=v==null||o==null?'hidden':'';e.className=df>0?'up':'';e.textContent=df?(df<0?'▼ ':'▲ ')+fkg(Math.abs(df))+' kg za 30 dní':'Bez zmeny za 30 dní'}t.classList.toggle('dim',d[k]==null);t.closest('button').setAttribute('aria-label',NUM[k][0]+' '+(v==null?'bez údaja':f(v))+(df?df<0?', klesá':', stúpa':v!=null&&o!=null?', bez zmeny':''))}
 {const o=tDen(cur);let l=o;if(!o){let b='';for(const x in st.days)if(x<cur&&x>b&&tDen(x))b=x;l=b&&tDen(b)}$('v-tl').textContent=bp(l)||'–';$('v-tl').classList.toggle('dim',!o);$('bTl').setAttribute('aria-label','Tlak '+(bp(l)||'bez údaja')+(l&&!o?', staršie meranie':''))}
 $('avg').textContent=av==null?'':'priemer 7 dní '+f(av)+' kg';$('sp').innerHTML=spark();
 $('day').querySelectorAll('[data-a]').forEach(b=>{const on=d.drinky=== +b.dataset.a;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 $('day').querySelectorAll('[data-h]').forEach(b=>{const on=!!d[b.dataset.h];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);if(b.dataset.h==='liek'){const m=mix(d);b.classList.toggle('mix',m);b.lastElementChild.textContent=m?'+ alkohol':'Na spanie';b.setAttribute('aria-label','Liek na spanie'+(m?', pozor, v ten istý deň aj alkohol':''))}
  const h=b.dataset.h,A=AUTO[h];if(!A)return;const v=d[A[0]];b.lastElementChild.innerHTML=v==null?H.find(x=>x[0]===h)[4]:'<em>'+A[1](v)+'</em>'+A[2];
  if(st.auto?.[cur]?.[h]&&view==='den'||st.auto?.[cur]?.[h]&&wide()){delete st.auto[cur][h];if(!Object.keys(st.auto[cur]).length)delete st.auto[cur];persist();b.classList.add('auto');setTimeout(()=>b.classList.remove('auto'),1900)}});
 $('lamp').className=!token()?'':msg&&!busy?'bad':busy||Object.keys(st.dirty).length?'wait':'good';$('lamp').title=stateText();
 if(wide()&&rv!=='viac')right();else if(rv==='viac'&&$('ms')){$('ms').textContent=stateText()}}

// ---- tabulka, graf, viac ----
function table(){const t=today(),n=new Date(+mon.slice(0,4),+mon.slice(5),0).getDate(),R=[];
 for(let i=n;i>0;i--){const d=mon+'-'+pad(i);if(d>t)continue;const o=day(d),w=dt(d).getDay();
  R.push(`<tr data-d="${d}" class="${w%6===0?'we':''}${wide()&&d===cur?' sel':''}"><td>${DN[w]} <b>${i}.</b></td><td><b>${f(o.kg)}</b></td><td class="x">${f(o.tuk)}</td><td class="x">${f(o.visc).replace(/,0$/,'')}</td><td class="x">${f(o.pas).replace(/,0$/,'')}</td><td class="x">${bp(pr2(pary(o)))}</td><td class="x">${o.kroky==null?'':tis(o.kroky)}</td><td class="x">${o.spanh==null?'':f(o.spanh)}</td><td>${o.drinky==null?'':o.drinky===0?'<i style="--c:#7ddc6a">0</i>':o.drinky>=3?'3+':o.drinky}</td>${H.map((h,j)=>`<td class="${j>4?'x':''}">${o[h[0]]?`<i style="--c:${h[3]}">${ic(h[0])}</i>`:''}</td>`).join('')}</tr>`)}
 $('right').innerHTML=`<div class="paper br flat"><table><thead><tr><th>Deň</th><th>kg</th><th class="x">Tuk</th><th class="x">Viscer.</th><th class="x">Pás</th><th class="x">Tlak</th><th class="x">Kroky</th><th class="x">Spánok</th><th>Drink</th>${H.map((h,j)=>`<th class="${j>4?'x':''}">${h[2]}</th>`).join('')}</tr></thead><tbody>${R.join('')}</tbody></table></div>`;
 $('right').querySelectorAll('tr[data-d]').forEach(r=>r.onclick=()=>{cur=r.dataset.d;if(!wide())view='den';draw()})}
const G=[['kg','Hmotnosť','kg','#86efa0',2],['tuk','Telesný tuk','%','#ff9f4d',1],['visc','Viscerálny tuk','','#f2d65c',1],['pas','Pás','cm','#6fb4ff',1]];
let gOn={kg:1,tuk:1,visc:1,pas:1};try{const s=JSON.parse(localStorage.getItem('dennik1-graf'));if(s&&G.some(x=>s[x[0]]))gOn=s}catch{}
let tipOff=()=>{};
let gm='h',gx='';
const HN=[['alk',ne('Drinky'),'#7ddc6a','nodrink'],...H.filter(h=>h[0]!=='liek').map(h=>[h[0],{abc:'Strava ABC',spanok:'Spánok 7 h+'}[h[0]]||h[1],h[3],h[0]])];
const RU=['abc','mask','kava','cv','ua','esp'];
// zaciatok denneho zapisovania: prvy den s navykom, ktory v starsich zaznamoch nebol
const od0=()=>{let b='';for(const d in st.days)if((!b||d<b)&&['abc','mask','kava','ua','esp'].some(k=>st.days[d][k]))b=d;return b};
// hranice zapisu: B.z denne zapisovanie, B.a az B.b starsia tabulka (len alk a cv, neoznaceny den = nesplnene), B.ch a B.spanok prve meranie
let B={};
function hran(){const z=od0();B={z};for(const d of Object.keys(st.days).sort()){const o=st.days[d];if(o.liek&&!B.liek)B.liek=d;if(o.drinky!=null&&(!z||d<z)){if(!B.a)B.a=d;B.b=d}for(const k in AUTO)if(!B[k]&&(o[k]||o[AUTO[k][0]]!=null))B[k]=d}}
const zac=k=>k==='liek'?B.liek:AUTO[k]?B[k]:(k==='alk'||k==='cv')&&B.a||B.z;
// true splnene, false nesplnene, null nevieme (nezadane alebo dnesok este bezi)
function stav(k,d){const o=day(d),z=zac(k);if(!z||d<z)return null;const h=B.a&&d>=B.a&&d<=B.b;if(k==='alk')return o.drinky==null?(h?false:null):o.drinky===0;if(o[k])return true;if(d===today())return null;
 if(AUTO[k])return o[AUTO[k][0]]==null?null:false;if(k==='cv'&&h)return false;return o.drinky!=null||RU.some(x=>o[x])?false:null}
function pocet(k,a,b){let y=0,n=0;for(let d=a;d<=b;d=add(d,1)){const v=stav(k,d);if(v!=null){n++;if(v)y++}}return[y,n]}
// [seria teraz, najdlhsia seria dosiahnuta v obdobi od a]
function seria(k,a){let c=0,m=0;for(let d=zac(k)||a;d<=today();d=add(d,1)){const v=stav(k,d);if(v===false)c=0;else if(v)c++;if(d>=a&&v)m=Math.max(m,c)}return[c,m]}
function pasik(k,a,N){const w=N>30?7:1;let h='';for(let i=0;i<N;i+=w){const[y,n]=pocet(k,add(a,i),add(a,i+w-1));h+=n?`<s style="--v:${Math.round(y/n*100)}%"></s>`:'<s class="n"></s>'}return h}
const dni=n=>n+(n===1?' deň':n>1&&n<5?' dni':' dní');
const SEG=()=>`<div class="seg">${[[7,'Týždeň'],[30,'Mesiac'],[13,'3 mes.'],[26,'6 mes.']].map(([n,l])=>`<button data-s="${n}" class="plate${n===span?' on':''}">${l}</button>`).join('')}</div>`;
function prep(){$('rTitle').innerHTML=`<span class="gm">${[['h','Hodnoty'],['n','Návyky'],['t','Tlak']].map(([k,l])=>`<button data-m="${k}" aria-pressed="${gm===k}" class="${gm===k?'on':''}">${l}</button>`).join('')}</span>`;$('rTitle').querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{gm=e.dataset.m;graph()})}
function noci(a,b){const S=[[],[]];for(let d=a;d<=b;d=add(d,1)){const v=stav('liek',d),h=day(add(d,1)).spanh;if(v!=null&&h!=null)S[v?0:1].push(h)}return S}
function liekRow(a,t,N){const[y,m]=pocet('liek',a,t),[s,b]=noci(a,t),pr=x=>f(x.reduce((p,q)=>p+q,0)/x.length)+' h',on=gx==='liek';
 const tx=!m?'Zatiaľ bez údajov':s.length<10||b.length<10?`Na porovnanie málo nocí: s liekom ${s.length}, bez ${b.length}`:`Spánok s liekom ${pr(s)}, bez lieku ${pr(b)}`;
 return`<button class="hr lk" data-x="liek" style="--c:#b9c7dc" aria-expanded="${on}">${ic('liek')}<span class="hb"><span class="hl"><b>Na spanie</b><span></span><strong>${m?y+' z '+m+' nocí':'–'}</strong></span>${on?`<small>${tx}</small>`:`<i>${pasik('liek',a,N)}</i>`}</span></button>`}
function habits(){const R=$('right'),t=today(),N=span===7||span===30?span:span*7,a=add(t,1-N),pa=add(a,-N);hran();
 const row=([k,n,c,i])=>{const z=zac(k),[y,m]=pocet(k,a,t),p=m?Math.round(y/m*100):0;let ar='';
  if(z&&z<=pa&&m){const[q,w]=pocet(k,pa,add(a,-1));if(w){const x=p-Math.round(q/w*100);ar=x?`<em class="${x>0?'hu':'hd'}">${x>0?'▲':'▼'} ${Math.abs(x)}</em>`:EQ}}
  const[c1,mx]=gx===k?seria(k,a):[0,0];
  return`<button class="hr" data-x="${k}" style="--c:${c}" aria-expanded="${gx===k}">${ic(i)}<span class="hb"><span class="hl"><b>${n}</b><span>${m?y+' z '+m:''}</span><strong>${m?p+' %':'–'}</strong><span class="ha">${ar}</span></span>${gx===k?`<small>${m?'Séria teraz '+c1+', rekord v období '+dni(mx):'Zatiaľ bez údajov'}</small>`:`<i>${pasik(k,a,N)}</i>`}</span></button>`};
 R.innerHTML=SEG()+`<div class="paper br hp">${HN.map(row).join('')}${liekRow(a,t,N)}<p class="sub">${N>30?'Stĺpec = týždeň, výška = splnené dni':'Plné = splnené, čiarka = bez zápisu'}<br>▲▼ zmena oproti predošlému obdobiu</p></div>`;
 R.querySelectorAll('[data-s]').forEach(e=>e.onclick=()=>{span=+e.dataset.s;graph()});
 R.querySelectorAll('[data-x]').forEach(e=>e.onclick=()=>{gx=gx===e.dataset.x?'':e.dataset.x;graph()})}
function graph(){prep();if(gm==='n')return habits();if(gm==='t')return tlak();const S=[],t=today(),mo=add(t,-((dt(t).getDay()+6)%7)),R=$('right');
 const dd=span===7||span===30,W=[];
 if(dd)for(let i=span-1;i>=0;i--){const s=add(t,-i),o={s};for(const[k]of G)o[k]=day(s)[k]??null;W.push(o)}
 else for(let i=span-1;i>=0;i--){const s=add(mo,-7*i),o={s};for(const[k]of G){const a=[];for(let j=0;j<7;j++){const v=day(add(s,j))[k];if(v!=null)a.push(v)}o[k]=a.length?a.reduce((x,y)=>x+y,0)/a.length:null}W.push(o)}
 const on=G.filter(g=>gOn[g[0]]),w=Math.min(1000,R.clientWidth-(wide()?32:16))-26;
 const free=R.clientHeight-(wide()?122:112)-on.length*(wide()?30:24)-34,h=Math.max(56,Math.min(wide()?300:230,free/on.length));
 const X=i=>36+(i+.5)*(w-42)/span;
 const one=([k,n,un,c])=>{const P=W.map((q,i)=>[i,q[k]]).filter(p=>p[1]!=null),head=x=>`<div class="gh"><b>${n}</b><span>${x}</span></div>`;
  if(!P.length)return head('')+`<p class="sub">V tomto období nie je žiadny údaj.</p>`;
  const v=P.map(p=>p[1]);let lo=Math.floor(Math.min(...v)),hi=Math.ceil(Math.max(...v));if(hi===lo){lo--;hi++}else if(hi-lo<2)hi=lo+2;
  const st0=Math.max(1,Math.ceil((hi-lo)/(h>150?5:h>90?3:2)));hi=lo+Math.ceil((hi-lo)/st0)*st0;
  const Y=q=>8+(hi-q)/(hi-lo)*(h-16);let a='',b='';P.forEach(([i,q],j)=>{const p=X(i).toFixed(1)+' '+Y(q).toFixed(1);if(j){const m=X(P[j-1][0]).toFixed(1)+' '+Y(P[j-1][1]).toFixed(1);i-P[j-1][0]===1?a+=`M${m}L${p}`:b+=`M${m}L${p}`}});
  S.push({k,un,c,Y,h});let gr='';for(let q=lo;q<=hi;q+=st0)gr+=`<line x1="34" x2="${w}" y1="${Y(q)}" y2="${Y(q)}" stroke="#363b3d"/><text x="28" y="${Y(q)+4}" text-anchor="end">${q}</text>`;
  const l=v[v.length-1],d=Math.round((l-v[0])*10)/10;
  return head(`${dd&&k==='kg'?fkg(l):f(l)}${un?' '+un:''}${d?` <em class="${d<0?'dn-':'up-'}">${d<0?'▼':'▲'} ${f(Math.abs(d))}</em>`:P.length>1?' '+EQ:''}`)+`<svg class="gr gv" viewBox="0 0 ${w} ${h}" role="img" aria-label="${n}, ${dd?'po dňoch':'týždenný priemer'}">${gr}<path d="${b}" stroke="${c}" stroke-width="1.6" stroke-dasharray="2 4" fill="none"/><path d="${a}" stroke="${c}" stroke-width="2.4" stroke-linecap="round" fill="none"/>${P.map(([i,q])=>`<circle cx="${X(i)}" cy="${Y(q)}" r="${span>26&&!wide()?1.8:3}" fill="${c}"/>`).join('')}</svg>`};
 let lab='',lx=-99;W.forEach((q,i)=>{const d=dt(q.s),x=X(i);if(x-lx>=(span===7?33:44)){lab+=`<text x="${Math.min(x,w-19)}" y="12" text-anchor="middle">${span===7?DN[d.getDay()]:d.getDate()+'.'+(d.getMonth()+1)+'.'}</text>`;lx=x}});
 R.innerHTML=`<div class="seg">${[[7,'Týždeň'],[30,'Mesiac'],[13,'3 mes.'],[26,'6 mes.']].map(([n,l])=>`<button data-s="${n}" class="plate${n===span?' on':''}">${l}</button>`).join('')}</div>
 <div class="sw">${G.map(([k,n,,c])=>`<button class="swb${gOn[k]?' on':''}" data-g="${k}" aria-pressed="${!!gOn[k]}"><i style="--c:${c}"></i>${{kg:'Hmotn.',tuk:'Tuk',visc:'Viscer.',pas:'Pás'}[k]}</button>`).join('')}</div>
 <div class="paper br gp">${on.map(one).join('')}<svg class="gr" viewBox="0 0 ${w} 16">${lab}</svg><div class="tip" id="tip" role="status" hidden></div></div>`;
 tips(R,W,S,X,w,dd);
 R.querySelectorAll('[data-s]').forEach(e=>e.onclick=()=>{span=+e.dataset.s;graph()});
 R.querySelectorAll('[data-g]').forEach(e=>e.onclick=()=>{const k=e.dataset.g;if(gOn[k]&&on.length===1)return;gOn[k]=gOn[k]?0:1;try{localStorage.setItem('dennik1-graf',JSON.stringify(gOn))}catch{}graph()})}
function tips(R,W,S,X,w,dd){const gp=R.querySelector('.gp'),V=[...gp.querySelectorAll('.gv')],T=$('tip');let at=-1;
 const dm=(d,m=1)=>d.getDate()+'.'+(m?' '+(d.getMonth()+1)+'.':'');
 const nazov=s=>{const a=dt(s);if(dd)return DN[a.getDay()]+' '+dm(a);const e=add(s,6)>today()?today():add(s,6),b=dt(e);return s===e?dm(a):dm(a,a.getMonth()!==b.getMonth())+' – '+dm(b)};
 const off=()=>{at=-1;T.hidden=true;gp.querySelectorAll('.mk').forEach(e=>e.remove())};tipOff=off;
 const show=e=>{if(!V.length)return;const b=V[0].getBoundingClientRect(),x=(e.clientX-b.left)*w/b.width;let i=-1;
  W.forEach((q,j)=>{if(S.some(g=>q[g.k]!=null)&&(i<0||Math.abs(X(j)-x)<Math.abs(X(i)-x)))i=j});if(i<0||i===at)return;off();at=i;const q=W[i];
  V.forEach((v,j)=>{const g=S[j],y=q[g.k];v.insertAdjacentHTML('beforeend','<g class="mk"><line x1="'+X(i)+'" x2="'+X(i)+'" y1="0" y2="'+g.h+'"/>'+(y==null?'':'<circle cx="'+X(i)+'" cy="'+g.Y(y)+'" r="5.5" fill="'+g.c+'"/>')+'</g>')});
  T.innerHTML='<b>'+nazov(q.s)+'</b>'+(dd?'':'<small>priemer týždňa</small>')+S.filter(g=>q[g.k]!=null).map(g=>'<span><i style="--c:'+g.c+'"></i>'+(dd&&g.k==='kg'?fkg(q[g.k]):f(q[g.k]))+(g.un?' '+g.un:'')+'</span>').join('');
  T.className='tip '+(X(i)>w/2?'l':'r');T.hidden=false;const c=gp.getBoundingClientRect(),p=b.left-c.left+X(i)*b.width/w;T.style.left=wide()?(X(i)>w/2?p-14-T.offsetWidth:p+14)+'px':''};
 gp.onpointerdown=show;gp.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)show(e)};gp.onpointerleave=e=>{if(e.pointerType==='mouse')off()}}
addEventListener('pointerdown',e=>{if(!e.target.closest?.('.gp'))tipOff()});
function more(){const on=!!token();
 $('right').innerHTML=`<div class="paper br"><h2>Airtable</h2><p id="ms"></p>${on?'<button class="plate big" id="full">Načítať všetko znova</button><button class="plate big" id="out">Odpojiť zariadenie</button>':'<p>Vlož prístupový kľúč. Uloží sa len v tomto zariadení.</p><input class="inp" id="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Prístupový kľúč"><button class="plate big" id="paste">Vložiť zo schránky</button><button class="plate big" id="conn">Pripojiť</button>'}</div>
 <div class="paper br"><h2>Záloha</h2><p>Zapísaných dní: ${Object.keys(st.days).length}</p><button class="plate big" id="save">Uložiť zálohu</button><button class="plate big" id="imp" ${on&&st.full?'':'disabled'}>Načítať zo súboru</button><p class="sub">${on&&st.full?'Doplní len prázdne miesta, nič neprepíše.':'Súbor sa dá načítať až po pripojení.'}</p></div><div class="paper br"><h2>Tlak</h2>${bOk?'<button class="plate big" id="tlmB">Načítať z tlakomera</button>':''}<button class="plate big" id="tlS" ${on&&st.full?'':'disabled'}>Načítať súbor z MedM</button><p class="sub">Doplní len prázdne miesta. Merania do 12:00 sú ráno, ostatné večer.</p></div><div class="paper br"><p>Šípka ukazuje zmenu oproti hodnote spred 30 dní, modrý bod znamená bez zmeny. Čiarky pod váhou sú posledných 30 dní, vyššia čiarka je vyššia váha. Oblúk sa rozsvecuje podľa splnených návykov, Na spanie sa nepočíta.</p><p>Spánok a kroky posiela ranná skratka. Spánok patrí dňu, keď si sa zobudil, a zapne sa od 7 hodín. Kroky patria včerajšku a Chôdza sa zapne od 8 000.</p><p class="sub">Denník, verzia ${VER}</p></div>`;
 $('ms').textContent=stateText();$('ms').className=msg&&!busy?'err':'';
 if($('paste'))$('paste').onclick=async()=>{let t='';try{t=(await navigator.clipboard.readText()).trim()}catch{return toast('Schránka sa nedá prečítať, podrž prst v poli')}if(!t)return toast('Schránka je prázdna, skopíruj kľúč znova');if(!/^pat\w+\.\w+$/.test(t))return toast('V schránke nie je kľúč z Airtable');$('key').value=t;toast('Kľúč je vložený, ťukni Pripojiť')};
 if(on){$('full').onclick=()=>sync({full:true}).then(()=>toast(msg||'Hotovo'));
  $('out').onclick=()=>{const n=Object.keys(st.dirty).length;if(confirm((n?'Pozor, '+n+' zmenených dní ešte nie je v Airtable. ':'')+'Odpojiť? Kľúč aj údaje sa z tohto zariadenia vymažú, v Airtable zostanú.')){localStorage.removeItem(TOK);localStorage.removeItem(KEY);localStorage.removeItem('dennik1-tlak');st=load();msg='';draw()}}}
 else $('conn').onclick=async()=>{const k=$('key').value.trim();if(!k)return;$('conn').disabled=true;$('ms').textContent='Overujem…';
  try{busy=true;await pull(true,k);localStorage.setItem(TOK,k);msg='';toast('Pripojené')}catch(e){msg=e.message}busy=false;draw();if(!msg)sync()};
 $('save').onclick=backup;if($('tlmB'))$('tlmB').onclick=tlmStart;$('tlS').onclick=()=>$('file').click();$('imp').onclick=()=>$('file').click();}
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
