import*as fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output',fl=Math.floor;
const E=c=>({e:c}),isE=v=>v!==null&&typeof v==='object'&&'e' in v;
const[VA,NA,NU,RE,DV,NM,CI]=['#VALUE!','#N/A','#NUM!','#REF!','#DIV/0!','#NAME?','#CIRC!'].map(E);
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const cellOf=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let D;
function parse(src){const ts=[];let m;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
let i=0;const op=v=>ts[i]?.[5]===v;
const bin=(next,ops)=>()=>{let a=next();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,next()];return a;};
const prim=()=>{const t=ts[i++];
if(t[1])return['l',+t[1]];if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q]=t[3].replaceAll('$','').split(':').map(cellOf);
const g=q?['g',Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]:['g',p[0],p[1],p[0],p[1],1];
D.push(g);return g;}
if(t[4]){const w=t[4].toUpperCase();if(op('(')){const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a];}
return['l',w==='TRUE'?true:w==='FALSE'?false:NM];}
const e=cmp();i++;return e;};
const un=()=>{let a=op('-')||op('+')?['n',ts[i++][5],un()]:prim();for(;op('%');i++)a=['b','/',a,['l',100]];return a;};
const cmp=bin(bin(bin(bin(bin(un,'^'),'*/'),'+-'),'&'),'=<><=>=');
return cmp();}
const civil=z=>{z+=719468;const e=fl(z/146097),de=z-e*146097,o=fl((de-fl(de/1460)+fl(de/36524)-fl(de/146096))/365),dy=de-(365*o+fl(o/4)-fl(o/100)),p=fl((5*dy+2)/153),m=p<10?p+3:p-9;return[o+e*400+(m<=2?1:0),m,dy-fl((153*p+2)/5)+1];};
function workbook(text){const cells=new Map(),forms=[];
for(const line of text.split('\n')){if(!line)continue;const t=line.indexOf('\t'),s=line.slice(t+1),ref=line.slice(0,t),[c,r]=cellOf(ref),x={c,r,ref};
if(s[0]==='='){D=[];x.a=parse(s.slice(1));x.d=D;forms.push(x);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);}
for(const f of forms)f.dep=f.d.flatMap(g=>g[5]?[cells.get(g[2]*32+g[1])]:forms.filter(h=>h.c>=g[1]&&h.r>=g[2]&&h.c<=g[3]&&h.r<=g[4])).filter(g=>g?.a);
const circ=new Set();
for(const f of forms){const s=[],st=[...f.dep];while(st.length){const g=st.pop();if(g===f){circ.add(f);break;}if(!s.includes(g))s.push(g),st.push(...g.dep);}}
const get=(c,r)=>{const x=cells.get(r*32+c);return!x?null:!x.a?x.v:circ.has(x)?CI:x.v===undefined?(x.v=ev(x.a)??0):x.v;};
const fin=x=>Number.isFinite(x)?x:NU;
const co=(v,m)=>{if(isE(v))return v;
if(m===0){if(typeof v==='number')return v;if(v===null)return 0;if(typeof v==='boolean')return v?1:0;const r=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);return r?r[2]==='%'?+r[1]/100:+r[1]:VA;}
if(m===1){if(typeof v==='string')return v;if(v===null)return'';if(typeof v==='boolean')return v?'TRUE':'FALSE';return String(Number(v.toPrecision(15)));}
if(typeof v==='boolean')return v;if(v===null)return false;if(typeof v==='number')return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:VA;};
const N=v=>co(v,0),T=v=>co(v,1);
const ord=(a,b)=>{const df=(v,o)=>v===null?(typeof o==='number'?0:typeof o==='string'?'':false):v;a=df(a,b);b=df(b,a);
const x='nsb'.indexOf((typeof a)[0]),y='nsb'.indexOf((typeof b)[0]);if(x!==y)return x<y?-1:1;
if(x===1){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
const dim=n=>n[0]==='g'?n:null;
const cellsOf=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(get(c,r));return o;};
const agg=(a,f)=>{const o=[];for(const x of a){const q=dim(x);
if(q){for(const v of cellsOf(q)){if(isE(v))return v;if(typeof v==='number')o.push(v);}}
else{const v=N(ev(x));if(isE(v))return v;o.push(v);}}return f(o);};
const lookup=(v,list,t)=>{let f=-1,k=0;for(const x of list){
if(x!==null&&!isE(x)&&typeof x===typeof v){const o=ord(x,v);
if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}k++;}return f;};
const whole=v=>isE(v)?v:Math.trunc(v),cnt=(a,l,h)=>a.length>=l&&a.length<=h,sm=xs=>xs.reduce((s,x)=>s+x,0);
const lk=a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return NA;const q=dim(a[1]);return q?[v,q]:VA;};
const side=(a,left)=>{if(!cnt(a,1,2))return VA;const t=T(ev(a[0]));if(isE(t))return t;
const n=a.length===2?whole(N(ev(a[1]))):1;return isE(n)?n:n<0?VA:left?t.slice(0,n):n?t.slice(-n):'';};
const part=(a,k)=>{if(a.length!==1)return VA;let n=N(ev(a[0]));if(isE(n))return n;n=fl(n);return n<61||n>2958465?NU:civil(n-25569)[k];};
const F={SUM:a=>agg(a,xs=>fin(sm(xs))),AVERAGE:a=>agg(a,xs=>xs.length?fin(sm(xs)/xs.length):DV),
MIN:a=>agg(a,xs=>xs.length?Math.min(...xs):0),MAX:a=>agg(a,xs=>xs.length?Math.max(...xs):0),
COUNT:a=>{let n=0;for(const x of a){const q=dim(x);
if(q){for(const v of cellsOf(q))if(typeof v==='number')n++;continue;}
const v=ev(x);if(v!==null&&!isE(v)&&(typeof v!=='string'||!isE(N(v))))n++;}return n;},
IF:a=>{if(!cnt(a,2,3))return VA;const c=co(ev(a[0]),2);return isE(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{if(!cnt(a,3,4))return VA;const s=lk(a);if(isE(s))return s;const[v,q]=s;
const col=whole(N(ev(a[2])));if(isE(col))return col;
const ap=a.length===4?co(ev(a[3]),2):true;if(isE(ap))return ap;
if(col<1)return VA;if(col>q[3]-q[1]+1)return RE;
const k=lookup(v,cellsOf([0,q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?NA:get(q[1]+col-1,q[2]+k);},
INDEX:a=>{if(!cnt(a,2,3))return VA;const q=dim(a[0]);if(!q)return VA;
let row=whole(N(ev(a[1])));if(isE(row))return row;let col=1;
if(a.length===3){col=whole(N(ev(a[2])));if(isE(col))return col;}
else if(q[2]===q[4]&&q[3]>q[1])col=row,row=1;
if(row<1||col<1)return VA;if(row>q[4]-q[2]+1||col>q[3]-q[1]+1)return RE;return get(q[1]+col-1,q[2]+row-1);},
MATCH:a=>{if(!cnt(a,2,3))return VA;const s=lk(a);if(isE(s))return s;const[v,q]=s;let t=1;
if(a.length===3){t=whole(N(ev(a[2])));if(isE(t))return t;t=Math.sign(t);}
if(q[2]!==q[4]&&q[1]!==q[3])return NA;const k=lookup(v,cellsOf(q),t);return k<0?NA:k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=dim(x);
for(const v of q?cellsOf(q):[ev(x)]){const t=T(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(a.length!==1)return VA;const t=T(ev(a[0]));return isE(t)?t:t.length;},
DATE:a=>{if(!cnt(a,3,3))return VA;const p=a.map(x=>whole(N(ev(x)))),e=p.find(isE);if(e)return e;
if(p[0]<1900||p[0]>9999)return NU;const ms=p[0]*12+p[1]-1,yy=fl(ms/12),mm=ms%12+1;let y=yy-(mm<=2?1:0);
const er=fl(y/400),o=y-er*400,se=er*146097+o*365+fl(o/4)-fl(o/100)+fl((153*(mm+(mm>2?-3:9))+2)/5)+p[2]-693900;
return se<61||se>2958465?NU:se;},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function ev(n){const k=n[0];
if(k==='l')return n[1];if(k==='g')return n[5]?get(n[1],n[2]):VA;
if(k==='n'){if(n[1]==='+')return ev(n[2]);const x=N(ev(n[2]));return isE(x)?x:-x;}
if(k==='f'){const f=F[n[1]];return f?f(n[2]):NM;}
const op=n[1],a=ev(n[2]),b=ev(n[3]);
if(op==='&'){const s=T(a);if(isE(s))return s;const t=T(b);return isE(t)?t:s+t;}
if('=<>'.includes(op[0])){if(isE(a))return a;if(isE(b))return b;const o=ord(a,b);
return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];}
const x=N(a);if(isE(x))return x;const y=N(b);if(isE(y))return y;
const r={'+':x+y,'-':x-y,'*':x*y}[op];if(r!==undefined)return fin(r);
if(op==='/')return y===0?DV:fin(x/y);
if(x===0&&(y===0||y<0))return y===0?NU:DV;const p=Math.pow(x,y);return Number.isNaN(p)?NU:fin(p);}
const fmt=v=>isE(v)?v.e:typeof v==='string'?JSON.stringify(v):typeof v==='number'?String(v):v?'TRUE':'FALSE';
return forms.map(f=>f.ref+'\t'+fmt(get(f.c,f.r))+'\n').join('');}
for(const id of fs.readdirSync(I))fs.mkdirSync(O+'/'+id,{recursive:true}),fs.writeFileSync(O+'/'+id+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
