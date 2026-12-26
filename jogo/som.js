/* O som da cidade: a natureza de cada lugar, a música baixinha e os três volumes. Tudo gerado aqui, sem arquivo de áudio. */
window.SomMod=function(X){
"use strict";
const{api,S,Z,at,one,night,rain,hour,season}=X,GA=[0,.3,.6,1,1.5,2.1],NI=["mus","nat","efe"];
const nivel=k=>GA[Math.max(0,Math.min(5,(S().pz?.vo||[])[NI.indexOf(k)]??3))],AC=()=>{const a=api.ac();return S().sound&&a&&a.state==="running"?a:null};
/* ---------- camadas contínuas: ruído filtrado que respira ---------- */
let buf=null;const ruido=a=>{if(!buf||buf.sampleRate!==a.sampleRate){buf=a.createBuffer(1,a.sampleRate*3,a.sampleRate);const d=buf.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+.04*(Math.random()*2-1))/1.02;d[i]=v*3.2}for(let i=0;i<2000;i++)d[i]=d[i]*(i/2000)+d[d.length-2000+i]*(1-i/2000)}return buf};
/* nome: filtro, frequência, ritmo da respiração, quanto ela mexe */
const CA={vento:["bandpass",420,.11,.7],onda:["lowpass",900,.13,.85],agua:["bandpass",1500,.5,.3],folha:["highpass",2600,.23,.8],vao:["lowpass",190,.05,.4]},vivas={};
function camada(k,v){const a=AC();let c=vivas[k];if(!a){return}if(!c){if(!v)return;const[t,f,r,m]=CA[k],b=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain(),s=a.createGain(),o=a.createOscillator(),p=a.createGain();b.buffer=ruido(a);b.loop=true;q.type=t;q.frequency.value=f;g.gain.value=1-m/2;p.gain.value=m/2;o.frequency.value=r;s.gain.value=0;o.connect(p);p.connect(g.gain);b.connect(q);q.connect(g);g.connect(s);s.connect(a.destination);b.start(0,Math.random()*2);o.start();c=vivas[k]={b,o,s,v:0}}
 if(Math.abs(c.v-v)>.0008||!v&&c.v){c.v=v;c.s.gain.setTargetAtTime(v,a.currentTime,.7);if(!v){const d=c;delete vivas[k];d.b.stop(a.currentTime+4);d.o.stop(a.currentTime+4)}}}
/* ---------- bichos e passos: um som curto de cada vez ---------- */
function canta(l,vol,tipo="sine"){const a=AC(),n=nivel("nat");if(!a||!n)return;const o=a.createOscillator(),v=a.createGain(),T=a.currentTime+.02;o.type=tipo;v.gain.value=0;for(const[f,q,d,f2]of l){o.frequency.setValueAtTime(f,T+q);if(f2)o.frequency.exponentialRampToValueAtTime(f2,T+q+d);v.gain.setValueAtTime(0,T+q);v.gain.linearRampToValueAtTime(vol*n,T+q+d*.25);v.gain.linearRampToValueAtTime(0,T+q+d)}o.connect(v);v.connect(a.destination);const u=l.at(-1);o.start(T);o.stop(T+u[1]+u[2]+.05)}
const R=Math.random,BI={
 passaro(){const f=2300+R()*1500,k=X.rnd(4);canta(k===0?[[f,0,.09,f*1.25],[f*1.2,.13,.09,f],[f*1.3,.27,.14,f*1.05]]:k===1?Array.from({length:4+X.rnd(4)},(_,i)=>[f*(i%2?1.12:1),i*.075,.055]):k===2?[[f,0,.22,f*.72],[f,.32,.22,f*.72]]:[[f*.8,0,.12],[f,.15,.12],[f*1.25,.3,.2,f*1.1]],.011)},
 grilo(){const f=3900+R()*500;canta([0,.07,.14,.21].map(a=>[f,a,.045]),.007)},
 coruja(){canta([[430,0,.22,400],[430,.42,.16,415],[440,.64,.5,370]],.02)},
 gaivota(){const f=1250+R()*200;canta([[f,0,.2,f*1.35],[f*1.3,.24,.26,f*.8],[f*1.2,.58,.24,f*.75]],.007,"triangle")},
 sapo(){const f=150+R()*70;canta(Array.from({length:3+X.rnd(3)},(_,i)=>[f*(1+i%2*.2),i*.13,.08,f*1.5]),.03,"triangle")},
 gota(){const f=1500+R()*900;canta([[f,0,.05,f*.5],[f*.8,.16,.05,f*.4]],.012)},
 aguia(){canta([[1900,0,.5,1300],[1750,.62,.4,1200]],.006,"triangle")}};
/* o passo muda com o chão */
let pe=0,lx=0,ly=0;function passo(){const a=AC(),n=nivel("nat");if(!a||!n)return;const v=at(X.my.x,X.my.y),q=v===12||v===16?[1700,.09,.02]:v===7||v===9?[700,.08,.012]:v===10||v===15||v===22?[950,.13,.022]:[4,32,17].includes(v)?[320,.05,.03]:[2,8,18,19,25,34,35].includes(v)?[1300,.035,.014]:v>=26&&v<=29?[520,.07,.02]:[900,.05,.008],T=a.currentTime+.01,b=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();b.buffer=ruido(a);f.type="bandpass";f.frequency.value=q[0]*(.9+R()*.2);g.gain.setValueAtTime(q[2]*n*3,T);g.gain.exponentialRampToValueAtTime(.0001,T+q[1]);b.connect(f);f.connect(g);g.connect(a.destination);b.start(T,R()*2,q[1]+.02)}
/* ---------- onde ele está, para o ouvido ---------- */
function lugar(){const s=X.scene,m=X.my;if(s&&!s.livre){if(s.own||s.room)return"casa";if(s.inn&&s.W===480)return"alto";return s.walking?"dentro":"jogo"}if(X.MUNDO.fora())return X.MUNDO.T.regiao(m.x,m.y)||"campo";if(X.reg())return m.y<X.MT+42?"neve":"vale";return m.y>=44?"praia":m.y<15&&m.x>23?"bosque":m.x<20&&m.y<15?"lago":m.y>34?"rua":"praca"}
/* camadas e bichos de cada lugar: [camadas], de dia, de noite */
const LU={porto:[{agua:.012},"passaro","grilo"],coco:[{onda:.05},"gaivota","grilo"],vulcao:[{vao:.05,vento:.01},"aguia","gota"],flor:[{folha:.01},"passaro","grilo"],gelo:[{vento:.045},"aguia","coruja"],pirata:[{onda:.05,vento:.01},"gaivota","coruja"],estrela:[{folha:.006,vento:.008},"passaro","coruja"],ilhota:[{onda:.055},"gaivota","grilo"],praca:[{folha:.006},"passaro","grilo"],rua:[{folha:.005},"passaro","grilo"],lago:[{agua:.012},"passaro","sapo"],bosque:[{folha:.013,vento:.008},"passaro","coruja"],praia:[{onda:.05},"gaivota","grilo"],costa:[{onda:.055,vento:.012},"gaivota","coruja"],neve:[{vento:.05},"aguia","coruja"],vale:[{vento:.014,folha:.004},"passaro","coruja"],campo:[{folha:.012,vento:.006},"passaro","grilo"],vento:[{vento:.045,folha:.01},"passaro","grilo"],pantano:[{agua:.01},"sapo","sapo"],vila:[{folha:.005},"passaro","coruja"],ruina:[{vento:.018},"passaro","coruja"],canion:[{vento:.028},"aguia","grilo"],fundo:[{vao:.09},"gota","gota"],alto:[{vento:.016},null,null],casa:[{},null,null],dentro:[{},null,null],jogo:[{},null,null]};
/* ---------- a música de cada lugar: três vozes, quase sem ataque ---------- */
/* tônica, escala, segundos por passo, melodia (grau da escala; "." pausa), acordes */
const MA=[0,2,4,7,9],ME=[0,3,5,7,10],LI=[0,2,4,6,7,9,11],TE={
 praca:[62,MA,.42,"0.2.4..3.2...1..4.5.7..5.4...2..","0341"],praia:[60,LI,.5,"4...2.1.0....1..2...4.6.4.......","0403"],neve:[69,MA,.6,"4.....2.....1...0.....2.........","0230"],vale:[64,MA,.44,"2.4.5.4.2...1...0.1.2.4.1.......","0321"],
 bosque:[57,ME,.52,"0...3.2...1.....4...3.1...0.....","0120"],campo:[65,MA,.4,"4.4.5.7.5.4.2...2.2.4.5.4.2.0...","0413"],vila:[62,LI,.46,"0.4.3.4.2...1...0.4.5.4.6...4...","0531"],antigo:[55,ME,.62,"0.....4...3.....2...1...0.......","0210"],
 pantano:[53,ME,.56,"0.1.....3...2...1.0.....4.......","0130"],fundo:[50,LI,.7,"6.......4...3.......2...6.......","0300"],noite:[57,MA,.62,"4...2.....1...0.....2...4.......","0320"],casa:[64,MA,.5,"2...4.2...1...0.1.2.......4.....","0412"]};
const DE={porto:"vila",coco:"praia",vulcao:"antigo",flor:"campo",gelo:"neve",pirata:"praia",estrela:"noite",ilhota:"praia",rua:"praca",lago:"praca",costa:"praia",vento:"campo",ruina:"antigo",canion:"antigo",dentro:"casa",alto:"noite"},hz=m=>440*2**((m-69)/12);
let tema=null,saida=null,espera=6;
function compoe(k){const[t,e,dt,m,c]=TE[k],g=d=>t+e[d%e.length]+12*Math.floor(d/e.length),n=[];for(let r=0;r<3;r++)for(let i=0;i<m.length;i++){const q=(r*m.length+i)*dt;if(m[i]!=="."&&!(r===1&&i%8===6))n.push([hz(g(+m[i])+(r===1&&i>15?12:0)),q,dt*3.2,.02]);if(i%8===0){const a=+c[i/8];n.push([hz(g(a)-12),q,dt*7.5,.024],[hz(g(a+2)-12),q+dt*2,dt*5.5,.014],[hz(g(a+4)-12),q+dt*4,dt*3.6,.011])}}return{n,len:3*m.length*dt}}
function calaTema(){if(!saida)return;const a=api.ac();try{saida.gain.setTargetAtTime(0,a.currentTime,.5);const s=saida,l=tema.os;setTimeout(()=>{l.forEach(o=>{try{o.stop()}catch{}});s.disconnect()},2600)}catch{}saida=tema=null}
function comecaTema(k){const a=AC();if(!a)return;const{n,len}=compoe(k),T=a.currentTime+.1;saida=a.createGain();saida.gain.value=nivel("mus");saida.connect(a.destination);tema={k,n,i:0,T,fim:T+len+1.5,os:[]}}
/* as notas entram aos poucos: só as do próximo segundo e meio viram som */
function rega(){const a=AC();if(!a||!tema)return;while(tema.i<tema.n.length&&tema.T+tema.n[tema.i][1]<a.currentTime+1.5){const[f,q,d,v]=tema.n[tema.i++],o=a.createOscillator(),g=a.createGain(),t=Math.max(a.currentTime,tema.T+q);o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g);g.connect(saida);o.start(t);o.stop(t+d+.05);tema.os.push(o);o.onended=()=>{const l=tema?.os,i=l?l.indexOf(o):-1;if(i>=0)l.splice(i,1)}}if(a.currentTime>tema.fim){saida=tema=null;espera=X.t+14+R()*16}}
/* ---------- o laço ---------- */
let on=false,tb=0,tc=0,tp=6,lg="";
function tick(d){if(!AC())return;on=true;const l=lugar(),n=night(),dorme=S().P?.sleep;if(l!==lg){lg=l;tc=0}
 if((tc-=d)<=0){tc=.5;const q=nivel("nat"),c={...LU[l][0]},f=X.TEMPO.forte()?X.TEMPO.q:null;if(f&&!["casa","dentro","jogo","fundo"].includes(l))c.vento=(c.vento||0)+(["furacao","areia","neve"].includes(f)?.13:.05);if(rain()&&!["casa","dentro"].includes(l))delete c.folha;for(const k in CA)camada(k,(c[k]||0)*q)}
 const quer=LU[l][n>.6?2:1];if(quer&&(tb-=d)<=0){tb=quer==="passaro"?2.5+R()*6:quer==="grilo"?1.6+R()*3:6+R()*12;if(!(rain()&&quer!=="sapo"&&quer!=="gota")&&!(quer==="passaro"&&season()===2&&R()<.6))BI[quer]()}
 /* no prédio: os passos, e a música baixinha de alguma porta */
 if(l==="dentro"&&X.scene?.me){const m=X.scene.me,v=Math.hypot(m.x-lx,m.y-ly);if(v<9&&(pe+=v/16)>=1){pe=0;canta([[190,0,.04,120]],.012,"triangle")}lx=m.x;ly=m.y;if((tp-=d)<=0){tp=9+R()*14;const b=[262,294,330,392,440][Math.floor(R()*5)];canta([0,1,2,3,4,5].map(i=>[b*[1,1.25,1.5,1.25,1.12,1][i],i*.34,.3]),.0045,"triangle")}}
 if(!X.scene&&!X.my.bike&&!X.my.boat){const m=X.my,v=Math.hypot(m.px-lx,m.py-ly);if(v<2&&(pe+=v)>=1){pe=0;passo()}lx=m.px;ly=m.py}
 const k=l==="jogo"||X.TER.tocando()||X.TEMPO.forte()?null:l!=="casa"&&l!=="fundo"&&n>.8?"noite":DE[l]||l;
 if(tema&&(tema.k!==k)){calaTema();espera=X.t+4}if(!tema&&k&&X.t>espera&&nivel("mus")&&!dorme)comecaTema(k);if(tema)rega()}
function para(){if(!on)return;on=false;calaTema();const a=api.ac();for(const k in vivas){try{vivas[k].s.gain.setTargetAtTime(0,a.currentTime,.1);vivas[k].b.stop(a.currentTime+1);vivas[k].o.stop(a.currentTime+1)}catch{}delete vivas[k]}espera=X.t+3;lg=""}
/* ---------- os volumes ---------- */
function menu(volta){const z=Z(),re=()=>{const c=X.menu.cur;menu(volta);X.menu.cur=c},troca=i=>()=>{z.vo[i]=(z.vo[i]+1)%6;api.save();if(saida)saida.gain.setTargetAtTime(nivel("mus"),api.ac().currentTime,.1);tc=0;api.mus.sync();if(i===2)api.tune(api.SOM.coin);if(i===1)BI.passaro();if(i===0&&z.vo[0])espera=0;re()};
 X.open("Som",["O A aumenta. Depois do 5, volta ao zero."],[["Som",()=>{api.som();if(!S().sound)para();re()},0,S().sound?"sim":"não"],["Música",troca(0),0,`${z.vo[0]} de ${5}`],["Natureza",troca(1),0,`${z.vo[1]} de ${5}`],["Efeitos",troca(2),0,`${z.vo[2]} de ${5}`],["Voltar",volta]])}
return{tick,para,menu,nivel,lugar,TE,LU,compoe,get estado(){return{tema:tema?.k||null,camadas:Object.keys(vivas)}},toca:k=>BI[k](),agora(){espera=0}}};
