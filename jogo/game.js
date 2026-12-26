{
"use strict";
const $=i=>document.getElementById(i),W=32,H=30,{C,pose,T8,t16,x2,FONT,IC}=window.DuoArt;
const rnd=n=>Math.floor(Math.random()*n),one=a=>a[rnd(a.length)],pad2=n=>String(n).padStart(2,"0"),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ---------- tela ---------- */
let buf=new Uint8Array(W*H);
const px=(x,y,v=1)=>{x|=0;y|=0;if(x>=0&&x<W&&y>=0&&y<H)buf[y*W+x]=v};
const blit=(a,x,y,flip,v=1)=>a.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[flip?r.length-1-i:i]==="#")px(x+i,y+j,v)});
const t8=(n,x,y,v)=>blit(T8[n],x,y,0,v);
const tw=s=>{let w=0;for(const c of String(s))w+=c===" "?2:(FONT[c]||FONT["?"]).split("|")[0].length+1;return w-1};
const text=(s,x,y,v=1)=>{for(const c of String(s)){if(c===" "){x+=2;continue}const g=(FONT[c]||FONT["?"]).split("|");blit(g,x,y,0,v);x+=g[0].length+1}return x};
/* o que não cabe no visor passa devagar, da direita para a esquerda */
const ctext=(s,y,v)=>{const w=tw(s);return text(s,w>W?3-Math.max(0,Math.floor(T/130)%(w+14)-6):Math.max(0,Math.floor((W-w+1)/2)),y,v)};
const box=(x,y,w,h,v=1)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,v)};
const frame=(x,y,w,h)=>{for(let i=0;i<w;i++){px(x+i,y);px(x+i,y+h-1)}for(let j=0;j<h;j++){px(x,y+j);px(x+w-1,y+j)}};
const chk=(x,y,w,h,o=0)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if((x+i+y+j+o)%2)px(x+i,y+j)};
const pet=(id,ex,f,x,y,flip)=>blit(pose(id,ex,f),x,y,flip);
/* ---------- som: melodias próprias ---------- */
let ac,osc,gain;
function wake(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();gain=ac.createGain();gain.gain.value=0;gain.connect(ac.destination);osc=ac.createOscillator();osc.type="square";osc.connect(gain);osc.start()}if(ac.state==="suspended")ac.resume().catch(()=>{})}
function tune(ns){if(!ac||!S.sound)return;const v=ui.mode==="praca"?Math.min(.1,.05*PZ.SOM.nivel("efe")):.05;let t=ac.currentTime+.01;gain.gain.cancelScheduledValues(0);gain.gain.setValueAtTime(0,t);for(const[f,ms]of ns){if(f)osc.frequency.setValueAtTime(f,t);gain.gain.setValueAtTime(f?v:0,t);t+=ms/1000}gain.gain.setValueAtTime(0,t)}
const hush=()=>{if(ac){gain.gain.cancelScheduledValues(0);gain.gain.setValueAtTime(0,ac.currentTime)}};
const rep=(n,a)=>Array.from({length:n},()=>a).flat();
const SOM={key:[[1700,60]],no:[[520,220]],start:[[1200,160],[1700,340]],call:rep(4,[[1500,110],[0,50],[1900,110],[0,50],[2300,170],[0,260]]),good:[[1300,90],[1600,90],[2000,90],[2600,220]],bad:[[800,180],[0,60],[600,320]],coin:[[1900,70],[2500,140]],evo:rep(5,[[1100,90],[1500,90],[1300,90],[1800,120]]),wed:[[1300,240],[1600,240],[2000,240],[1600,240],[2200,240],[2600,600]],link:rep(3,[[1500,90],[2100,90],[0,120]]),song:[[1200,200],[1500,200],[1350,200],[1700,200],[1500,200],[2000,400],[1700,200],[1500,200],[1200,400]],end:[[1000,500],[800,500],[600,900]],cuckoo:rep(2,[[1500,180],[1200,260],[0,200]])};
/* ---------- catálogo ---------- */
/* id, nome na tela, preço */
const FOOD={};`pear PEAR 70|milk MILK 80|juice JUICE 80|fries FRIES 80|corn CORN 80|cherry CHERRIES 90|fish FISH 90|popcorn POPCORN 90|cheese CHEESE 100|noodles NOODLES 100|corndog CORN_DOG 100|donut DONUT 110|sausage SAUSAGE 110|puff CREAM_PUFF 120|cupcake CUPCAKE 120|icebar ICE_CREAM 120|soda SODA 120|parfait PARFAIT 130|bananas BANANAS 130|energy ENERGY_DRINK 130|pizza PIZZA 140|pineapple PINE_APPLE 140|cheesecake CHEESE_CAKE 150|applepie APPLE_PIE 150|hotdog HOT_DOG 150|taco TACO 150|cookie COOKIE 150|sandwich SAND_WICH 160|grapes GRAPES 160|bowl BEEF_BOWL 180|skewer SKEWER 180|burger BURGER 180|omelet OMELET 200|pasta PASTA 200|drum1 DRUM_STICK 200|melon MELON 500|yogurt YOGURT 550|cake WHOLE_CAKE 600|turkey TURKEY 600|steak STEAK 800|heartch CHOCO_HEART 150|chicken FRIED_CHICKEN 0|lolly LOLLI-_POP 0|candy CANDY 0|crepe CREPE 0|waffle WAFFLE 0|choco CHOCO_BAR 0`.split("|").forEach(s=>{const[i,n,p]=s.split(" ");FOOD[i]={n:n.split("_"),p:+p}});
const SNK=new Set("cherry popcorn donut puff cupcake icebar soda parfait bananas pineapple cheesecake applepie choco cookie grapes melon yogurt cake heartch juice milk pear lolly candy crepe waffle".split(" "));
const BASE={bread:["BREAD"],pudding:["PUDDING"],cereal:["CEREAL"],cone:["CONE"],scone:["SCONE"],apple:["APPLE"],sushi:["SUSHI"],tart:["TART"]};
const fname=i=>(FOOD[i]?.n||BASE[i]||["?"]);
const ITEM={};`plant PLANT 80 1|shovel SHOVEL 80 0|makeup MAKE_UP 80 0|darts DARTS 100 1|pencil PENCIL 110 1|ball BALL 200 0|chest CHEST 200 1|rod FISHING_ROD 400 0|bow BOW 500 0|umbrella UM-_BRELLA 500 0|record RECORD 500 0|weights WEIGHTS 600 0|tie TIE 700 0|cap CAP 700 0|lamp LAMP 700 0|blocks BLOCKS 800 0|shades SUN_GLASSES 800 0|car RC_CAR 1000 0|wig WIG 1000 0|wings WINGS 1000 0|shirt SHIRT 1000 0|robot ROBOT 1400 0|doll DOLL 1400 0|radio RADIO 1400 0|music MUSIC 1500 0|toycar TOY_CAR 1500 0|drum DRUM 1600 0|skates SKATES 1800 0|trumpet TRUMPET 1800 0|shoes SHOES 1900 0|tCL TICKET_CHILE 2200 1|tHI TICKET_HAWAII 2200 1|tAU TICKET_AUSTRAL. 4400 1|tCN TICKET_CHINA 5000 1|tCH TICKET_SWISS 5800 1|mirror MIRROR 3000 0|gramo GRAMO-_PHONE 5000 0|throne THRONE 5500 0|tv TV 2500 0|gel HAIR_GEL 400 0|cat CAT_SUIT 2500 0|car2 RC_CAR2 2800 0|potion LOVE_POTION 3000 1|cuckoo CUCKOO_CLOCK 4000 0|owl OWL_SUIT 0 0|royal ROYAL_SUIT 0 0|mystery !! 0 0|pen PEN 0 0`.split("|").forEach(s=>{const[i,n,p,u]=s.split(" ");ITEM[i]={n:n.split("_"),p:+p,once:+u,art:i[0]==="t"&&i.length===3&&i[1]<"a"?"ticket":i==="car2"?"car":i}});
const CODE={ACBBBACC:["i","gel"],ABBAACBA:["f","cake"],BCABACBC:["f","steak"],CACABABC:["i","cat"],AABBCACB:["i","car2"],BCBCCABA:["i","potion"],CBACCABC:["i","cuckoo"]};
/* 32 lembranças */
const SOUV="passport key key map book tv medal phone bike skis palm surf panda maracas ring wings royal board balloon cap teddy gold record shoes poster poster poster ribbon mic suit trophy poster".split(" ").map(a=>[0,a]);
const TRIP={tCL:13,tHI:10,tAU:11,tCN:12,tCH:9},SITE=[0,1,2,3,4,5,6,17,18,19,20,21,22,23,24,25,26,27,28,29,30];
/* ---------- regras por fase ---------- */
const RT={kid:[45,50,.4],SA:[60,60,.35],SB:[60,60,.35],NA:[60,45,.35],NB:[60,45,.35],serio:[80,100,.2],normal:[75,90,.3],travesso:[60,75,.3],fragil:[75,80,.3],teimoso:[60,50,.4],secret:[75,45,.4],elder:[80,110,.4],baby:[12,14,0]};
const ZZ={goodA:[9,20],goodB:[9,20],first:[8,20],badA:[8,20],badB:[8,20],SA:[9,20],SB:[9,20],NA:[10,21],NB:[10,21],serio:[8,21],normal:[9,22],travesso:[8,22],fragil:[9,21],teimoso:[10,22.25],secret:[10,22.25],elder:[7,20]};
const LEN={baby:60,kid:1440,teen:4320,adult:10080},MINW={baby:5,kid:10,teen:20,adult:30,elder:20,secret:30};
const DEF={baby:["bread","pudding"],kid:["bread","pudding"],teen:["cereal","cone"],adult:["scone","apple"],elder:["sushi","tart"],secret:["scone","apple"]};
const FK=Object.keys(FOOD),cast=f=>Object.values(C).filter(f);
const nowLocal=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours(),d.getMinutes(),d.getSeconds())};
const fresh=()=>({v:1,r2:1,st:"off",t:nowLocal(),ms:0,sound:true,h24:false,paused:false,owner:"",bd:[1,1],pts:0,don:0,king:0,foods:{},items:{},souv:{},friends:{},hist:[],par:[],gen:1,codes:{},potion:false,gift:null,P:null,egg:1,log:[],at:0,id:"d"+Math.random().toString(36).slice(2,10),cur:{},pass:"",luck:3,grp:"first",g:null});
let S=fresh(),snap=null;
const D=()=>new Date(S.t),hm=()=>{const d=D();return d.getUTCHours()*60+d.getUTCMinutes()},md=()=>{const d=D();return(d.getUTCMonth()+1)*100+d.getUTCDate()};
const stg=()=>C[S.P.f].st,grp=()=>{const c=C[S.P.f];return c.st==="adult"||c.st==="teen"||c.st==="kid"?c.grp:c.st},rate=()=>RT[C[S.P.f].st==="kid"?"kid":grp()];
const note=t=>{const d=D();S.log.push(`${pad2(d.getUTCDate())}/${pad2(d.getUTCMonth()+1)} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())} ${t}`);if(S.log.length>40)S.log.shift()};
const zz=()=>ZZ[grp()],bedAt=(m=hm())=>{const z=zz();return z&&(m>=z[1]*60||m<z[0]*60)},yawn=()=>{const z=zz();return z&&grp()!=="elder"&&!bedAt()&&hm()>=z[1]*60-30};
let bulk=false,evq=[];const ev=(n,d)=>{evq.push([n,d]);if(evq.length>40)evq.shift()};
const born=(f,o={})=>({f,g:S.g||one(["M","F"]),name:"",hu:0,ha:0,tr:0,wt:5,m:0,age:0,ageM:0,ph:0,me:0,ills:0,sick:0,tooth:0,sickM:0,poop:0,pre:0,loss:0,fT:5,gT:6,trT:180,trK:0,call:{},sleep:false,light:true,lit:0,litE:false,nap:0,sn:0,sd:0,emp:0,luck:S.luck,adG:"",single:0,...o});
const saveSnap=()=>{const{log,...o}=S;snap=JSON.stringify(o);try{localStorage.setItem(KEY+"-snap",snap)}catch{}};
function enter(f){const p=S.P,s=C[f].st;p.f=f;p.m=0;p.ph=p.me=0;p.ills=0;p.wt=Math.max(p.wt,MINW[s]);p.fT=rate()[0];p.gT=rate()[1];if(s==="adult"){p.adG=C[f].grp;p.single=0}if(!bulk)saveSnap()}
const parity=()=>S.gen%2;
function nextForm(){const p=S.P,{ph,me}=p,c=C[p.f],mn=Math.min(ph,me),mx=Math.max(ph,me),pick=(st,g)=>one(cast(x=>x.st===st&&x.grp===g&&x.par===parity())).id;
 if(c.st==="baby")return S.grp==="first"?"k1":cast(x=>x.st==="kid"&&x.grp===S.grp&&x.par===parity())[0].id;
 if(c.st==="kid"){const g=c.grp;return pick("teen",g==="first"?(mx<=1?"SA":mx<=2?"SB":"NA"):g==="goodA"?(mn<3?"SA":"SB"):g==="goodB"?(mn<3?"SB":"NA"):g==="badA"?(mn<4?"NA":"NB"):"NB")}
 if(c.st==="teen"){const s=c.grp[0]==="S",k=s?3:2,z=k-1;
  if(c.grp==="SA"&&mx<=1||c.grp==="SB"&&me<=1&&ph===0||c.grp==="NA"&&mx===0)return pick("adult","serio");
  if(me>=k&&ph>=k)return pick("adult","teimoso");if(me>=k&&ph<=z)return pick("adult","travesso");if(ph>=k&&me<=z)return pick("adult","fragil");return pick("adult","normal")}
 if(c.st==="adult")return p.g==="M"?"oM":"oF"}
function sicken(why){const p=S.P;if(p.sick)return;p.sick=1+rnd(2);p.sickM=0;p.ills++;p.call.sick=0;note("Adoeceu ("+why+")");if(p.ills>=4)return die("4 doenças na mesma fase");ev("call")}
function err(k,t){const p=S.P;if(p.f==="bbM"||p.f==="bbF")return;p[k]++;note((k==="ph"?"Erro físico: ":"Erro mental: ")+t);if(stg()==="elder"&&p.ph+p.me>=5)return die("velhice");if(Math.random()<rate()[2])sicken("depois do erro")}
function die(why){if(S.st!=="on")return;const p=S.P;S.st="dying";S.dy=20;S.why=why;S.hist.unshift({f:p.f,n:p.name,a:p.age});S.hist.length=Math.min(3,S.hist.length);note("Morreu: "+why);ev("die")}
const calling=()=>S.P&&S.st==="on"&&Object.keys(S.P.call).length>0;
function minute(){
 if(S.st==="egg"){if(--S.egg<=0){S.st="name";S.g=S.g||one(["M","F"]);S.P=born(S.g==="M"?"bbM":"bbF");note("Nasceu");ev("born")}return}
 if(S.fam){const F=S.fam;F.m++;if(F.sick)F.sickM++;else if([40,520,1010].includes(F.m)&&!F.sick){F.sick=1;note("Bebê doente");ev("call")}
  if(F.m>=1440&&hm()===0)leave();return}
 if(S.st!=="on")return;
 const p=S.P,s=stg(),bb=s==="baby",m=hm();
 if(++p.ageM>=1440){p.ageM=0;p.age=Math.min(99,p.age+1)}
 if(++p.m>=LEN[s]&&!p.sleep){const f=nextForm(),o=p.f;enter(f);note("Virou "+C[f].n);ev("evo",o);return}
 if(p.sleep){
  if(bedAt(m))p.early=0;if(bb?--p.nap<=0:!bedAt(m)&&!p.early){p.sleep=false;p.light=true;p.call={...p.call};delete p.call.light;p.lit=0;note("Acordou");if(!bulk)saveSnap();ev("poke");return}
  if(p.light&&!bb&&!p.litE&&++p.lit>=60){p.litE=true;delete p.call.light;err("me","luz acesa")}
  return}
 if(bb?p.m===30:bedAt(m)){p.sleep=true;p.lit=0;p.litE=false;p.nap=5;p.pre=0;delete p.call.scold;delete p.call.praise;note("Dormiu");if(p.light&&!bb){p.call.light=0;ev("call")}else ev("poke");return}
 if(!bb&&m===zz()[1]*60-30)ev("yawn");
 for(const k in p.call){if(k==="light")continue;if(++p.call[k]>=15){delete p.call[k];const T={hu:["ph","fome"],scold:["ph","chamada sem motivo"],sick:["ph","doença"],ha:["me","tristeza"],praise:["me","queria elogio"]}[k];err(...T);if(S.st!=="on")return}}
 p.emp=p.hu?0:p.emp+1;if(p.emp>=720&&!bb)return die("12 horas com fome");
 if(p.sick||p.tooth){if(++p.sickM>=720&&!bb)return die("12 horas doente")}
 if(bb&&p.m===40&&!p.sick){p.sick=1;p.sickM=0;p.call.sick=0;note("Bebê doente");ev("call")}
 const today=Math.floor(S.t/864e5);if(p.sd!==today){p.sd=today;p.sn=0}
 if(--p.fT<=0){p.fT=rate()[0];if(p.hu>0){p.hu--;if(++p.loss>=2){p.loss=0;p.pre=10;ev("rest")}}if(p.hu===0&&p.call.hu==null){p.call.hu=0;note("Chamou: fome");ev("call")}}
 if(--p.gT<=0){p.gT=rate()[1];if(p.ha>0)p.ha--;if(p.ha===0&&p.call.ha==null){p.call.ha=0;note("Chamou: tristeza");ev("call")}}
 if(p.pre>0&&--p.pre===0){p.poop=Math.min(8,p.poop+1);note("Fez cocô");ev("poke");if(p.poop===8&&!p.sick){sicken("sujeira");if(S.st!=="on")return}}
 if((s==="kid"||s==="teen")&&--p.trT<=0){p.trT=180;const k=p.trK++%2?"praise":"scold";p.call[k]=0;note(k==="scold"?"Chamou sem motivo":"Quer elogio");ev("call")}
 if(s==="adult"&&!S.mm&&p.m>=4320&&[630,900,1140].includes(m)&&!p.sick){S.mm=10;note("Casamenteira chegou");ev("mm")}
 if(S.mm&&--S.mm<=0){S.mm=0;note("Casamenteira foi embora");ev("poke")}
 const q=dateScene();if(q)ev("date",q)}
function dateScene(){const m=hm(),d=md(),n=[690,840,990].includes(m);if(d===101&&m===0)return"year";if(d===1224&&m===1350)return"eve";if(d>=408&&d<=410&&m===990)return"easter";if(!n)return;if(d===S.bd[0]*100+S.bd[1])return"birth";if(d>=201&&d<=229)return"winter";if(d>=815&&d<=908)return"school";if(d===1031)return"hall";if(d>=1118&&d<=1126)return"thanks";if(d>=1130||d<=0)if(d<=1225)return"xmas"}
function heal(){for(const k of["hu","ha"])if(S.P[k])delete S.P.call[k]}
/* casamento e nova geração */
const MIX=(a,b)=>{const[x,y]=[a,b].map(g=>["serio","normal","travesso","fragil","teimoso"].indexOf(g)).sort((a,b)=>a-b);if(x===0)return y<=1?"goodA":"goodB";if(x===1)return y<=2?"goodB":"badA";if(x===2)return y<=3?"badA":"badB";return"badB"};
const LUCK=(a,b)=>{const[x,y]=[Math.max(a,b),Math.min(a,b)];return{11:2,21:2,22:2,31:2,32:3,33:3,41:3,42:3,51:3,43:4,52:4,53:4,44:5,54:5,55:5}[x*10+y]||2};
function marry(mate,arr){const p=S.P,el=stg()==="elder"&&C[mate.f].st==="elder";S.par.unshift({f:p.f,n:p.name,m:mate.f,mn:mate.n||""});S.par.length=Math.min(3,S.par.length);S.mm=0;
 S.next={g:el?"M":one(["M","F"]),luck:arr?1:LUCK(p.luck,mate.luck||3),grp:MIX(p.adG||"normal",C[mate.f].grp||mate.ad||"normal"),x:el};S.fam={m:0,sick:0,sickM:0,done:0};p.call={};p.sick=p.tooth=0;p.poop=0;note("Casou com "+(mate.n||C[mate.f].n));if(!bulk)saveSnap();save()}
function leave(){const n=S.next;S.fam=null;S.souv[7]=1;if(S.gen>1)S.souv[8]=S.souv[31]=1;S.gen=Math.min(99,S.gen+1);S.g=n.g;S.luck=n.luck;S.grp=n.grp;S.next=null;S.P=born(n.x?"x":n.g==="M"?"bbM":"bbF",n.x?{wt:30,hu:3,ha:3}:{});S.st="name";note("Geração "+S.gen);ev("newgen")}
/* tempo */
const running=()=>!["off","dead","set"].includes(S.st)&&ui.mode!=="set";
function advance(ms){S.ms+=ms;while(S.ms>=1000){if(S.ms>=60000&&S.t%60000===0){S.ms-=60000;S.t+=60000;if(S.st==="dying"&&(S.dy-=60)<=0)gone();if(!S.paused)minute();continue}
 S.ms-=1000;S.t+=1000;if(S.st==="dying"&&--S.dy<=0)gone();if(S.t%60000===0&&!S.paused)minute()}}
const gone=()=>{if(S.st==="dying"){S.st="dead";ev("dead")}};
/* loja: 4 produtos por turno, trocam à meia-noite, 15h e 19h */
function shop(){const d=D(),slot=hm()>=1140?2:hm()>=900?1:0;let h=(Math.floor(S.t/864e5)*3+slot)*2654435761>>>0;const r=n=>{h=(h*1664525+1013904223)>>>0;return Math.floor(h/4294967296*n)};
 const IK=Object.keys(ITEM).filter(i=>ITEM[i].p&&!["gel","cat","car2","potion","cuckoo"].includes(i)),fk=FK.filter(i=>FOOD[i].p&&!["steak","heartch","cookie","noodles","turkey","yogurt","cake"].includes(i)),o=[["i",IK[r(IK.length)]],["f",fk[r(fk.length)]],["f",fk[r(fk.length)]],["f",fk[r(fk.length)]]];
 for(let j=2;j<4;j++)while(o.slice(1,j).some(q=>q[1]===o[j][1]))o[j]=["f",fk[r(fk.length)]];const m=md(),sp=m===214||m===1114?"heartch":m===312||m===1014?"cookie":m===314||m===514?"noodles":m>=1223&&m<=1225?"turkey":m===S.bd[0]*100+S.bd[1]?"yogurt":null;if(sp)o[3]=["f",sp];if(m===1223||m===1224)o[2]=["f","cake"];return o}
const cat=(k,i)=>k==="f"?{n:FOOD[i].n,p:FOOD[i].p,art:i}:ITEM[i],cnt=o=>Object.values(o).reduce((a,b)=>a+b,0);
function give(k,i){const o=k==="f"?S.foods:S.items;if(cnt(o)>=(k==="f"?15:30))return false;o[i]=(o[i]||0)+1;return true}
const take=(k,i)=>{const o=k==="f"?S.foods:S.items;if(--o[i]<=0)delete o[i]};
/* ---------- cenas ---------- */
let D3=null,ui={mode:"main",ic:0},sc=null,queue=[],idle=0,T=performance.now();
const go=(mode,o={})=>{ui=Object.assign({mode,ic:mode==="main"?0:ui.ic},o);idle=T;hush();if(mode==="name")setTimeout(escreveNome,350)};
const home=()=>go("main");
const play=(dur,draw,o={})=>{sc=Object.assign({dur,draw,t0:T,skip:true},o);if(o.snd)tune(o.snd)};
const seq=(l,end)=>{const a=l.slice(),n=()=>{const s=a.shift();if(!s)return end&&end();play(s[0],s[1],{skip:s[2]?.skip??true,snd:s[2]?.snd,end:()=>{s[2]?.done?.();n()}})};n()};
const k5=t=>Math.floor(t/500)%2,me=()=>S.P.f;
const joy=(end,snd=SOM.good)=>play(2500,t=>{const f=k5(t);pet(me(),f?"joy":"open",0,8,14-(f?4:0));t8("sun",24,f?0:1);if(!f)t8("note",0,3)},{end,snd});
const sulk=(end,ms=3500,snd=SOM.bad)=>play(ms,t=>{const f=k5(t);pet(me(),"mad",f,8,14);t8(f?"anger":"cloud",24,1)},{end,snd});
const nope=(end,ms=2500)=>play(ms,t=>{const f=k5(t);pet(me(),"mad",0,f?7:9,14,f)},{end,snd:SOM.no});
const card=(a,x,y)=>blit(t16(a),x,y);
const names=(n,y=19)=>n.length>1?(ctext(n[0],y-1),ctext(n[1],y+5)):ctext(n[0],y+3);
const eat=(a,end)=>play(4000,t=>{const k=Math.floor(t/500),b=clamp(Math.floor((k-1)/2),0,3),g=t16(a).map((r,i)=>r.slice(0,16-b*5)+".".repeat(b*5));if(b<3)blit(g,b,14-(k?0:8));pet(me(),k%2&&k>1?"open":"ok",k%2,16,14)},{end});
const swirl=()=>chk(0,0,W,H,0);
const evolve=o=>seq([[1500,t=>pet(o,k5(t)?"ok":"zz",k5(t),8,14)],[1200,t=>{pet(o,"ok",0,8,14);chk(0,H-Math.floor(t/40),W,30,Math.floor(t/150))}],[1500,t=>{if(Math.floor(t/250)%2)pet(me(),"ok",0,8,14);chk(0,0,W,Math.max(0,30-Math.floor(t/50)))}],[3500,t=>{pet(me(),k5(t)?"joy":"open",0,8,14-(k5(t)?3:0));t8("star",k5(t)?1:0,2);t8("star",k5(t)?24:23,2)}]].map((s,i)=>i?s:[...s,{snd:SOM.evo}]),home);
const eggA=DuoArt.rows(`......## ....##.. ...#.... ..#....# ..#...## .#....## .#.##... #..##... #....... #......# #.....## .#.##..# .#.##... ..#..... ...##... .....###`).map(DuoArt.mir);
const born0=()=>seq([[1500,t=>blit(eggA,8+Math.floor(t/120)%2,12),{skip:false,snd:SOM.start}],[1200,t=>{blit(eggA,8,12);for(let x=9;x<23;x++)px(x,20+(x+Math.floor(t/200))%2,k5(t))},{skip:false}],[2500,t=>{pet(me(),"joy",k5(t),8,14);blit(eggA.slice(11),8,25)},{skip:false,snd:SOM.good}],[2500,()=>{ctext("GENDER",4);ctext(S.P.g==="M"?"BOY":"GIRL",11);pet(me(),"ok",0,8,14)}]],askName);
const askName=()=>go("name",{title:"NAME",t:"p",cb(){S.st="on";note("Nome: "+S.P.name);save();home();if(calling())tune(SOM.call)}});
/* ---------- menus ---------- */
const menu=(o,pick,back=home,x={})=>go("menu",{ic:ui.ic,o,cur:x.key?Math.min(S.cur[x.key]||0,o.length-1):x.cur||0,pick,back,...x});
const ask=(l,yes,no=home)=>menu(["YES","NO"],i=>i?no():yes(),no,{title:l,cur:1});
const pages=(n,draw,o={})=>go("pages",{ic:ui.ic,n,i:0,draw,back:home,...o});
const msg=(l,end=home,ms=1800,snd=SOM.no)=>play(ms,()=>{const y=Math.floor((30-l.length*7)/2);l.forEach((s,i)=>ctext(s,y+i*7))},{end,snd});
const petsOK=()=>{const p=S.P;return!(p.sick||p.tooth||p.call.scold!=null||p.call.praise!=null)};
const canGo=()=>{const p=S.P;return S.st==="on"&&!!p&&!S.fam&&!S.mm&&!S.paused&&!p.sleep&&p.light&&stg()!=="baby"&&petsOK()&&!calling()&&p.pre<=0&&!yawn()&&!bedAt()};
const podeIr=()=>{const p=S.P;return S.st==="on"&&!!p&&!S.paused&&(!!S.pz?.lar||stg()==="baby"||!!S.fam||!p.sleep&&!bedAt())};
function goOut(solo){if(!(solo?canGo():podeIr())){const p=S.P;hint(S.st!=="on"||!p?"Primeiro cuide do ovo até ele nascer.":S.paused?"Está em pausa. Abra o menu ou aperte A e B juntos.":p.sleep||yawn()||bedAt()?"Está na hora de dormir. Com casa na cidade, ele dorme lá.":"Antes do passeio, veja do que ele precisa.",5000);return tune(SOM.no)}sc=null;go("praca",{ic:0});PZ.enter(solo)}
function openIcon(i){const p=S.P;
 if(S.fam){if(i===7&&S.fam.sick){S.fam.sick=0;return play(2500,t=>{pet(me(),"joy",k5(t),0,14);pet(S.next.g==="M"?"bbM":"bbF","joy",k5(t),16,14)},{end:home,snd:SOM.good})}if(![1,9].includes(i))return nope(home)}
 if(p.sleep&&![1,8,9].includes(i))return tune(SOM.no);
 if(!p.light&&![1,8,9].includes(i))return tune(SOM.no);
 [,status,food,toilet,activity,link,discipline,medicine,lights,notebook][i]()}
function status(){const p=S.P,h=(n,y)=>{for(let i=0;i<4;i++)t8(i<n?"heart":"hollow",i*8,y)};pages(6,i=>{
 if(i===0){text("HUNGRY",1,1);h(Math.min(4,p.hu),7);text("HAPPY",1,16);h(Math.min(4,p.ha),22)}
 if(i===1){ctext("TRAINING",5);frame(0,14,32,9);for(let k=0;k<p.tr;k++)box(2+k*3-(k>4?0:0),16,2,5)}
 if(i===2){text(p.age,1,2);text("YR",20,2);text(p.wt,1,10);text("LB",20,10);text("NAME",1,18);text(p.name,1,25)}
 if(i===3){text("GENDER",1,1);text(p.g==="M"?"BOY":"GIRL",8,8);text("GEN.",1,17);text(S.gen+"G",12,24)}
 if(i===4){ctext("POINT",6);ctext(S.pts+"P",16)}
 if(i===5){text("USER",1,3);text("NAME",1,10);ctext(S.owner||"?",20)}})}
/* efeito de uma comida, igual em casa e na praça */
function feed(f,k,own){const p=S.P;if(k?p.sick||p.tooth:!petsOK()||p.hu>=6)return null;if(own)take("f",f);const lv=FK[(C[p.f].n.length*7+C[p.f].n.charCodeAt(0))%41],ht=FK[(C[p.f].n.length*5+C[p.f].n.charCodeAt(1)*3+1)%41];
 if(k){p.ha=Math.min(5,p.ha+1);p.wt=Math.min(99,p.wt+2);if(["kid","teen"].includes(stg())&&++p.sn>=15&&!p.tooth){p.tooth=1;p.sickM=0;p.call.sick=0;note("Cárie");if(ui.mode==="praca")ev("call")}}else{p.hu=Math.min(6,p.hu+1);p.wt=Math.min(99,p.wt+1)}
 let r=0;const tst=stg()!=="secret";if(own&&tst&&(f===lv||f==="steak")){p.ha=5;r=1}else if(own&&tst&&f===ht){p.ha=0;r=-1}heal();return r}
const wc=()=>{const p=S.P;if(p.pre<=0)return false;p.pre=0;p.ha=Math.min(5,p.ha+2);heal();note("Banheiro a tempo");save();return true};
function food(){menu(["MEAL","SNACK"],k=>{const d=DEF[stg()],l=[k?d[1]:d[0],...Object.keys(S.foods).filter(f=>SNK.has(f)===!!k)];
  pages(l.length,i=>{card(l[i],8,2);text(i+1,28-(i>8?4:0),1);names(fname(l[i]))},{back:food,pick:i=>{const f=l[i],own=i>0;const r=feed(f,k,own);if(r==null)return nope(food);save();eat(f,()=>r>0?joy(food):r<0?sulk(food,2500):food())}})},home,{key:"food"})}
function wash(end){const snap=buf.slice();play(1700,t=>{const k=Math.floor(t/100)*2;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(snap[y*W+x]&&x-k>=0)px(x-k,y);chk(W-k,0,6,H,Math.floor(t/100))},{skip:false,end})}
function toilet(){const p=S.P;home();if(p.pre>0){p.pre=0;p.ha=Math.min(5,p.ha+2);heal();note("Banheiro a tempo");save();return play(2800,t=>{const f=k5(t);frame(9,18,14,3);frame(11,20,10,9);pet(me(),"zz",0,8,3+f);if(f){px(6,8);px(25,6);px(26,10)}},{end:()=>wash(()=>joy(home))})}
 const had=p.poop;draw();p.poop=0;save();wash(()=>had?joy(home):home())}
function lights(){menu(["ON","OFF"],i=>{const p=S.P;p.light=!i;if(p.sleep){if(p.light&&!p.litE)p.call.light=p.call.light??0;else delete p.call.light}else if(i&&yawn()){p.sleep=true;p.lit=0;p.litE=false;p.ha=Math.min(5,p.ha+1);p.early=1;note("Dormiu cedo")}save();home()},home,{cur:S.P.light?0:1})}
function discipline(){menu(["TIME OUT","PRAISE"],i=>{const p=S.P,k=i?"praise":"scold";if(p.call[k]!=null){delete p.call[k];p.tr=Math.min(10,p.tr+1);p.ha=clamp(p.ha+(i?1:-1),0,5);note(i?"Elogio certo":"Castigo certo");save();return i?joy(home):sulk(home)}
  if(!i){p.ha=Math.max(0,p.ha-1);save();return sulk(home)}play(2500,t=>pet(me(),"ok",k5(t),8,14),{end:home})})}
function medicine(){const p=S.P;home();if(!p.sick&&!p.tooth)return nope(home,4000);if(p.sick)p.sick--;else p.tooth=0;const ok=!p.sick&&!p.tooth;if(ok){p.sickM=0;delete p.call.sick;note("Curado")}save();sulk(ok?()=>joy(home):home)}
function notebook(){menu(["FRIEND","PRESENT","POINT","FAMILY"],i=>[friends,present,donate,family][i](),home,{key:"nb"})}
const lvl=(f,op)=>f>90?(op?"hhhh":"ffff"):f>80?(op?"hhff":"ffff"):f>60?"fff":f>20?"ff":"f";
function face(x,y){frame(x,y,7,7);px(x,y,0);px(x+6,y,0);px(x,y+6,0);px(x+6,y+6,0);px(x+2,y+2);px(x+4,y+2);px(x+2,y+4);px(x+3,y+5);px(x+4,y+4)}
/* a mesma lista da cidade: os moradores e os jogadores */
function friends(){menu(["TOWN","PLAYER"],i=>i?players():town(),notebook,{key:"fr"})}
function town(){const l=PZ.AMI.doBolso();if(!l.length)return msg(["NO","FRIENDS","YET"],friends);let v=0;pages(l.length,i=>{const f=l[i];ctext(f.n,1);if(v===2)[...lvl(f.fr,0)].forEach((c,j)=>face(j*8,14));else{pet(f.f,"ok",k5(T),8,v?8:12);if(v===1)ctext(f.g==="M"?"BOY":"GIRL",25)}},{back:friends,pick:()=>{v=(v+1)%3}})}
function players(){const l=PZ.AMI.jogadores().map(a=>[a.id,{n:a.n,f:a.f,g:a.g,fr:a.fr??60}]);if(!l.length)return msg(["NO","FRIENDS","YET"],friends);
 let v=0;const del=i=>ask(["DELETE?"],()=>{delete S.friends[l[i][0]];save();players()},players);
 pages(l.length,i=>{const f=l[i][1];ctext(f.n,1);if(v===2)[...lvl(f.fr,f.g!==S.P.g)].forEach((c,j)=>c==="h"?t8("heart",j*8,14):face(j*8,14));else{if(C[f.f])pet(f.f,"ok",k5(T),8,v?8:12);if(v===1)ctext(f.g==="M"?"BOY":"GIRL",25)}},{back:friends,key:k=>{if(k==="A"&&v&&S.friends[l[ui.i][0]]){del(ui.i);return true}},pick:()=>{v=(v+1)%3}})}
function present(){if(S.gift)return ask(["UNWRAP?"],()=>{const[k,i]=S.gift;if(give(k,i)){S.gift=null;save();notebook()}else msg(["LIST","FULL"],notebook)},notebook);
 menu(["FOOD","ITEM"],k=>{const o=k?S.items:S.foods,l=Object.keys(o);if(!l.length)return msg(["EMPTY"],present);pages(l.length,i=>{const c=cat(k?"i":"f",l[i]);card(c.art,8,2);names(c.n)},{back:present,pick:i=>{const kk=k?"i":"f",it=l[i],fin=w=>ask(["SURE?"],()=>{take(kk,it);if(!w)S.gift=[kk,it];save();w?msg(["BYE BYE"],notebook):play(2000,t=>card("gift",8,8-k5(t)),{end:notebook,snd:SOM.good})},present);menu(["YES","NO"],q=>q?present():fin(0),present,{title:["WRAP?"],alt:()=>menu(["YES","NO"],q=>q?present():fin(1),present,{title:["THROW?"],cur:1}),cur:0})}})},notebook)}
function donate(){pages(2,i=>{ctext(i?"KING":"POINT",6);ctext((i?S.don:S.pts)+"P",15)},{back:notebook,pick:()=>ask(["DONATE?"],()=>go("digits",{title:"HOW MUCH?",n:5,s:[0,0,0,0,0],i:0,back:notebook,cb:s=>{const v=+s.join("");if(!v||v>S.pts)return msg(["SORRY!"],notebook);S.pts-=v;S.don+=v;const K=[[5000,14],[12000,15],[30000,16]];let got=null;K.forEach(([n,id],j)=>{if(S.don>=n&&S.king<=j){S.king=j+1;S.souv[id]=1;got=id}});if(got===16&&!S.items.royal)S.items.royal=1;save();
  play(2600,t=>{card("royal",8,1);ctext("THANKS!",20);if(k5(t))frame(1,17,30,11)},{end:()=>got!=null?play(2500,()=>{card(SOUV[got][1],8,3);ctext("NO."+pad2(got+1),23)},{end:notebook,snd:SOM.good}):notebook(),snd:SOM.good})}}),notebook)})}
function family(){menu(["HISTORY","PARENT"],i=>{const l=i?S.par:S.hist;if(!l.length)return msg(["EMPTY"],family);pages(l.length,j=>{const a=l[j];if(i){pet(a.f,"ok",0,0,1);pet(a.m,"ok",0,16,1,1);t8("heart",12,20)}else{pet(a.f,"zz",0,8,0);text(a.n,1,18);text(a.a+"YR",1,24)}},{back:family})},notebook)}
function activity(){menu(["GAME","ITEM","SHOP","PASS-WORD","SOUVENIR"],i=>[games,items,shopIn,password,souvenirs][i](),home,{key:"act"})}
function souvenirs(){pages(32,i=>{text("NO."+pad2(i+1),7,24);if(S.souv[i])card(SOUV[i][1],8,4);else{frame(8,4,16,16);text("?",14,10)}},{back:activity})}
/* senha do dia */
const daily=()=>{let h=(Math.floor(S.t/864e5)*48271+977)>>>0;return Array.from({length:10},()=>{h=(h*1103515245+12345)>>>0;return Math.floor(h/65536)%10}).join("")};
function password(){go("digits",{ic:4,title:"",n:10,s:Array(10).fill(0),i:0,back:activity,cb:s=>{const v=s.join(""),d=daily();if(v!==d||S.pass===d)return msg(["SORRY!"],activity);S.pass=d;const G=["mystery","pen","chicken","lolly","candy","crepe","waffle","choco"],f=G.find(q=>["mystery","pen"].includes(q)&&!S.items[q])||G[2+(+d[3])%6],k=ITEM[f]?"i":"f",ok=give(k,f),so=SITE.filter(q=>!S.souv[q]),sv=so.length?so[+d[5]%so.length]:-1;if(sv>=0)S.souv[sv]=1;S.pts=Math.min(99999,S.pts+200);save();seq([[2600,()=>{if(ok)card(cat(k,f).art,8,1);ctext("+200P",21)},{snd:SOM.good}],...(sv<0?[]:[[2600,()=>{card(SOUV[sv][1],8,3);ctext("NO."+pad2(sv+1),23)},{snd:SOM.good}]])],activity)}})}
/* loja */
function shopIn(){const o=shop();let taps=[];const v=t=>{frame(1,1,30,17);pet("n5","ok",k5(t),8,3);box(0,18,32,1);chk(0,19,32,11)};
 const inn=()=>pages(4,i=>{const c=cat(...o[i]);text(S.pts+"P",0,0);text(i+1,28,0);card(c.art,8,6);text(c.p+"P",32-tw(c.p+"P"),24)},{ic:4,back:activity,pick:i=>buy(...o[i])});
 pages(1,()=>v(T),{ic:4,back:activity,key:k=>{if(k!=="A"){taps=[];return}taps.push(T);taps=taps.slice(-3);if(taps.length===3&&taps[2]-taps[0]<1200)secret();return true},pick:inn})}
function buy(k,i,free,then=activity){const c=cat(k,i);if(!free&&S.pts<c.p)return play(2200,()=>{pet("n5","mad",0,8,8);ctext("SORRY!",1)},{end:then,snd:SOM.no});if(!give(k,i))return msg(["SORRY!","LIST","FULL"],then);if(!free)S.pts-=c.p;save();play(2400,t=>{card(c.art,8,3-k5(t));names(c.n)},{end:then,snd:SOM.coin})}
function secret(){play(900,()=>{pet("n5","open",0,8,8);t8("spark",0,2);t8("spark",24,2)},{snd:SOM.good,end:()=>go("code",{ic:4,s:""})})}
function useCode(s){const c=CODE[s];if(!c)return msg(["SORRY!"],activity);const used=S.codes[s];S.codes[s]=1;if(!used&&Object.keys(S.codes).length===7&&!S.items.owl)return buy("i","owl",true);buy(c[0],c[1],!used)}
/* itens */
function items(){const l=Object.keys(S.items);if(!l.length)return msg(["NO ITEMS"],activity);pages(l.length,i=>{const c=ITEM[l[i]];card(c.art,8,2);text(i+1,28-(i>8?4:0),1);names(c.n)},{back:activity,pick:i=>use(l[i])})}
const WEAR=new Set("bow tie cap shades wig wings shirt cat owl royal gel makeup shoes".split(" ")),ADULT=new Set("rod weights throne lamp makeup gramo umbrella mirror mystery".split(" "));
function use(i){const p=S.P,c=ITEM[i];if(!petsOK()||ADULT.has(i)&&!["adult","elder","secret"].includes(stg())||c.art==="ticket"&&!["teen","adult","elder","secret"].includes(stg()))return nope(items);
 const plus=n=>{p.ha=Math.min(5,p.ha+n);heal();save()};if(c.once)take("i",i);
 if(i==="potion"){S.potion=true;save();return play(2500,t=>{card("potion",0,12);pet(me(),"joy",k5(t),16,14);t8("heart",20,3-k5(t))},{end:items,snd:SOM.good})}
 if(c.art==="ticket"){const g=["tCL","tHI","tAU","tCN","tCH"].indexOf(i),k=TRIP[i];S.souv[k]=1;plus(2);note("Viajou");return seq([[2500,t=>{card("bag",0,14);pet(me(),"joy",k5(t),16,14)},{snd:SOM.good}],[3500,t=>{const x=Math.floor(t/110);box(x,8,9,3);px(x+9,9);box(x+3,5,2,9);box(x-1,6,2,2);for(let q=0;q<4;q++)box((q*11+40-x)%40-4,20+q%2*3,5,1)}],[3000,()=>{ctext("AWAY",3);card(["mount","palm","shell","fan","snow"][g],8,10)}],[3000,()=>{card(SOUV[k][1],8,3);ctext("NO."+pad2(k+1),23)},{snd:SOM.good}]],items)}
 if(i==="chest"){const r=rnd(3);return play(2000,t=>card("chest",8+Math.floor(t/120)%2,10),{end:()=>{if(r===0){const n=one([100,200,500]);S.pts+=n;save();play(2500,()=>{t8("star",12,4);ctext("+"+n+"P",16)},{end:items,snd:SOM.good})}else if(r===1){const f=one(["pencil","ball","cap","umbrella","plant","record"]);give("i",f);save();play(2500,()=>{card(ITEM[f].art,8,2);names(ITEM[f].n)},{end:items,snd:SOM.good})}else{const f=one(cast(x=>x.st==="adult")).id;p.hu=p.ha=0;p.call.hu=p.call.ha=0;save();play(6000,t=>pet(f,k5(t)?"ok":"open",k5(t),4+Math.floor(t/500)%6,14),{end:()=>{home();tune(SOM.call)},snd:SOM.evo})}}})}
 plus(1);const snd=["radio","gramo","music","trumpet","drum","record"].includes(i)?SOM.song:i==="cuckoo"?SOM.cuckoo:SOM.good;
 play(5000,t=>{const f=k5(t),k=Math.floor(t/250);if(WEAR.has(i)){pet(me(),"joy",f,8,14);const a=T8[c.art],y=["tie","bow","shirt","shoes"].includes(i)?22:["shades"].includes(i)?17:8;blit(a,12,y+(f?1:0))}
  else if(i==="mystery"){if(k<4){card("mystery",8,12)}else{pet(me(),"joy",f,0,14);pet(me(),"joy",1-f,16,14,1)}}
  else if(["car","car2","toycar"].includes(i)){const x=(k*3)%48-12;blit(T8.car,x,22);pet(me(),"joy",f,8,3)}
  else if(i==="ball"||i==="darts"||i==="robot"){const x=14+Math.round(12*Math.sin(t/400));t8(c.art,x,6+Math.abs((k%8)-4)*2);pet(me(),"open",f,0,14)}
  else{card(c.art,0,13-(f?1:0));pet(me(),f?"joy":"ok",f,16,14);if(snd===SOM.song)t8(f?"note":"note2",f?20:12,2)}},{end:items,snd})}
/* ---------- os seis jogos ---------- */
const MINST={get:0,bump:1,flag:2,head:2,mem:3,sprint:3},SR={baby:0,kid:1,teen:2,adult:3,elder:3,secret:3};
function games(){menu(["SACKS","SHOVE","SIGNAL","BALL","ECHO","DASH"],i=>{const g=["get","bump","flag","head","mem","sprint"][i],p=S.P;if(SR[stg()]<MINST[g]||!petsOK()||p.wt<MINW[stg()]+3)return nope(games);
  seq([[1500,t=>{ctext("READY",3);pet(me(),"ok",k5(t),8,14)},{skip:false,snd:SOM.key}],[2000,t=>{ctext("GO!!",3);pet(me(),"joy",0,8,14);for(let q=0;q<4;q++){px(1+q,1+q);px(30-q,1+q)}},{skip:false,snd:SOM.start}]],()=>G[g]())},activity,{key:"game"})}
const run=o=>{go("play",{ic:4,...o,t0:T})};
/* pontos, peso, alegria, alegria cheia, erro que some: a mesma tabela vale no aparelho e no Parque de jogos */
const PREMIO={get(n){const a=SR[stg()],k=a<2?0:a<3?1:2,t=[[3,0,0,0],[21,10,15,20],[36,20,30,40],[51,30,45,60],[66,50,75,100],[85,70,105,140],[100,90,135,180],[1e9,150,225,300]].find(r=>n<r[0]);return[t[k+1],n>=100?3:n>=36?2:1,n>=36?1:0,n>=100,n>=85?"me":null]},
bump(r,wt){const t=[[5,80,160,240,320,400,600,1200,2400],[5,60,120,180,240,300,450,900,1800],[5,40,80,120,160,180,300,600,1200],[5,20,40,60,80,100,150,300,600]][wt>90?3:wt>75?2:wt>50?1:0];return[t[r],r?2:1,r>=4?1:0,r===8,r>=7?"ph":null]},
flag(r){return[[4,8,10,20,30,50,70,100,150,300][r]*(SR[stg()]>2?2:1),1,r>=3?1:0,r===9,r>=8?"me":null]},
head(n){return[n<6?n*4:n<14?30+(n-6)*10:n<19?120+(n-14)*20:n<20?250:400,1,n>=8?1:0,n===20,n===20?"ph":null]},
mem(r){return[r<3?5:r<6?10:r<9?30:r<12?70:r<15?120:r<18?180:r<20?280:400,1,r>=6?1:0,false,null]},
sprint(r){return[[5,10,30,50,70,110,150,220,500][r],r?2:1,r>=4?1:0,false,null]}};
function conta(kind,n,x){const p=S.P,[pts,loss,hap,full,fix]=PREMIO[kind](n,x);p.wt=Math.max(MINW[stg()],p.wt-loss);if(full)p.ha=5;else p.ha=Math.min(5,p.ha+hap);if(fix)p[fix]=Math.max(0,p[fix]-1);heal();S.pts=Math.min(99999,S.pts+pts);save();return pts}
function prize(kind,n,x){const pts=conta(kind,n,x),ok=kind==="get"?n>2:n>0;
 seq([...(kind==="mem"?[[2000,()=>{ctext("OK",3);pet(me(),"mad",0,8,14)},{snd:SOM.bad}]]:[]),[1500,t=>card("bag",8,Math.min(12,Math.floor(t/90)*2-12))],[3000,t=>{card("bag",8,1);if(Math.floor(t/500)%2===0)ctext("+"+pts+"P",20)},{snd:SOM.coin}],[2500,()=>{ctext("POINT",6);ctext(S.pts+"P",15)}],[2500,t=>{ctext(ok?"GOOD":"OK",3);pet(me(),ok?"joy":"mad",0,8,14-(ok&&k5(t)?3:0));if(ok&&k5(t))t8("sun",24,8)},{snd:ok?SOM.good:SOM.bad}]],games)}
const arrow=(d,x,y,fill)=>{const a={L:"...#|..##|.###|####|.###|..##|...#",R:"#...|##..|###.|####|###.|##..|#...",U:"...#...|..###..|.#####.|#######"}[d].split("|");a.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=="#")return;const e=!fill&&a[j-1]?.[i]==="#"&&a[j+1]?.[i]==="#"&&r[i-1]==="#"&&r[i+1]==="#";if(!e)px(x+i,y+j)}))};
const G={
get(){let n=0,col=1,c=rnd(3),st=0,kind="note",last=T,cnt=0;const step=()=>cnt<6?1500:cnt<12?1100:cnt<30?760:cnt<55?600:480;
 const over=()=>prize("get",n);
 run({draw(){const xs=[1,12,23];for(let i=0;i<3;i++)if(i===col){frame(xs[i]-1,23,10,7);box(xs[i],23,8,1,0)}else{frame(xs[i]+1,24,6,6);px(xs[i]+3,23);px(xs[i]+4,23)}t8(kind,xs[c],st*7-5);text(n,c===2?0:32-tw(n),0)},
 tick(){if(T-last>step()){last=T;if(++st>3){const hit=c===col;if(kind==="poop"){if(hit)return over()}else{if(!hit)return over();n=Math.min(100,n+(kind==="note2"?2:1));cnt++;tune([[1900,60]]);if(n>=100)return over()}st=0;c=rnd(3);const r=Math.random();kind=cnt>4&&r<.18?"poop":r<.4?"note2":"note"}}},
 key(k){if(k==="A")col=Math.max(0,col-1);else if(k==="C")col=Math.min(2,col+1)}})},
bump(){let r=0;const wt=S.P.wt;const over=()=>prize("bump",r,wt);
 const round=()=>{const foe=one(cast(x=>x.st==="adult")).id;seq([[5000,t=>{if(t<2000)ctext(r+1+" ROUND",12);else{const x=Math.min(16,Math.floor((t-2000)/110));pet(me(),"ok",0,x-16,14,1);pet(foe,"ok",0,32-x,14)}},{snd:SOM.start}]],()=>{let p=0,t0=T,on=0,sp=900-r*70;run({draw(){pet(me(),"mad",0,0,14);pet(foe,"mad",0,16,14,1);if(!on)ctext("PUSH!",4);else{p=1-Math.abs(((T-t0)/sp)%2-1);frame(0,2,32,7);box(2,4,Math.round(p*28),3)}},tick(){if(T-t0>(on?6000:1500)){if(!on)p=-9;this.end()}},key(k){if(k!=="B")return;if(!on){on=1;t0=T;tune([[1700,50]]);return}this.end()},end(){const need=clamp(.32+r*.085-(wt-40)*.004,.15,.95),ok=p>=need;
   seq([[8000,t=>{const w=ok?1:-1,o=Math.round(w*(t>6200?(t-6200)/110:0)+Math.sin(t/170)*2);pet(me(),"mad",Math.floor(t/200)%2,o,14);pet(foe,"mad",Math.floor(t/200)%2,16+o,14,1)},{snd:SOM.key}],[ok?2200:5000,t=>{ctext(ok?"WIN!":"LOSE...",3);pet(me(),ok?"joy":"mad",k5(t),8,14)},{snd:ok?SOM.good:SOM.bad}]],()=>{if(!ok)return over();if(++r===8)return over();round()})}})})};round()},
flag(){let r=0;const over=()=>prize("flag",r);
 const round=()=>{const list=[];for(let q=0;q<3;q++){if(r>1&&Math.random()<.4)list.push("F");list.push(one(r>0?["A","C","AC"]:["A","C"]))}const swap=list.map(()=>r>1&&Math.random()<.35),fk=list.map(()=>one(["A","C"]));let i=0,t0=T+500,done=false,show=null;const lim=()=>1500-r*110;
  const next=ok=>{if(!ok){tune(SOM.bad);return over()}i++;t0=T+350;done=false;if(i>=list.length){r++;if(r===9)return over();play(2000,t=>{ctext("GOOD",3);pet(me(),"joy",0,8,14-(k5(t)?3:0))},{end:round,snd:SOM.good})}};
  run({draw(){const l=T>=t0?list[i]:null;const fl=(x,dark,sm)=>{const w=sm?4:8,h=sm?3:5;box(x,1,1,h+4);dark?box(x+1,1,w-1,h):frame(x+1,1,w-1,h)};if(l){const v=l==="F"?fk[i]:l,z=swap[i],sm=l==="F";if(v.includes("A"))fl(z?21:3,1,sm);if(v.includes("C"))fl(z?3:21,0,sm)}const u=show&&T-show[1]<300?show[0]:"";pet(me(),u?"joy":"ok",0,8,14);const f=(x,up,fill)=>{box(x,up?10:18,1,10);fill?box(x+1,up?10:18,5,4):frame(x+1,up?10:18,5,4)};f(1,u.includes("A"),1);f(25,u.includes("C"),0);text(r+1,0,24)},
   tick(){if(T<t0)return;if(!this.b&&list[i]){this.b=1;tune(list[i]==="F"?[[2200,30]]:[[1500,90]])}if(T-t0>lim()&&!done){this.b=0;next(list[i]==="F")}},
   key(k){if(T<t0||k==="B")return;const w=list[i];show=[k==="AC"?"AC":k,T];done=true;const ok=w===k;this.b=0;setTimeout(()=>ui.mode==="play"&&next(ok),180)}})};round()},
head(){let n=0,x=1,c=1,t0=T+800,up=false,jump=0;const over=()=>prize("head",n);const dur=()=>Math.max(520,1200-n*38);
 run({draw(){pet(me(),"ok",0,x*8,14-(T-jump<220?4:0));text(n,0,0);const q=(T-t0)/dur();if(T>=t0){const y=up?Math.max(-8,6-Math.floor(q*14)):Math.floor(q*16)-7;t8("ball",(up?this.px:c)*8+4,y)}},px:1,
 tick(){const q=(T-t0)/dur();if(T<t0)return;if(up){if(q>=1){up=false;c=clamp(c+one([-1,0,1]),0,2);t0=T+150}}else if(q>1.12)over()},
 key(k){if(k==="A")x=Math.max(0,x-1);if(k==="C")x=Math.min(2,x+1);if(k==="B"){jump=T;const q=(T-t0)/dur();if(!up&&T>=t0&&q>.55&&x===c){n++;tune([[1800,70]]);if(n>=20)return over();this.px=c;x=1;up=true;t0=T}}}})},
mem(){let r=0;const over=()=>prize("mem",r);const at=(d,i)=>arrow(d,(i%4)*8,1+Math.floor(i/4)*6+(d==="U"?1:0)*1,1);
 const round=()=>{const n=Math.min(8,2+Math.floor(r/3)),l=Array.from({length:n},()=>one(["L","U","R"])),gap=Math.max(420,1000-r*45),t0=T+2000;let you=[],end=0;
  run({draw(){pet(me(),"ok",k5(T),8,14);const q=T-t0;if(q>=0&&q<n*gap+1000)l.forEach((d,i)=>q>=i*gap&&at(d,i));else if(q>=0)you.forEach((d,i)=>at(d,i))},
  tick(){const q=T-t0;const i=Math.floor(q/gap);if(q>=0&&i<n&&this.i!==i){this.i=i;tune([[{L:1200,U:1600,R:2000}[l[i]],120]])}if(end&&T>end){r++;if(r===20)return over();play(1800,t=>{ctext("GOOD",3);pet(me(),"joy",0,8,14-(k5(t)?3:0))},{end:round,snd:SOM.good})}},
  key(k){if(T-t0<n*gap+1000||end||k==="AC")return;const d={A:"L",B:"U",C:"R"}[k];tune([[{L:1200,U:1600,R:2000}[d],90]]);you.push(d);if(d!==l[you.length-1])return over();if(you.length===n)end=T+450}})};round()},
sprint(){let r=0;const over=()=>prize("sprint",r);
 const round=()=>{const foe=one(cast(x=>x.st==="adult")).id;seq([[7000,t=>{if(t<3000)ctext(r+1+" ROUND",12);else{const x=Math.min(16,Math.floor((t-3000)/150));pet(me(),"ok",0,x-16,14,1);pet(foe,"ok",0,32-x,14)}},{snd:SOM.start}],[3000,t=>{blit(pose(me(),"ok",0).slice(2,16),0,0);blit(pose(foe,"ok",0).slice(2,16),0,15);chk(18,0,3,30);for(let i=0;i<=Math.floor(t/1000);i++)box(26,5+i*8,3,3)},{skip:false,snd:SOM.link}]],()=>{let a=0,b=0,t0=T,lk=.85+Math.random()*.3;const DUR=13000,rv=(4.6+r*.42)*(.9+Math.random()*.2);
  run({draw(){const q=(T-t0)/DUR,d=clamp(Math.round((a-b)*1.1),-12,12),f=Math.floor(T/130)%2;blit(pose(me(),"mad",f).slice(2,16),8+d,0,1);blit(pose(foe,"mad",f).slice(2,16),8-d,15,1);const g=Math.floor(T/45)%8;for(let x=-g;x<32;x+=8)box(x,14,4,1);if(q>.9)chk(Math.round(32-(q-.9)*320),0,3,30);if(q>.94){const L=a>=b?1:0;box(0,L*15,32,14,0);blit(pose(L?foe:me(),"zz",0).slice(2,16),Math.max(-14,4-Math.floor((q-.94)*200)),L*15+3,1);for(let i=0;i<3;i++)px(20+i*3,L*15+4+i%2*2)}},
   tick(){const q=(T-t0)/1000;b=q*rv/ (rv)*rv*.36;if(T-t0>DUR){const ok=a>=b;play(5000,t=>{ctext(ok?"WIN!":"LOSE...",3);pet(me(),ok?"joy":"mad",0,8,14-(ok&&k5(t)?3:0))},{snd:ok?SOM.good:SOM.bad,end:()=>{if(!ok)return over();if(++r===8)return over();round()}})}},
   key(k){a+=.36*lk*k.length}})})};round()}};
/* ---------- casamenteira ---------- */
const pretendente=()=>{const L=S.P.luck,g=one(L<=1?["fragil","teimoso"]:L===2?["normal","travesso","fragil"]:L===3?["normal","normal","travesso"]:["serio","normal"]);return one(cast(x=>x.st==="adult"&&x.grp===g)).id};
function matchmaker(){const f=pretendente();
 play(2500,t=>{pet("oF","joy",k5(t),16,14);pet(me(),"open",0,-4,14)},{end:()=>go("menu",{ic:0,o:["YES","NO"],cur:1,love:f,title:["LOVE?"],back:()=>{S.mm=0;home()},pick:i=>{S.mm=0;if(i){save();return home()}wedding({f,n:C[f].n.toUpperCase().slice(0,5),luck:1},true)}}),snd:SOM.good})}
function wedding(m,arr){const f=me();marry(m,arr);seq([[3000,t=>{const x=Math.min(4,Math.floor(t/300));pet(f,"open",0,x-2,14);pet(m.f,"open",0,18-x,14,1)},{snd:SOM.wed}],[3000,t=>{pet(f,"joy",0,1,14);pet(m.f,"joy",0,15,14,1);t8("heart",12,3-k5(t))}],[3000,t=>{buf.fill(1);const k=Math.floor(t/250)%6;for(const[x,y]of[[9,9],[23,14],[14,22]])for(let a=0;a<8;a++)px(x+Math.round(Math.cos(a*.785)*k*1.4),y+Math.round(Math.sin(a*.785)*k*1.4),0)}],[3500,t=>{pet(f,"joy",k5(t),0,14);pet(S.next.g==="M"?"bbM":"bbF","joy",k5(t),16,14);t8("star",13,2)},{snd:SOM.good}]],home)}
/* ---------- conexão ---------- */
const NET={room:null,id:"p"+Math.random().toString(36).slice(2,9),want:null,until:0,peer:null,sid:null,last:0};
const vis=()=>({f:me(),n:S.P.name,g:S.P.g,o:S.id,luck:S.P.luck,ad:S.P.adG,gift:S.gift,day:S.P.m>=1440&&stg()==="adult"||stg()==="elder",tr:S.P.tr});
const clean=o=>{if(!o||typeof o!=="object"||!Object.hasOwn(C,o.f)||!/^[A-Z0-9.]{1,10}$/.test(o.n)||!["M","F"].includes(o.g)||!/^[a-z0-9]{3,20}$/.test(o.o))return null;const gf=Array.isArray(o.gift)&&["f","i"].includes(o.gift[0])&&Object.hasOwn(o.gift[0]==="f"?FOOD:ITEM,o.gift[1])?[o.gift[0],o.gift[1]]:null;return{f:o.f,n:o.n,g:o.g,o:o.o,luck:clamp(+o.luck||1,1,5),ad:Object.hasOwn(RT,o.ad)?o.ad:"normal",gift:gf,day:!!o.day,tr:clamp(+o.tr||0,0,10)}};
function link(){const p=S.P;if(p.sleep||!petsOK()||calling()||S.fam)return tune(SOM.no);menu(["GAME","PRESENT","VISIT","PLAZA"],i=>i===3?goOut():standby(["GAME","PRESENT","VISIT"][i]),home,{key:"link"})}
function standby(kind){NET.want=kind;NET.until=T+45000;NET.sid=null;NET.last=0;go("wait",{ic:5})}
function send(t,d){try{const r=NET.room?.emit(t,d);r?.catch?.(()=>{})}catch{}}
function netTick(){if(ui.mode!=="wait")return;if(T>NET.until){NET.want=null;play(2500,()=>{t8("heart",0,18);t8("heart",25,18);for(let i=0;i<7;i++){px(13+i,18+i);px(19-i,18+i)}ctext("FAIL",4)},{end:home,snd:SOM.bad});return}if(T-NET.last>1100){NET.last=T;send("hi",{id:NET.id,want:NET.want,me:vis()})}}
function onHi(d){if(ui.mode!=="wait"||!NET.want||!d||typeof d!=="object"||d.id===NET.id||typeof d.id!=="string")return;const o=clean(d.me);if(!o)return;if(o.o===S.id){hint("Os dois aparelhos estão com o mesmo bichinho. Em um deles, escolha Aparelho 2, abaixo.",6000);return}if(NET.id<d.id){const sid=Math.random().toString(36).slice(2,10),q=decide(NET.want,vis(),o);const m={sid,to:d.id,a:vis(),...q};for(const w of[0,400,900])setTimeout(()=>send("go",m),w);meet(q,o,true)}}
function onGo(d){if(ui.mode!=="wait"||!d||d.to!==NET.id)return;const o=clean(d.a);if(!o||!["GAME","PRESENT","VISIT","WED"].includes(d.kind))return;meet({kind:d.kind,win:!!d.win,pr:Array.isArray(d.pr)?d.pr.map(x=>String(x)):[],sub:clamp(d.sub|0,0,3)},o,false)}
const GF=()=>{let r=Math.random()*100;for(const[k,c]of[["ball",10],["cake",15],["flower",25],["bigpoop",25],["ghost",15],["skull",10]])if((r-=c)<0)return k;return"flower"},GV={ball:15,cake:10,flower:5,bigpoop:-3,ghost:-5,skull:-10,gift:10};
function decide(kind,a,b){const fr=S.potion?100:(S.friends[b.o]?.fr||0);if(a.g!==b.g&&a.day&&b.day&&(C[a.f].st===C[b.f].st)&&(fr>90||fr>80&&Math.random()<.7))return{kind:"WED",win:true,pr:[],sub:0};
 const pg=x=>x.gift?"gift":x.tr<4&&Math.random()<.35?one(["bigpoop","ghost"]):GF();return{kind,win:Math.random()<.5,pr:[pg(a),pg(b)],sub:rnd(kind==="GAME"?3:4)}}
/* lead: quem decidiu; pr[0] é o presente de quem decidiu */
function meet(q,o,lead){NET.want=null;NET.last=0;home();const p=S.P,win=lead?q.win:!q.win,me0=me(),fr=S.friends[o.o]||(Object.keys(S.friends).length<50?S.friends[o.o]={fr:0}:null);
 const add=v=>{if(fr){fr.fr=S.potion?100:clamp(fr.fr+v,0,100);S.potion=false;fr.n=o.n;fr.g=o.g;fr.f=o.f}save();if(!bulk)saveSnap()};note("Conectou com "+o.n);
 const hello=[[2500,t=>{ctext("CONNECT",3);t8("heart",0,15);t8("heart",25,15);const k=Math.floor(t/200)%4;for(let i=0;i<=k;i++)for(let y=0;y<7;y++)px(9+i*4+(y===0||y===6?0:1),15+y)},{skip:false,snd:SOM.link}],[2500,t=>{pet(me0,"open",k5(t),0,14);pet(o.f,"open",k5(t),Math.max(16,32-Math.floor(t/100)),14,1);ctext(o.n,4)}]];
 const end=()=>{home();if(!fr)msg(["SORRY!","LIST","FULL"])};
 if(q.kind==="WED"){add(5);return seq(hello,()=>wedding({f:o.f,n:o.n,luck:o.luck,ad:o.ad},false))}
 if(q.kind==="GAME"){add(5);p.ha=clamp(p.ha+(win?1:-1),0,5);if(p.ha)delete p.call.ha;const pts=win?50:10;S.pts=Math.min(99999,S.pts+pts);save();
  const show=[t=>{const h=Math.min(5,Math.floor(t/900));for(let i=0;i<h;i++){frame(1,24-i*5,6,5);frame(25,24-i*5-(i===4?0:0),6,5)}pet(me0,"open",k5(t),4,14);pet(o.f,"open",k5(t),14,14,1)},t=>{const w=Math.round(Math.sin(t/300)*2);t8("ball",4+w,22);t8("ball",20-w,22);pet(me0,"open",0,w,7);pet(o.f,"open",0,16-w,7,1)},t=>{const k=Math.floor(t/200);t8("car",(k*2+(win?4:0))%40-8,4);t8("car",(k*2+(win?0:4))%40-8,20);chk(28,0,3,30)},t=>{const r=2+Math.floor(t/700);for(const x of[7,24])for(let a=0;a<24;a++)px(x+Math.cos(a*.26)*r,9+Math.sin(a*.26)*r);pet(me0,"mad",Math.floor(t/200)%2,-1,14);pet(o.f,"mad",Math.floor(t/200)%2,17,14,1)}][q.sub];
  return seq([...hello,[5000,show,{skip:false,snd:SOM.link}],[3200,t=>{if(win){ctext("EXCEL-",1);ctext("LENT!",7)}else ctext("LOSE...",3);pet(me0,win?"joy":"mad",0,8,14-(win&&k5(t)?3:0))},{snd:win?SOM.good:SOM.bad}],[2000,()=>{ctext("+"+pts+"P",12)},{snd:SOM.coin}]],end)}
 if(q.kind==="PRESENT"){const mine=lead?q.pr[1]:q.pr[0],theirs=lead?q.pr[0]:q.pr[1],k=Object.hasOwn(GV,mine)?mine:"flower",v=GV[k];const real=k==="gift"&&o.gift;add(v);if(S.gift&&theirs==="gift")S.gift=null;if(real)give(...real);p.ha=clamp(p.ha+(v>0?1:-1),0,5);if(p.ha)delete p.call.ha;save();const art=real?cat(...real).art:k==="gift"?"flower":k;
  return seq([...hello,[2500,()=>{frame(4,8,24,13);ctext("AWAY",12)}],[2500,t=>{pet(o.f,"ok",k5(t),16,14,1);card("gift",0,14)}],[3000,t=>card(art,8,6-k5(t)),{snd:v>0?SOM.good:SOM.bad}],[2600,t=>{pet(me0,v>0?"joy":"mad",k5(t),8,14);t8(v>0?"sun":"anger",24,1)}]],()=>{if(k==="skull")sicken("presente ruim");end()})}
 add(5);p.ha=Math.min(5,p.ha+1);heal();save();const V=[t=>{const s=Math.round(Math.sin(t/500)*4);for(let x=0;x<32;x++)px(x,26+Math.round((x-16)/16*s));px(15,28);px(16,28);px(14,29);px(17,29);pet(me0,"joy",0,0,10-s);pet(o.f,"joy",0,16,10+s,1)},t=>{const a=t/500;pet(me0,"joy",0,8+Math.round(Math.cos(a)*8),14);pet(o.f,"joy",0,8-Math.round(Math.cos(a)*8),14,1)},t=>{t8("ball",12+Math.round(Math.sin(t/350)*8),4+Math.abs(Math.floor(t/150)%8-4));pet(me0,"open",k5(t),0,14);pet(o.f,"open",k5(t+500),16,14,1)},t=>{pet(me0,"joy",k5(t),0,14);pet(o.f,"joy",k5(t),16,14,1);t8("note",k5(t)*4+4,2);t8("note2",22-k5(t)*4,3)}][q.sub];
 seq([...hello,[7000,V,{snd:SOM.song}],[2500,t=>{pet(me0,"joy",k5(t),8,14);t8("sun",24,1)},{snd:SOM.good}]],end)}
/* ---------- datas ---------- */
const DATE={year:t=>{chk(0,0,32,3);pet(me(),"joy",k5(t),8,14);t8("star",0,5+k5(t));t8("star",24,5+k5(t+500))},winter:t=>{for(let i=0;i<14;i++)px((i*7+Math.floor(t/300))%32,(i*5+Math.floor(t/200))%22);frame(2,20,8,8);frame(3,14,6,6);pet(me(),"open",k5(t),16,14)},easter:t=>{t8("bunny",Math.floor(t/200)%34-9,1);t8("egg",Math.floor(t/200)%34,1);pet(me(),"open",k5(t),8,14)},school:t=>{frame(0,8,14,20);for(let i=0;i<4;i++)box(3,12+i*4,8,1);pet(me(),"ok",k5(t),16,14)},hall:t=>{card("pump",0,14);t8("ghost",16+k5(t)*6,1);pet(me(),"open",k5(t),16,14)},thanks:t=>{card("turkey",0,14);pet(me(),"joy",k5(t),16,14)},xmas:t=>{blit(x2(T8.tree),0,14);t8("star",4,k5(t)?5:6);pet(me(),"joy",k5(t),16,14)},eve:t=>{if(t<3500){pet("oM","ok",k5(t),16-Math.floor(t/500),14,1);t8("cap",20-Math.floor(t/500),7)}else card("gift",16,14);pet(me(),"zz",0,-2,14)},birth:t=>{ctext("HAPPY",3);ctext("BIRTH",11);ctext("DAY",19);if(k5(t))frame(0,0,32,28)}};
/* rotina por grupo */
const DAY={serio:{b:[570,1170],w:1110},normal:{b:[660,1230],w:1170},fragil:{b:[660,1110]},travesso:{w:1230},SA:{w:1110},SB:{w:1110},NA:{w:1170},NB:{w:1170},secret:{w:1170}};
const ALONE={kid:["roll"],SA:["run","dance"],SB:["run","dance"],NA:["run","sing"],NB:["run","sing"],serio:["near","dance"],normal:["near","sing"],fragil:["near","sing"],travesso:["near","run"],teimoso:["near","tv"]};
function alone(a,t){const f=k5(t),k=Math.floor(t/250);
 if(a==="roll"){const x=(k%32)-16<0?k%32:0,g=pose(me(),"ok",0),q=k%4,rot=q===0?g:q===1?g.map((_,j)=>g.map((_,i)=>g[15-i][j]).join("")):q===2?g.map(z=>[...z].reverse().join("")).reverse():g.map((_,j)=>g.map((_,i)=>g[i][15-j]).join(""));blit(rot,Math.round(8+Math.sin(t/900)*8),14)}
 else if(a==="run")pet(me(),"open",k%2,Math.round(8+Math.sin(t/500)*8),14,Math.cos(t/500)>0?1:0);
 else if(a==="dance")pet(me(),"joy",f,8+(k%4<2?-2:2),14-(k%2?2:0),k%4<2?0:1);
 else if(a==="sing"){pet(me(),f?"open":"ok",0,8,14);t8(f?"note":"note2",f?0:24,4+k%3)}
 else if(a==="tv"){card("tv",0,14);pet(me(),"ok",f,16,14)}
 else{const z=Math.floor(t/1000)%6;if(z===2||z===3)blit(x2(pose(me(),z===3?"joy":"ok",0)),0,0);else pet(me(),"ok",f,8,z===1||z===4?14:12)}}
function routine(t){const p=S.P,m=hm(),q=DAY[grp()]||{},z=zz();if(p.poop||S.mm)return false;
 if(z&&m>=z[0]*60&&m<z[0]*60+3&&!["SA","SB","serio","elder"].includes(grp())){const k=Math.floor(t/500);pet(me(),k%6<2?"open":"zz",0,8,14);if(k%6<3)frame(20+k%6*2,12-k%6*3,3,3);return true}
 if(q.b?.some(b=>m>=b&&m<b+2)){pet(me(),"open",0,8,14);t8("brush",14+(k5(t)?1:-1),20);if(k5(t)){px(6,20);px(25,18);px(4,17)}return true}
 if(q.w!=null&&m>=q.w&&m<q.w+3){pet(me(),"joy",0,8,9);box(2,21,28,9,0);frame(2,21,28,8);box(5,29,3,1);box(24,29,3,1);for(let i=0;i<3;i++)px(4+i*11,18-Math.floor(t/300+i)%8);return true}
 const A=ALONE[C[p.f].st==="kid"?"kid":grp()];if(A&&Math.floor(t/9000)%3===2){alone(A[Math.floor(t/27000)%A.length],t%9000);return true}return false}
/* ---------- desenho ---------- */
const WALK=[0,2,4,6,6,4,2,0,-2,-4,-6,-6,-4,-2],SPOT=[[24,22],[0,22],[24,14],[0,14],[16,22],[8,22],[24,6],[0,6]];
function mainPet(){const p=S.P,s=stg();
 if(S.fam){const F=S.fam,f=k5(T);pet(me(),"ok",f,0,14,1);pet(S.next.g==="M"?"bbM":"bbF",F.sick?"mad":f?"joy":"ok",f,16,14);if(F.sick)t8("skull",24,2);return}
 if(!p.light){buf.fill(1);if(p.sleep)text("Z",22,3+k5(T),0),k5(T)&&text("Z",26,1,0);return}
 const k=Math.floor(T/500),i=k%WALK.length,dx=WALK[i],nx=WALK[(i+1)%WALK.length],f=k%2;
 if(p.sleep){pet(me(),"zz",0,4,10);frame(1,24,26,6);box(2,25,24,4,0);chk(2,25,24,4);text("Z",24,k5(T)?3:5);k5(T)&&text("Z",20,9)}
 else if(p.call.scold!=null)pet(me(),"open",f,8,14-(f?2:0));
 else if(p.call.praise!=null){if(s==="kid"){pet(me(),"mad",f,8,14);px(6,20+f*2);px(25,20+f*2);px(5,23+f);px(26,23+f)}else{blit(pose(me(),"back",f),8,14)}}
 else if(p.sick||p.tooth){pet(me(),"mad",0,6,14);if(f||!p.poop)t8(p.sick?"skull":"tooth",24,1)}
 else if(p.pre>0){pet(me(),"zz",f,8,14);for(let y=16;y<28;y+=3){px(5+f,y);px(26-f,y)}}
 else if(yawn()){pet(me(),k%6<2?"open":"zz",0,8,14);if(k%6<3)frame(20+k%6*2,12-k%6*3,3,3)}
 else if(routine(T)){}
 else{const w=0;if(w===4&&!p.poop&&i>3&&i<10){const g=x2(pose(me(),i%3?"open":"joy",0));blit(g.slice(0,30),0,0)}else if(w===2)pet(me(),"joy",0,8,14-(f?4:0));else pet(me(),k%9===8?"zz":"ok",f,clamp(8+dx,p.poop?4:0,16),14,nx>=dx?1:0)}
 for(let j=0;j<p.poop;j++){const[a,b]=SPOT[j];box(a,b,8,8,0);t8("poop",a,b);px(a+(f?1:6),b)}
 if(S.mm&&f){t8("heart",0,1)}}
function draw(){buf.fill(0);const m=ui.mode;
 if(sc){sc.draw(T-sc.t0);return}
 if(m==="menu"){const pg=Math.floor(ui.cur/2)*2;if(ui.love){pet(ui.love,"ok",k5(T),16,1);frame(15,0,17,18);text("LOVE?",0,20)}
  else if(ui.title)ui.title.forEach((l,i)=>ctext(l,2+i*6));const y0=ui.love?4:ui.title?12:3;
  const o=ui.o.slice(pg,pg+2);o.forEach((s,i)=>{const y=y0+i*(ui.love?8:ui.o.includes("TIME OUT")||ui.o.includes("DOWN-LOAD")?14:10),r=({"PASS-WORD":["PASS-","WORD"],SOUVENIR:["SOUVE-","NIR"],"TIME OUT":["TIME","OUT"],"DOWN-LOAD":["DOWN-","LOAD"]})[s]||[s];r.forEach((l,j)=>text(l,ui.love?4:5,y+j*6));if(ui.cur===pg+i)arrow("R",0,y-1,1)});if(ui.o.length>2){box(13,25,5,1);box(14,26,3,1);px(15,27)}}
 else if(m==="pages")ui.draw(ui.i);
 else if(m==="play")ui.draw();
 else if(m==="wait"){ctext("STAND",6);ctext("BY",13);const k=Math.floor(T/400)%4;for(let i=0;i<k;i++)box(11+i*4,22,2,2)}
 else if(m==="code"){pet("n5","open",0,8,8);for(let i=0;i<ui.s.length;i++)box(i*4+1,26,2,2)}
 else if(m==="digits"){if(ui.title)ui.title.split(" ").forEach((s,i)=>ctext(s,1+i*7));const pr=ui.n>5?5:ui.n;ui.s.forEach((d,i)=>{const x=2+(i%pr)*6,y=(ui.title?19:7)+Math.floor(i/pr)*10;if(i===ui.i){box(x-1,y-1,5,7);text(d,x,y,0)}else text(d,x,y)})}
 else if(m==="name"){const l=ui.title.split(" ");l.forEach((s,i)=>ctext(s,1+i*7));for(let i=0;i<5;i++)box(2+i*6,27,4,1);if(k5(T))box(2,20,4,6)}
 else if(m==="clock"||m==="set")clock(m==="set");
 else if(S.st==="off"||S.st==="egg")blit(eggA,8+(Math.floor(T/700)%2),12);
 else if(S.st==="on")mainPet();
 else if(S.st==="dying"){pet(me(),"zz",0,8,14);if(k5(T))t8("skull",12,3)}
 else if(S.st==="dead"){t8("star",12,8+k5(T));[[3,3],[8,9],[25,5],[28,11],[20,20],[5,23],[15,2]].forEach(([x,y],i)=>(Math.floor(T/600)+i)%3&&px(x,y));for(let x=0;x<32;x++)x%3&&px(x,29)}
 if(S.paused&&m==="main"){box(3,10,26,9);text("PAUSE",6,12,0)}}
const FLD=["mo","da","ho","mi"];
function clock(set){const d=D(),b=ui.bd,mo=b?S.bd[0]:d.getUTCMonth()+1,da=b?S.bd[1]:d.getUTCDate(),hide=i=>set&&ui.fi===i&&!k5(T)&&!(ui.hot>T);
 if(b){ctext("BIRTH",1);ctext("DAY",7)}const y=b?16:2,dt=(s,x,yy,i,v)=>hide(i)||text(s,x,yy,v);dt(pad2(mo),6,y,0);text("/",14,y);dt(pad2(da),19,y,1);
 if(!b){const h=d.getUTCHours();box(0,10,32,9);dt(pad2(S.h24?h:h%12||12),4,12,2,0);if(set||k5(T)){px(13,13,0);px(13,15,0)}dt(pad2(d.getUTCMinutes()),16,12,3,0);if(!S.h24)text(h<12?"A":"P",27,12,0);if(set)ctext("SET",22);else ctext(pad2(d.getUTCSeconds()),22)}else if(set)ctext("SET",24)}
const attn=()=>calling()||!!(S.fam?.sick)||!!S.mm&&S.st==="on";
function paint2d(){const c=$("scr").getContext("2d"),r=$("scr").getBoundingClientRect(),q=Math.max(4,Math.floor(r.width*Math.min(devicePixelRatio||1,3)/W));if(c.canvas.width!==q*W){c.canvas.width=q*W;c.canvas.height=q*H}c.fillStyle="#e4ecd6";c.fillRect(0,0,q*W,q*H);for(let i=0;i<W*H;i++){c.fillStyle=buf[i]?"#16232cf0":"#1c2a3309";c.fillRect(i%W*q,Math.floor(i/W)*q,q-1,q-1)}}
let pzUI=false;function pzSync(){const p=ui.mode==="praca";if(p===pzUI)return;pzUI=p;document.body.classList.toggle("pz",p);D3?.close(p);if(!p){dir(null);PZ.setRun(false);PZ.leave();closeType();document.activeElement?.blur?.()}}
function render(){pzSync();if(pzUI&&!sc){const f=PZ.frame(T);pzSync();if(pzUI){if(f){if(D3)D3.photo(f);else{const c=$("scr"),x=c.getContext("2d");if(c.width!==640){c.width=640;c.height=704}x.drawImage(f,0,0)}}D3?.frame(T);return}}
 draw();if(D3){D3.screen(buf,ui.ic,attn());D3.signal(ui.mode==="wait");D3.frame(T);return}paint2d();document.querySelectorAll(".ics svg").forEach((e,i)=>e.classList.toggle("on",i<9?ui.ic===i+1:attn()))}
/* ---------- botões ---------- */
const novoOvo=()=>{S.gen=1;S.grp="first";S.luck=3;S.g=null;S.st="egg";S.egg=1;S.ms=0;S.P=null;S.mm=0;note("Ovo novo");tune(SOM.start);save()};
/* o visor mostra NAME e a tela do nome abre por cima; o B abre de novo se ela sumir */
function escreveNome(){const u=ui;if(window.MopaluNome.aberta)return;window.MopaluNome.pede(u.t).then(ok=>{if(ok&&ui===u)u.cb()})}
function askOwner(){go("name",{title:"USER NAME",t:"j",cb(){S.st="egg";S.egg=1;S.ms=0;note("Ovo novo");save();home();tune(SOM.start)}})}
function press(k){wake();idle=T;
 if(k==="AB"&&ui.mode==="play"&&!sc){ui.key("A");ui.mode==="play"&&!sc&&ui.key("B");return}
 if(k==="AB"){if(S.st==="on"&&ui.mode==="main"){S.paused=!S.paused;tune(SOM.key);sync();save()}return}
 if(S.paused){hint("Está em pausa. Abra o menu ou aperte A e B juntos.");return}
 if(k==="AC"&&ui.mode!=="play"){if(ui.mode==="clock"){go("set",{fi:0});tune(SOM.key)}else if(ui.mode==="main"&&S.st==="dead"){novoOvo()}else if(ui.mode==="main"&&S.st==="on")menu(["ON","OFF"],i=>{S.sound=!i;sync();save();home()},home,{title:["SOUND"],cur:S.sound?0:1});return}
 if(sc){if(sc.skip){const e=sc.end;sc=null;hush();e&&e()}return}
 const m=ui.mode;if(m==="play"){ui.key(k);return}
 if(S.st==="dying")return;tune(SOM.key);
 if(m==="menu"){if(k==="A"&&ui.alt&&ui.cur===1)return ui.alt();if(k==="A"){ui.cur=(ui.cur+1)%ui.o.length;if(ui.key)S.cur[ui.key]=ui.cur}else if(k==="C")ui.back();else ui.pick(ui.cur);return}
 if(m==="pages"){if(ui.key?.(k))return;if(k==="A")ui.i=(ui.i+1)%ui.n;else if(k==="C")ui.back();else if(ui.pick)ui.pick(ui.i);else ui.i=(ui.i+1)%ui.n;return}
 if(m==="wait"){if(k==="C"){NET.want=null;home()}return}
 if(m==="code"){ui.s+=k;if(ui.s.length===8)useCode(ui.s);return}
 if(m==="digits"){if(k==="A")ui.s[ui.i]=(ui.s[ui.i]+1)%10;else if(k==="C"){if(ui.i)ui.i--;else ui.back()}else if(++ui.i>=ui.n)ui.cb(ui.s);return}
 if(m==="name"){escreveNome();return}
 if(m==="set"){ui.hot=T+500;if(k==="B"){ui.fi=(ui.fi+1)%(ui.bd?2:4);return}if(k==="C"){if(ui.bd)return askOwner();S.t-=S.t%60000;S.ms=0;if(S.st==="off")return go("set",{fi:0,bd:1});save();return go("clock")}
  if(ui.bd){const L=[0,31,29,31,30,31,30,31,31,30,31,30,31];if(ui.fi)S.bd[1]=S.bd[1]%L[S.bd[0]]+1;else{S.bd[0]=S.bd[0]%12+1;S.bd[1]=Math.min(S.bd[1],L[S.bd[0]])}return}
  const d=D(),y=d.getUTCFullYear(),v=[d.getUTCMonth(),d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes()],mx=[12,new Date(Date.UTC(y,v[0]+1,0)).getUTCDate(),24,60];if(ui.fi===1)v[1]=v[1]%mx[1]+1;else v[ui.fi]=(v[ui.fi]+1)%mx[ui.fi];v[1]=Math.min(v[1],new Date(Date.UTC(y,v[0]+1,0)).getUTCDate());S.t=Date.UTC(y,...v);return}
 if(S.st==="off"){if(k==="B"){S.t=nowLocal();go("set",{fi:0})}return}
 if(m==="clock"){if(k==="B")home();else if(k==="A")S.h24=!S.h24;return}
 if(S.st==="name")return S.P.name?home():askName();
 if(S.st==="dead"||S.st==="egg"){if(k==="B")go("clock");return}
 if(S.mm&&!ui.ic){return matchmaker()}
 if(k==="A")ui.ic=(ui.ic+1)%10;if(k==="C")ui.ic=0;if(k==="B")ui.ic?openIcon(ui.ic):go("clock")}
const down={},tm={};let hold;
const REP=()=>["set","name","digits"].includes(ui.mode);
function fire(k){press(k);if(REP()&&k==="A"){clearTimeout(hold);const r=()=>{if(down[k]&&REP()){press(k);hold=setTimeout(r,110)}};hold=setTimeout(r,500)}}
function dn(k){if(down[k])return;down[k]=1;wake();$("k"+k.toLowerCase()).classList.add("dn");D3?.press(k,1);navigator.vibrate?.(8);if(ui.mode==="praca"&&!sc){idle=T;if(k==="B")PZ.setRun(true);return PZ.key(k)}
 if(k!=="A"&&down.A&&tm.A){clearTimeout(tm.A);tm.A=0;return press("A"+k)}
 if(k==="A"&&down.C&&tm.C){clearTimeout(tm.C);tm.C=0;return press("AC")}if(k==="A"&&down.B&&tm.B){clearTimeout(tm.B);tm.B=0;return press("AB")}
 const quick=ui.mode==="play"&&!ui.chord;tm[k]=setTimeout(()=>{tm[k]=0;fire(k)},quick?45:80)}
const up=k=>{down[k]=0;if(k==="B")PZ.setRun(false);$("k"+k.toLowerCase()).classList.remove("dn");D3?.press(k,0)};
for(const k of"ABC"){const b=$("k"+k.toLowerCase());b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);dn(k)});for(const n of["pointerup","pointercancel","lostpointercapture"])b.addEventListener(n,()=>up(k));b.addEventListener("click",e=>{if(e.detail===0){dn(k);up(k)}})}
addEventListener("keydown",e=>{const k=e.key.toUpperCase();if(e.target.tagName!=="INPUT"&&!folha.aberta&&"ABC".includes(k)&&k.length===1&&!e.repeat&&!e.ctrlKey&&!e.metaKey)dn(k)});
addEventListener("keyup",e=>{const k=e.key.toUpperCase();if("ABC".includes(k)&&k.length===1)up(k)});
/* ---------- laço ---------- */
let last=Date.now(),speed=1;const free=()=>!(sc&&sc.skip===false)&&!["play","wait","name","set"].includes(ui.mode);
function events(){while(evq.length)queue.push(evq.shift());if(queue.length>12)queue=queue.slice(-12);
 while(queue.length&&(ui.mode==="praca"||free()||["die","dead","born","newgen"].includes(queue[0][0]))){const[n,d]=queue.shift();
  if(ui.mode==="praca"&&["born","newgen","die","dead","evo","mm"].includes(n)){PZ.vida(n,d);continue}
  if(n==="born"){home();sc=null;born0();break}if(n==="newgen"){sc=null;home();seq([[4000,t=>{pet(S.par[0]?.f||"oM","joy",0,-Math.floor(t/150),14);pet(me(),"open",k5(t),16,14)},{snd:SOM.end,skip:false}]],()=>stg()==="secret"?evolve("bbM")||askName():askName());break}
  if(n==="die"){sc=null;home();tune(SOM.end);continue}if(n==="dead"){sc=null;home();continue}
  if(S.st!=="on")continue;if(ui.mode==="praca"){if(n==="date")continue;if(["rest","call","poke","yawn"].includes(n)){const r=PZ.sinal(n);if(n==="call"&&r&&!S.P.sleep){tune(SOM.call);navigator.vibrate?.([80,60,80])}if(r)continue}hint("Ele voltou para casa: precisa de você.",5000)}
  if(n==="evo"){home();evolve(d);break}
  if(n==="date"){home();play(9000,DATE[d],{end:home,snd:SOM.song});break}
  if(["poke","call","rest","yawn","mm"].includes(n)){if(ui.mode!=="main"||sc){sc=null;home()}if(n==="call"||n==="mm"){tune(SOM.call);if(!bulk)navigator.vibrate?.([120,80,120])}}}}
let erros=0;function loop(){requestAnimationFrame(loop);try{passo()}catch(e){if(erros++<5){console.error(e);PZ.REDE.falha(e)}}}
function passo(){T=performance.now();const now=Date.now(),d=Math.max(0,now-last);last=now;
 if(running()){const f=speed>1&&d<3000;if(!(f&&(sc||S.st==="name"||ui.mode==="play")))advance(d*(f?speed:1));if(evq.length)save()}
 events();netTick();if(ui.mode==="play"&&!sc)ui.tick?.();
 if(sc&&T-sc.t0>=sc.dur){const e=sc.end;sc=null;e&&e()}
 if(!sc&&S.st==="name"&&ui.mode==="main")askName();
 if(!sc&&(ui.ic&&ui.mode==="main"||["menu","pages","digits","code"].includes(ui.mode))&&T-idle>12000)home();
 if(ui.mode==="main"&&!ui.ic&&!sc&&T-idle>180000&&S.pz?.seen&&S.pz.solo&&!folha.aberta&&!document.hidden&&speed===1&&canGo())goOut(true);
 render();tip();fundoNaTela()}
/* ---------- praça ---------- */
const PT={};`pear pera|milk leite|juice suco|fries batata frita|corn milho|cherry cerejas|fish peixe assado|popcorn pipoca|cheese queijo|noodles macarrão|corndog salsicha no palito|donut rosquinha|sausage salsicha|puff carolina|cupcake bolinho|icebar picolé|soda refrigerante|parfait taça de sorvete|bananas bananas|energy energético|pizza pizza|pineapple abacaxi|cheesecake torta de queijo|applepie torta de maçã|hotdog cachorro-quente|taco taco|cookie biscoito|sandwich sanduíche|grapes uvas|bowl arroz com carne|skewer espetinho|burger hambúrguer|omelet omelete|pasta massa|drum1 coxa de frango|melon melão|yogurt iogurte|cake bolo inteiro|turkey peru assado|steak bife|heartch coração de chocolate|chicken frango frito|lolly pirulito|candy bala|crepe crepe|waffle waffle|choco chocolate|plant planta|shovel pá|makeup maquiagem|darts dardos|pencil lápis|ball bola|chest baú|rod vara de pesca|bow laço|umbrella guarda-chuva|record disco|weights halteres|tie gravata|cap boné|lamp luminária|blocks blocos|shades óculos escuros|car carrinho|wig peruca|wings asas|shirt camisa|robot robô|doll boneca|radio rádio|music teclado|toycar carro de brinquedo|drum tambor|skates patins|trumpet trompete|shoes sapatos|tCL passagem Chile|tHI passagem Havaí|tAU passagem Austrália|tCN passagem China|tCH passagem Suíça|mirror espelho|gramo gramofone|throne trono|tv televisão`.split("|").forEach(s=>{const i=s.indexOf(" ");PT[s.slice(0,i)]=s[i+1].toUpperCase()+s.slice(i+2)});
Object.assign(PT,{bread:"Pão",pudding:"Pudim",cereal:"Cereal",cone:"Casquinha",scone:"Pãozinho",apple:"Maçã",sushi:"Sushi",tart:"Tortinha"});
const MUS=window.MopaluMusica(()=>ac,()=>S.sound,k=>PZ.SOM.nivel(k));/* a folha: o menu do aparelho, por cima do jogo, com uma página para cada assunto */
const folha=(()=>{const d=$("folha"),T={menu:"Menu"};let pg="menu",certo=null;for(const b of d.querySelectorAll("[data-p]"))T[b.dataset.p]=b.querySelector("span").textContent;
 const botao=(t,cl)=>{const b=document.createElement("button");b.className=cl||"";if(t){const s=document.createElement("span");s.textContent=t;b.append(s)}return b};
 function pinta(){if(!d.open)return;$("ft").textContent=TR(T[pg]);$("fv").style.visibility=pg==="menu"?"hidden":"";$("idv").textContent=window.MopaluLang.name();$("nomes").hidden=S.st==="off";$("njv").textContent=S.owner||"";$("npv").textContent=S.P?.name||"";$("npb").hidden=!S.P?.name;$("fuv").textContent=TR(FU.acha(S.pz?.fu).n);
  if(pg==="idioma")$("idiomas").replaceChildren(...window.MopaluLang.list().map(([k,n])=>{const b=botao(n,"linha");b.setAttribute("aria-current",k===LG());b.onclick=()=>{window.MopaluLang.set(k);pinta()};return b}));
  if(pg==="fundos"){$("saldo").textContent=TR(`Você tem ${S.pts} moedas.`);$("fundos").replaceChildren(...FU.L.map(f=>{const b=botao(""),v=document.createElement("div"),n=document.createElement("span"),p=document.createElement("b"),tem=fundo.tem(f.id),usa=(S.pz?.fu||"ceu")===f.id;v.className="ver";v.style.background=f.bg||"#7fd0f2";if(!f.bg)v.style.cssText+=";--sun:#fff;--h1:#4b8df0;--h2:#23306b";v.innerHTML=`<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${f.d()}<rect x="118" y="225" width="164" height="212" rx="52" fill="#ff7a35"/><rect x="138" y="244" width="124" height="126" rx="16" fill="#fff3dc"/><rect x="150" y="256" width="100" height="102" rx="4" fill="#e4ecd6"/></svg>`;
    n.textContent=TR(f.n);p.textContent=TR(usa?"Em uso":tem?"Usar":certo===f.id?S.pts<f.p?`Faltam ${f.p-S.pts} moedas`:"Toque para comprar":`${f.p} moedas`);b.setAttribute("aria-pressed",usa);b.append(v,n,p);b.onclick=()=>{wake();if(tem)fundo.usa(f.id);else if(certo===f.id&&fundo.compra(f.id))certo=null;else{certo=f.id;tune(SOM.key)}pinta()};return b}))}}
 function vai(p){pg=p;certo=null;for(const q of d.querySelectorAll("[data-pg]"))q.hidden=q.dataset.pg!==p;d.querySelector(".pgs").scrollTop=0;pinta()}
 const fecha=()=>d.open&&d.close(),volta=()=>pg==="menu"?fecha():vai("menu");
 d.addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(b)vai(b.dataset.p);else if(e.target===d)fecha()});d.addEventListener("cancel",e=>{if(pg!=="menu"){e.preventDefault();vai("menu")}});
 for(const[b,t]of[["njb","j"],["npb","p"]])$(b).onclick=()=>window.MopaluNome.pede(t,{sai:true}).then(()=>{pinta();sync()});$("fv").onclick=volta;$("fx").onclick=fecha;$("mn").onclick=()=>{wake();d.showModal();sync();vai("menu")};
 $("ovo").onclick=()=>{fecha();if(S.st==="dead")novoOvo();sync()};$("hora").onclick=()=>{fecha();if(S.st==="off"){if(ui.mode==="main")press("B");return}if(S.st==="name"||["play","name","praca"].includes(ui.mode))return;if(S.paused){S.paused=false;sync()}sc=null;home();go("set",{fi:0})};
 return{pinta,fecha,volta,get aberta(){return d.open}}})();
/* o fundo da tela: o que está à mostra, e o que a pessoa só está olhando */
const FU=window.MopaluFundos;let verF=null,naTela="ceu";const fundoNaTela=()=>{const q=FU.acha(verF??S.pz?.fu).id;if(q!==naTela){naTela=q;FU.usa(q)}};
const fundo={tem:id=>PZ.Z().fus.includes(id),ver(id){verF=id},usa(id){PZ.Z().fu=id;verF=null;save()},compra(id){const f=FU.acha(id),z=PZ.Z();if(z.fus.includes(id)||S.pts<f.p)return false;S.pts-=f.p;z.fus.push(id);tune(SOM.coin);this.usa(id);return true}};
/* cuidados usados pela cidade: mesma conta dos ícones do aparelho */
const cuida={vis:()=>vis(),jogo:()=>JSON.stringify(S),troca(j){try{const o=JSON.parse(j);if(o?.v!==1)return false;adopt(o);return true}catch{return false}},sono:()=>!!yawn(),bebe:()=>!!S.P&&stg()==="baby",fase:()=>S.P?stg():"",
/* jogos clássicos: devolve o motivo quando ele não pode jogar */
naoPode(k){const p=S.P;return!petsOK()?"mal":SR[stg()]<MINST[k]?"peq":p.wt<MINW[stg()]+3?"leve":null},peso:()=>S.P.wt,conta,
nome(){S.st="on";note("Nome: "+S.P.name);save();if(calling())tune(SOM.call)},ovo:novoOvo,remedioBebe(){if(!S.fam?.sick)return false;S.fam.sick=0;save();return true},
pretendente,semMM(){S.mm=0;save()},casa(m,arr){marry(m,arr)},rival:()=>one(cast(x=>x.st==="adult")).id,jogou(w,n=1){const p=S.P;if(!petsOK())return false;p.wt=Math.max(MINW[stg()],p.wt-w);p.ha=Math.min(5,p.ha+n);heal();save();return true},
luz(){const p=S.P;p.light=!p.light;if(p.sleep){if(p.light&&!p.litE)p.call.light=p.call.light??0;else delete p.call.light}else if(!p.light&&yawn()){p.sleep=true;p.lit=0;p.litE=false;p.ha=Math.min(5,p.ha+1);p.early=1;note("Dormiu cedo")}else p.light=true;save();return p.sleep},
remedio(){const p=S.P;if(!p.sick&&!p.tooth)return 0;if(p.sick)p.sick--;else p.tooth=0;const ok=!p.sick&&!p.tooth;if(ok){p.sickM=0;delete p.call.sick;note("Curado")}save();return ok?2:1},
limpa(){const n=S.P.poop;S.P.poop=0;save();return n},
disciplina(i){const p=S.P,k=i?"praise":"scold";if(p.call[k]!=null){delete p.call[k];p.tr=Math.min(10,p.tr+1);p.ha=clamp(p.ha+(i?1:-1),0,5);note(i?"Elogio certo":"Castigo certo");save();return true}if(!i){p.ha=Math.max(0,p.ha-1);save()}return false},
serve:i=>!!ITEM[i]&&i!=="potion"&&i!=="chest"&&ITEM[i].art!=="ticket",
brinca(i){const p=S.P;if(!petsOK()||p.sleep||ADULT.has(i)&&!["adult","elder","secret"].includes(stg()))return false;if(ITEM[i].once)take("i",i);p.ha=Math.min(5,p.ha+1);heal();save();return true}};
const PZ=window.makePraca({cuida,mus:MUS,ac:()=>ac,som(){wake();S.sound=!S.sound;if(S.sound)tune(SOM.good);else hush();MUS.sync();sync();save()},feed,wc,SNK,DEF:()=>DEF[stg()],digita:(...a)=>digita(...a),fundo,escreve:()=>openType(1),S:()=>S,C,pose,t16,T8,tune,hush,SOM,shop,cat,give,take,FOOD,ITEM,PT,heal,save,home});
/* ---------- salvar ---------- */
let slot=1;try{slot=localStorage.getItem("mopalu-slot")==="2"?2:1}catch{}
let KEY="mopalu-v1-"+slot,base=null;const DEV=Math.random().toString(36).slice(2);let cloud=null,dirty=false,isNew=true,lastC=0;
function save(){if(S.st==="off")return;S.at=Date.now();dirty=true;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
function push(force){if(!cloud||!dirty||S.st==="off"||(!force&&Date.now()-lastC<15000))return;dirty=false;lastC=Date.now();cloud.set({json:JSON.stringify(S),snap:snap||"",at:S.at,dev:DEV}).catch(()=>{dirty=true})}
function adopt(o){if(!o||o.v!==1)return;S=Object.assign(fresh(),o);if(!o.r2){const n={};for(const k in S.souv){const q=+k;n[q>27?17:q>24?q-11:[13,10,11,12,9][Math.floor(q/5)]]=1}S.souv=n;S.r2=1}sc=null;queue=[];evq=[];ui={mode:"main",ic:0};const gap=Date.now()-S.at;last=Date.now();
 if(gap>0&&running()){bulk=true;advance(Math.min(gap,90*864e5));bulk=false;const nm=evq.some(e=>e[0]==="newgen"),b=evq.some(e=>e[0]==="born");evq=[];if(b)ev("born");else if(nm)ev("newgen");if(calling())ev("call");saveSnap();PZ.away(gap)}
 sync();save()}
const loadLocal=()=>{isNew=true;try{snap=localStorage.getItem(KEY+"-snap");const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1){adopt(o);isNew=false}}catch{}};loadLocal();
const pull=async first=>{const c=cloud,s=await c.get();if(c!==cloud)return false;if(s.metadata?.fromCache&&!s.exists)return false;const d=s.exists?s.data():null;if(d&&d.dev!==DEV&&(d.at>S.at||first&&isNew&&S.st==="off")){snap=d.snap||snap;adopt(JSON.parse(d.json))}return true};
const hook=async()=>{if(!base)return;const n=slot;cloud=base(n);let ok=false;try{ok=await pull(true)}catch{}if(n!==slot)return;if(!ok){cloud=null;return}dirty=true;push(true)};
function setSlot(n){if(n===slot)return;save();push(true);cloud=null;slot=n;KEY="mopalu-v1-"+n;try{localStorage.setItem("mopalu-slot",n)}catch{}S=fresh();snap=null;sc=null;queue=[];evq=[];ui={mode:"main",ic:0};NET.want=null;loadLocal();sync();hook()}
(async()=>{try{const u=await window.claude?.use?.("user"),db=await window.claude?.use?.("db");if(!u||!db)return;const id=await u.id();if(!id)return;base=n=>db.collection("data/users/"+id).doc("duo"+n);await hook()}catch{cloud=null}})();
(async()=>{try{const r=await window.claude?.use?.("room");if(!r)return;NET.room=r;$("par").hidden=false;const get=f=>(a,b)=>{const d=a&&a.data!==undefined?a.data:a;f(d)};r.on("hi",get(onHi));r.on("go",get(onGo));sync()}catch{}})();
setInterval(()=>{if(!document.hidden)save();push()},20000);
let hid=0;document.addEventListener("visibilitychange",async()=>{if(document.hidden){save();hid=S.at;push(true);hush();PZ.TER.oculto();PZ.SOM.para();MUS.stop()}else if(cloud&&Date.now()-hid>20000){try{const s=await cloud.get(),d=s.exists&&s.data();if(d&&d.dev!==DEV&&d.at>hid){snap=d.snap||snap;adopt(JSON.parse(d.json))}}catch{}}});
addEventListener("pagehide",()=>{save();push(true)});
/* ---------- dicas e bancada ---------- */
let ht="",hU=0,shown="";const hint=(t,ms=3500)=>{ht=t;hU=T+ms};
const ICN=["","Estado dele","Comida","Banheiro","Jogos, itens e loja","Conexão","Disciplina","Remédio","Luz","Caderno"];
function tip(){let t=T<hU?ht:"";const p=S.P,m=ui.mode;
 if(!t&&m==="praca")t=PZ.tip();if(!t)t=S.paused?"Em pausa: ele não cresce, só o relógio anda.":m==="set"?(ui.bd?"Seu aniversário: A muda, B troca dia e mês, C confirma.":"A muda o número, B passa ao próximo, C confirma."):m==="name"?"Aperte B para escrever o nome.":S.st==="off"?"Aperte B para acertar a data e a hora.":sc?shown:m==="clock"?"A troca 12 e 24 horas, B volta, A + C acerta.":m==="wait"?(NET.room?"Procurando outro Mopalu com esta página aberta…":"Sem rede aqui. Use o vizinho de teste, na bancada."):m==="code"?"Digite o código secreto com os botões.":m==="digits"?"A muda o número, B avança, C volta.":m==="play"?"Valendo!":m==="menu"||m==="pages"?"A troca, B confirma, C volta.":S.st==="egg"?"O ovo choca em 1 minuto.":S.st==="dying"?"Ele está indo embora…":S.st==="dead"?"Ele virou estrela. A + C traz um ovo novo.":S.fam?(S.fam.sick?"O bebê adoeceu. Dê remédio.":"Nasceu o bebê! O adulto cuida dele até a meia-noite de amanhã."):ui.ic?`${ICN[ui.ic]}: aperte B para abrir.`:S.mm?"A casamenteira chegou! Aperte qualquer botão.":!p?"":p.sleep?(p.light?"Dormiu com a luz acesa. Apague na lua.":"Dormindo. Boa noite."):p.sick?"Está doente. Dê remédio.":p.tooth?"Está com cárie. Dê remédio.":p.call.hu!=null?"Está com fome.":p.call.ha!=null?"Está triste. Dê um lanche ou jogue.":p.call.scold!=null?"Chamou sem motivo: use TIME OUT no apito.":p.call.praise!=null?"Quer um elogio: use PRAISE no apito.":p.pre?"Quer ir ao banheiro, rápido!":yawn()?"Está com sono. Apague a luz.":p.poop?"Tem sujeira. Use o banheiro.":"Tudo bem com ele. A escolhe um ícone.";
 if(t!==shown||tipL!==LG()){shown=t;tipL=LG();const e=$("hint");e.textContent=TR(t);e.style.fontSize="";if(ui.mode==="praca"){const r=(Math.min(innerWidth,576)-34)/e.scrollWidth;if(r<1)e.style.fontSize=Math.max(10.5,Math.floor(15*r*2)/2)+"px"}}if($("bench").open&&T-nT>500){nT=T;bench()}if($("pw").textContent!==daily().replace(/(.{5})/,"$1 "))$("pw").textContent=daily().replace(/(.{5})/,"$1 ")}
let nT=0,lg="",tipL="";const LG=()=>window.MopaluLang?.get()||"pt",TR=s=>window.MopaluTr?window.MopaluTr(s):s;
function bench(){const p=S.P,a=S.st==="on"&&p,d=D(),r=[["Data",pad2(d.getUTCDate())+"/"+pad2(d.getUTCMonth()+1)+" "+pad2(d.getUTCHours())+":"+pad2(d.getUTCMinutes())],["Forma",p?C[p.f].n:"Ovo"],["Fome",a?p.hu+"/6":"–"],["Felicidade",a?p.ha+"/5":"–"],["Treino",a?p.tr+"/10":"–"],["Peso",a?p.wt+" lb":"–"],["Erros físicos",p?.ph??0],["Erros mentais",p?.me??0],["Doenças na fase",p?.ills??0],["Muda em",a&&LEN[stg()]?Math.max(0,LEN[stg()]-p.m)+" min":"–"],["Geração",S.gen],["Moedas",S.pts]];
 $("nums").replaceChildren(...r.map(([k,v])=>{const e=document.createElement("div"),b=document.createElement("b");b.textContent=v;e.append(k+" ",b);return e}));const l=S.log.join();if(l!==lg){lg=l;$("log").replaceChildren(...[...S.log].reverse().map(t=>{const i=document.createElement("li");i.textContent=t;return i}))}}
function sync(){$("snd").setAttribute("aria-checked",S.sound);$("pau").setAttribute("aria-checked",S.paused);$("ovo").hidden=S.st!=="dead";$("pau").hidden=S.st!=="on";folha.pinta();document.querySelectorAll("#spd button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.s===speed));document.querySelectorAll("#slot button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.n===slot))}
$("snd").onclick=()=>{wake();S.sound=!S.sound;if(S.sound)tune(SOM.good);else{hush();PZ.SOM.para()}MUS.sync();sync();save()};
$("pau").onclick=()=>{if(S.st!=="on")return hint("A pausa funciona com o bichinho vivo.");S.paused=!S.paused;if(S.paused){sc=null;home()}sync();save()};
$("slot").onclick=e=>{const b=e.target.closest("button");if(b)setSlot(+b.dataset.n)};
$("spd").onclick=e=>{const b=e.target.closest("button");if(b){speed=+b.dataset.s;sync()}};
const live=()=>{if(S.st==="on"&&!S.paused&&!S.fam)return true;hint("Isso só funciona com o bichinho vivo, sem pausa e sem bebê.");return false};
const skip=n=>{if(["off","dead","name"].includes(S.st)||S.paused)return hint("Comece o jogo primeiro.");advance(n);save()};
$("h1").onclick=()=>skip(36e5);$("d1").onclick=()=>skip(864e5);
$("p5").onclick=()=>{if(S.st==="off")return hint("Comece o jogo primeiro.");S.pts=Math.min(99999,S.pts+5000);hint("Mais 5.000 moedas.");save()};
$("sick").onclick=()=>{if(live()&&!S.P.sick){sicken("teste");save()}};
$("mm").onclick=()=>{if(!live())return;if(stg()!=="adult"||S.P.sleep)return hint("A casamenteira só visita adulto acordado.");S.mm=10;ev("mm")};
$("nb").onclick=()=>{if(!live())return;const p=S.P;if(p.sleep||!petsOK()||calling())return hint("Ele precisa estar acordado, saudável e sem chamar.");sc=null;home();const st=stg()==="adult"?"adult":stg()==="elder"?"elder":"kid",o={f:st==="elder"?(p.g==="M"?"oF":"oM"):st==="kid"?"k3":"s2",n:"VIZI",g:p.g==="M"?"F":"M",o:"vizinho",luck:3,ad:"normal",gift:null,day:true,tr:8};const q=decide(one(["GAME","PRESENT","VISIT"]),vis(),o);meet(q,o,true)};
$("new").onclick=e=>{const b=e.currentTarget;if(b.dataset.ok){delete b.dataset.ok;b.textContent="Apagar tudo";wipe()}else{b.dataset.ok=1;b.textContent="Apagar mesmo?";setTimeout(()=>{delete b.dataset.ok;b.textContent="Apagar tudo"},4000)}};
function wipe(){const s=S.sound;try{localStorage.removeItem(KEY)}catch{}S=fresh();S.sound=s;sc=null;queue=[];evq=[];home();sync()}
/* furo de reset: DOWNLOAD volta ao último ponto salvo, RESET apaga tudo */
const reset=()=>{sc=null;queue=[];evq=[];D3?.front();S.paused=false;sync();wake();tune(SOM.start);menu(["DOWN-LOAD","RESET"],i=>{if(i)return ask(["RESET?"],wipe);if(!snap)return msg(["NO DATA"]);try{const o=JSON.parse(snap);S=Object.assign(fresh(),o,{t:nowLocal(),log:S.log});note("Recuperado do último ponto salvo");home();save()}catch{msg(["NO DATA"])}});hint("DOWNLOAD volta ao último ponto salvo; RESET apaga tudo.",6000)};
/* a bancada de testes e a troca de personagem pela galeria mexem no jogo salvo: só com #lab no endereço */
const LAB=location.hash==="#lab";$("bench").hidden=!LAB;
/* galeria */
[["i1",0],["i2",5]].forEach(([id,o])=>$(id).innerHTML=IC.slice(o,o+5).map(p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`).join(""));
const GN={baby:"Bebês",kid:"Crianças",teen:"Jovens",serio:"Adultos sérios",normal:"Adultos normais",travesso:"Adultos travessos",fragil:"Adultos frágeis",teimoso:"Adultos teimosos",elder:"Idosos",secret:"Secreto"};
for(const g in GN){const h=document.createElement("h3"),z=document.createElement("div");h.textContent=GN[g];z.className="zoo";for(const c of cast(x=>(x.st==="adult"?x.grp:x.st)===g)){const f=document.createElement("button"),v=document.createElement("canvas");v.width=v.height=136;const x=v.getContext("2d");x.fillStyle="#16232c";pose(c.id,"ok",0).forEach((r,j)=>[...r].forEach((q,i)=>q==="#"&&x.fillRect(4+i*8,4+j*8,7,7)));f.append(v,c.n);f.disabled=!LAB;f.onclick=()=>{folha.fecha();if(S.st==="off"){S.owner="PALU";S.t=nowLocal()}S.fam=null;S.next=null;S.mm=0;S.paused=false;const old=S.P;S.g=c.id==="bbM"||c.id==="oM"?"M":c.id==="bbF"||c.id==="oF"?"F":old?.g||one(["M","F"]);S.P=born(c.id,{name:old?.name||c.n.toUpperCase().replace(/[^A-Z]/g,"").slice(0,5),hu:6,ha:5,tr:5});S.st="on";S.P.wt=MINW[c.st]+10;enter(c.id);S.P.wt=MINW[c.st]+10;note("Teste: "+c.n);sc=null;queue=[];evq=[];home();sync();save();scrollTo({top:0})};z.append(f)}$("cast").append(h,z)}
/* comandos da praça */
let typeOn=false;const TY=$("ty"),vv=window.visualViewport;
function fit(){if(typeOn&&vv)document.documentElement.style.setProperty("--vh",Math.round(vv.height)+"px")}vv?.addEventListener("resize",fit);
let pedeT=null;const TY0=TY.placeholder;/* pede um texto e devolve por cb: opinião, código, conversa com um amigo */
function digita(ph,max,cb){if(!pzUI)return;closeType();pedeT=null;openType(1);pedeT=cb;TY.maxLength=max;TY.placeholder=TR(ph)}
function openType(so){if(typeOn||!pzUI)return;if(so!==1&&!PZ.falaLivre())return PZ.phrases();typeOn=true;document.body.classList.add("typing");fit();TY.value="";TY.focus();scrollTo({top:0})}
function closeType(){if(!typeOn)return;typeOn=false;document.body.classList.remove("typing");pedeT=null;TY.maxLength=60;TY.placeholder=TR(TY0);TY.value="";PZ.setType("");TY.blur()}
$("out").onclick=()=>{wake();goOut()};$("bsay").onclick=()=>PZ.phrases();$("bsel").onclick=()=>{wake();PZ.select()};$("bbag").onclick=()=>{if(PZ.busy())PZ.key("C");else PZ.mainMenu()};$("bhome").onclick=()=>PZ.homeBtn();
TY.oninput=()=>pedeT||PZ.setType(TY.value);$("tyf").onsubmit=e=>{e.preventDefault();if(pedeT){const f=pedeT,s=TY.value.trim();closeType();if(s)f(s);return}if(PZ.speak(TY.value))TY.value="";else PZ.setType(TY.value);if(!TY.value)TY.focus()};$("tyx").onclick=closeType;
const DP={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]},dp=$("dp");let dcur=null,drep=0;
function dir(k){if(k===dcur)return;dcur=k;clearTimeout(drep);dp.dataset.on=k||"";PZ.setPad(null);if(!k)return;wake();idle=T;closeType();PZ.setPad(DP[k]);if(PZ.busy()){const r=()=>{if(dcur!==k)return;PZ.setPad(DP[k]);drep=setTimeout(r,130)};drep=setTimeout(r,420)}}
const dAt=e=>{const r=dp.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;return Math.hypot(x,y)<.09?dcur:Math.abs(x)>Math.abs(y)?x>0?"R":"L":y>0?"D":"U"};
dp.addEventListener("pointerdown",e=>{e.preventDefault();try{dp.setPointerCapture(e.pointerId)}catch{}dir(dAt(e))});dp.addEventListener("pointermove",e=>{if(dcur&&!PZ.busy())dir(dAt(e))});for(const n of["pointerup","pointercancel","lostpointercapture"])dp.addEventListener(n,()=>dir(null));
dp.addEventListener("click",e=>{const b=e.target.closest("[data-d]");if(b&&e.detail===0){dir(b.dataset.d);setTimeout(()=>dir(null),120)}});
for(const[id,k]of[["gA","A"],["gB","B"]]){const b=$(id);b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add("dn");dn(k)});for(const n of["pointerup","pointercancel","lostpointercapture"])b.addEventListener(n,()=>{b.classList.remove("dn");up(k)});b.addEventListener("click",e=>{if(e.detail===0){dn(k);up(k)}})}
$("stage").addEventListener("contextmenu",e=>e.preventDefault());$("pzc").addEventListener("contextmenu",e=>e.preventDefault());
const AR={ArrowUp:"U",ArrowDown:"D",ArrowLeft:"L",ArrowRight:"R"};addEventListener("keydown",e=>{if(!pzUI||e.target.tagName==="INPUT"||document.querySelector("dialog[open]"))return;const a=AR[e.key];if(a){e.preventDefault();if(!e.repeat)dir(a)}else if(e.key==="Enter"&&e.target===document.body){e.preventDefault();openType()}});addEventListener("keyup",e=>{if(pzUI&&AR[e.key]===dcur)dir(null)});
{const L=PZ.lab,HH=[null,9,14,18,20,21.5,5.3],HN=["real","9 h","14 h","18 h","20 h","21h30","5h18"];let a=0,b=0,c=0,d=0;$("ll").onclick=e=>{L.full=L.full?null:true;e.currentTarget.textContent="Lua: "+(L.full?"cheia":"real")};$("lh").onclick=e=>{a=(a+1)%HH.length;L.h=HH[a];e.currentTarget.textContent="Hora: "+HN[a]};$("lr").onclick=e=>{b=(b+1)%3;L.rain=[null,true,false][b];e.currentTarget.textContent="Tempo: "+["real","chuva","sol"][b]};$("ls").onclick=e=>{c=(c+1)%5;L.sea=c?c-1:null;e.currentTarget.textContent="Estação: "+(c?PZ.SN[c-1]:"real")};$("le").onclick=e=>{d=(d+1)%8;L.ev=d?d-1:null;e.currentTarget.textContent="Evento: "+(d?PZ.EV[d-1][0].toLowerCase():"real")}}
/* aparelho 3D */
const flat=()=>{D3?.destroy();D3=null;document.body.classList.remove("d3")};document.body.classList.add("d3");
try{D3=window.makeDuo3D?.($("stage"),IC,{down:dn,up,reset,lost:flat})??null}catch(e){console.error(e);D3=null}
if(!D3)flat();
window.MopaluLang?.start(sync);sync();loop();
/* o aplicativo de Android (aparelho.js): simula os próximos minutos numa cópia, sem sorte e sem tocar no jogo de verdade */
function simula(n,f){const g=[S,evq,bulk,Math.random];S=JSON.parse(JSON.stringify(S));S.t-=S.t%60000;evq=[];bulk=true;Math.random=()=>.999;try{for(let i=1;i<=n&&S.st==="on";i++){S.t+=60000;minute();const e=evq;evq=[];f(S,e,i)}}finally{[S,evq,bulk,Math.random]=g}}
/* os nomes: um só dono para cada um. A tela (nome.js) escreve, e o servidor, quando há, diz se está livre. */
window.MopaluNome=window.NomeMod({TR,S:()=>S,livre:(t,n)=>PZ.REDE.nomeLivre(t,n),grava(t,n){if(t==="j")S.owner=n;else S.P.name=n;save()},som:ok=>tune(ok?SOM.good:SOM.no)});
/* o segredo do volume: 15 toques para baixo dão pontos; 20 enchem tudo, sem pontos */
function truque(n){const diz=s=>{hint(s,4000);if(ui.mode==="praca")PZ.avisa(s)};wake();if(n===15){S.pts=Math.min(99999,S.pts+1000);tune(SOM.coin);save();return diz("Segredo! +1000 moedas.")}
 if(S.st!=="on"||!S.P)return diz("Isso só funciona com o bichinho vivo.");const p=S.P;Object.assign(p,{hu:6,ha:5,tr:10,sick:0,sickM:0,tooth:0,poop:0,pre:0,wt:Math.max(p.wt,MINW[stg()]+5)});p.call=p.call.light!=null?{light:p.call.light}:{};if(S.fam)S.fam.sick=S.fam.sickM=0;PZ.TEMPO.cura();note("Segredo do volume");tune(SOM.evo);save();diz("Segredo! Todas as barras no máximo.")}
window.MopaluAparelho?.liga({truque,S:()=>S,ui:()=>ui,cena:()=>sc,corre:running,simula,sono:()=>yawn(),PZ,press,casa:home,folha,digita:()=>typeOn,fecha:closeType});
if(LAB)window.__duo={PZ,PT,goOut,canGo,go,get buf(){return[...buf].join('')},set buf(v){},render,get T(){return T},get S(){return S},get ui(){return ui},get sc(){return sc},get D3(){return D3},NET,minute,advance,press,C,FOOD,ITEM,SOUV,decide,meet,clean,conta,marry,enter,born,shop,daily,DATE,play:(d,f)=>play(d,f),G,games:()=>G,adopt,openIcon,clearQ(){evq=[];queue=[];sc=null;ui={mode:"main",ic:0}},bulk(v){bulk=v},buy,use,wedding,matchmaker,prize};
}
