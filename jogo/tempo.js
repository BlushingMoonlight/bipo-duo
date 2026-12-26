/* Tempo bravo na cidade: de vez em quando vem uma tempestade, um furacão, granizo, nevasca, areia ou calorão. Primeiro o aviso, com tempo
   de sobra para achar um teto; depois, quem fica ao relento perde corações aos poucos. Sem nenhum, ele desmaia e acorda em casa, doente. */
window.TempoMod=function(X,C){
"use strict";
const{S,Z,O,N,Q,VW,VH,HP,D,R,g,h,rnd,one,free,clamp,toast,open,emote,pts,glad,diary,api,hour,season}=X,{caixa,letra}=X.PAINEL,W=X.MUNDO.T.M.N,NHH=X.MUNDO.T.M.NH;
/* passo: segundos ao relento por coração; cor: a luz do dia */
const TP={chuva:{n:"Tempestade",v:"Tempestade chegando!",dica:"Ache um teto!",passo:8,dura:50,cor:"#5d6d94",chove:1},
 furacao:{n:"Furacão",v:"Furacão chegando!",dica:"Ache um teto!",passo:6,dura:55,cor:"#59618a",chove:1},
 granizo:{n:"Granizo",v:"Vem granizo!",dica:"Ache um teto!",passo:7,dura:40,cor:"#8a9cba"},
 neve:{n:"Nevasca",v:"Nevasca chegando!",dica:"Ache um teto!",passo:8,dura:55,cor:"#a9bbda"},
 areia:{n:"Tempestade de areia",v:"Vem areia no vento!",dica:"Ache um teto!",passo:8,dura:45,cor:"#c98d5c"},
 calor:{n:"Calorão",v:"O calor vai apertar!",dica:"Ache uma sombra!",passo:10,dura:55,cor:"#ffdc9a"}},MAX=5,AVISO=45;
/* o que serve de teto; no calorão, a sombra de uma árvore também vale */
const TETO=({house:1,deco:1,pet:1,shop:1,post:1,tower:1,snack:1,kiosk:1,wc:1,wed:1,game:1,stove:1,tele:1,chale:1,chalm:1,tenda:1,light:1,cave:1,mina:1,obs:1,casaV:1,museu:1,celeiro:1,moinho:1,tenda2:1,cabana:1,farolV:1,casinha:1,cabine:1,escada:1,arco:1,navio:1,poco:1,casaC:1,mercado:1,casaCha:1,relogioT:1,coreto:1,iglu:1,navioP:1,caveiraR:1,cupula:1,palafita:1,barBamb:1,forno:1,casaLago:1,casaVinha:1,casaArv:1,casaFarol:1,casaVidro:1,arcoMar:1}),SOMBRA=({tree:1,pine:1,palm:1,umb:1,arv:1,arvS:1,cogum:1,carvalho:1,rochedo:1,coluna:1,gigante:1,coqueiro:1,cerej:1,guardaS:1,pinhoN:1,arvE:1});
let st=0,q=null,t=0,fim=0,cor=MAX,mal=0,cura=0,cam=[],tCam=0,rx=0,feitos=0;
const teto=new Uint8Array(W*NHH),somb=new Uint8Array(W*NHH);
const marca=(o,m)=>{for(let y=o.y-1;y<=o.y+o.h;y++)for(let x=o.x-1;x<=o.x+o.w;x++)if(x>=0&&y>=0&&x<W&&y<NHH)m[y*W+x]=1};
for(const o of[...O,...X.MUNDO.T.O]){if(TETO[o.k]||o.door){marca(o,teto);if(o.door)for(let i=-1;i<2;i++)teto[(o.door[1]+1)*W+o.door[0]+i]=1}else if(SOMBRA[o.k])marca(o,somb)}
const k=()=>q?TP[q]:null,vale=(x,y)=>!!teto[y*W+x]||q==="calor"&&!!somb[y*W+x],forte=()=>st===2,chove=()=>st>0&&!!k().chove&&(st===2||fim-X.t<12);
const dentro=()=>{const s=X.scene;return!!s&&!!(s.room||s.inn)},seguro=()=>dentro()||X.MUNDO.fundo()||!!X.my&&vale(X.my.x,X.my.y);
/* o caminho a pé até o teto mais perto; null se não há nenhum a até `max` passos */
/* menu, folha, tela do nome, mapa, enigma, pesca ou jogo: a pessoa está ocupada, e o tempo bravo espera */
const ocupado=()=>!!X.menu||X.scene&&!dentro()||!!document.querySelector("dialog[open]");
function rota(max=60){const my=X.my,a=my.y*W+my.x;if(vale(my.x,my.y))return[];const de=new Map([[a,-1]]);let l=[a];for(let n=0;n<max&&l.length;n++){const p=[];for(const c of l){const x=c%W,y=c/W|0;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const x1=x+i,y1=y+j,d=y1*W+x1;if(x1<0||y1<0||x1>=W||y1>=NHH||de.has(d)||!free(x1,y1))continue;de.set(d,c);if(vale(x1,y1)){const r=[];for(let e=d;e!==a;e=de.get(e))r.unshift([e%W,e/W|0]);return r}p.push(d)}}l=p}return null}
/* o que pode vir agora, conforme a estação, a hora e o lugar */
function qual(){const s=season(),my=X.my,h0=hour();if(X.MT<=my.y&&my.x<N||s===2)return one(["neve","neve","chuva","furacao"]);if(X.MUNDO.fora()&&X.MUNDO.T.regiao(my.x,my.y)==="canion")return one(["areia","areia","calor"]);const l=["chuva","chuva","chuva","furacao","furacao","granizo"];if(s===0&&h0>9&&h0<17)l.push("calor","calor");return one(l)}
function comeca(tipo){q=tipo||qual();cam=rota();if(!cam){q=null;return false}st=1;t=0;fim=X.t+AVISO;cor=MAX;mal=cura=0;rx=0;X.my.rest=null;emote(X.my,q==="calor"?"sun":"cloud",3);for(const e of X.pets.filter(e=>e.r).slice(0,8))emote(e,q==="calor"?"sun":"cloud",3);api.tune([[900,220],[0,80],[900,220],[0,80],[700,420]]);toast(k().v,5000);return true}
function passou(){const z=Z(),ok=cor>=MAX,n=k().n;st=0;q=null;cam=[];feitos++;z.tpF=(z.tpF||0)+1;const p=pts(ok?80:30);glad(1);api.tune(api.SOM.good);toast(ok?`Passou! Bem protegido: +${p} moedas`:`Passou! +${p} moedas`,5000);diary(`enfrentou: ${n}`);api.save()}
function desmaia(){const n=k().n;st=0;q=null;cam=[];const p=S().P;p.sick=2;p.sickM=0;p.call.sick=0;p.ha=Math.max(0,p.ha-1);p.hu=Math.max(0,p.hu-1);const my=X.my;my.path=[];my.bike=my.boat=false;X.place(my,...(Z().lar?.t==="ap"?[32,21]:[26,36]));api.tune([[600,300],[500,300],[380,600]]);diary(`desmaiou: ${n}`);api.save();open("Ele desmaiou",["Ficou tempo demais ao relento. Os vizinhos trouxeram ele para perto de casa.","Está doente e precisa de remédio."],[["Cuidar dele",()=>{X.menuOff();X.CUI.menu()}],["Fechar",()=>X.menuOff()]])}
function tick(d){const my=X.my,z=Z();if(!my)return;
 if(!st){if(X.scene||ocupado()||X.MUNDO.fundo()||my.boat||api.cuida.bebe()||S().st!=="on"||S().paused||S().P.sick||S().P.sleep||S().fam||X.evNow()||X.VIDA.dorme())return;if(z.tp==null)z.tp=420+rnd(240);if((z.tp-=d)<=0){z.tp=1080+rnd(900);if(!comeca())z.tp=60}return}
 if(ocupado()){fim+=d;return}if(S().st!=="on")return cancela();t+=d;
 if(!seguro()&&(tCam-=d)<0){tCam=.7;cam=rota()||cam;if(X.auto&&cam.length&&!my.mv)my.path=cam.slice(0,12)}else if(seguro()){cam=[];if(X.auto){my.path=[];my.wait=2}}
 if(st===1){if(X.t>=fim){st=2;t=0;fim=X.t+k().dura;mal=0;api.tune([[300,200],[220,300],[160,500]]);toast(seguro()?"Começou! Aqui ele está protegido.":"Começou! Corra para o abrigo!",4000)}return}
 if(X.t>=fim)return passou();
 if(q==="chuva"||q==="furacao"){if((rx-=d)<-1.2){rx=3+rnd(5);api.tune([[180,120],[120,260],[90,380]])}}
 if(seguro()){mal=Math.max(0,mal-d);if(cor<MAX&&(cura+=d)>9){cura=0;cor++}return}
 cura=0;if((mal+=d)>=k().passo){mal=0;cor--;api.tune([[700,90],[420,160]]);emote(my,"anger",1.5);if(cor<=0)return desmaia();if(cor===2)toast("Ele não aguenta muito mais. Um teto, rápido!",4000)}
 if(q==="furacao"&&!my.mv&&!my.boat&&Math.random()<d*.35){const a=Math.sin(X.t*.2)>0?1:-1;if(free(my.x+a,my.y))my.path=[[my.x+a,my.y]]}}
const cancela=()=>{st=0;q=null;cam=[]};
/* ---------- desenho ---------- */
/* a cor da luz: vai fechando no aviso e abre de novo no fim */
function luz(){if(!st)return null;const a=st===1?clamp((AVISO-(fim-X.t))/AVISO,0,1)*.7:clamp(Math.min(1,.7+t/3),0,1)*clamp((fim-X.t)/3,.2,1);return X.LUZ.mix(X.LUZ.fora(),X.LUZ.mix(k().cor,"#3b4270",q==="calor"||q==="areia"?0:clamp((19-hour())/-3,0,.6)),a)}
/* antes da luz: poças e folhas no vento */
function ar(c){if(st!==2)return;if(q==="furacao"){const x=((X.t*16)%(VW+160))-60,y=VH*.42;for(let i=0;i<26;i++){const w=6+i*1.7,s=Math.sin(X.t*7+i*.5)*(3+i*.18);R(x-w/2+s,y-i*3,w,3,i%3?"#8a90adcc":"#b4bccdcc")}for(let i=0;i<7;i++)R(x+Math.sin(X.t*6+i)*22,y-10-i*9+Math.cos(X.t*5+i*2)*5,3,2,i%2?"#7a4a28":"#6fae55")}}
function frente(){if(!st)return;const f=st===2?1:clamp(1-(fim-X.t)/12,0,1);if(f<=0)return;const T=X.t,mod=(a,b)=>((a%b)+b)%b;
 if(q==="chuva"||q==="furacao"){const v=q==="furacao"?210:90;for(let i=0;i<90*f;i++){const x=mod(i*53-T*v,VW),y=mod(i*37+T*260,VH);R(x,y,1,6,"#cfe3f7cc");R(x-(q==="furacao"?2:1),y+5,1,3,"#cfe3f799")}for(let i=0;i<16*f;i++){const a=mod(T*2+i*.37,1);R(mod(i*71+Math.floor(T*2+i*.37)*37,VW)-a*3,mod(i*47+Math.floor(T*2+i*.37)*59,VH),2+a*6,1,"#dff0fa88")}if(st===2&&rx>0&&rx<.18||st===2&&rx>.3&&rx<.36){g.fillStyle="#fffc";g.fillRect(0,0,VW,VH)}}
 if(q==="furacao")for(let i=0;i<12*f;i++)R(mod(-i*41-T*190,VW+40)-20,mod(i*29+Math.sin(T+i)*8,VH),18,1,"#ffffff55");
 if(q==="granizo")for(let i=0;i<34*f;i++){const x=mod(i*53-T*20,VW),y=mod(i*61+T*230,VH);R(x,y,3,3,"#fff");R(x+1,y+1,2,2,"#b9d4ea")}
 if(q==="neve"){for(let i=0;i<110*f;i++)R(mod(i*53-T*(70+i%4*14),VW),mod(i*37+T*(50+i%5*9),VH),i%4?2:3,i%4?1:2,"#fff");g.fillStyle=`rgba(236,243,255,${(.22*f).toFixed(2)})`;g.fillRect(0,0,VW,VH)}
 if(q==="areia"){for(let i=0;i<80*f;i++)R(mod(-i*47-T*(130+i%5*16),VW),mod(i*31+Math.sin(T*2+i)*5,VH),3+i%4,1,i%3?"#f2c58f":"#c9834f");g.fillStyle=`rgba(222,150,88,${(.28*f).toFixed(2)})`;g.fillRect(0,0,VW,VH)}
 if(q==="calor")for(let i=0;i<9*f;i++){const y=mod(i*27-T*9,VH);for(let x=0;x<VW;x+=6)R(x,y+Math.sin(x*.12+T*3+i)*2,4,1,"#fff2c044")}}
const CO=["01100110","11111111","11111111","11111111","01111110","00111100","00011000"];
const coracao=(x,y,c)=>{const p=(e,s,cl)=>{h.fillStyle=cl;CO.forEach((l,j)=>[...l].forEach((v,i)=>v==="1"&&h.fillRect(x+i*4-e,y+j*4-e,4+e*2,4+e*2)))};p(4,0,D);p(0,0,c);if(c!=="#4a5078"){h.fillStyle="#fff";h.fillRect(x+4,y+4,4,4)}};
function hud(){if(!st||X.scene)return;const my=X.my,P=[(my.px*Q-X.cam.x+8)*4,(my.py*Q-X.cam.y-2)*4],s=seguro(),n=Math.max(0,Math.ceil(fim-X.t)),pi=Math.floor(X.t*3)%2;
 caixa(20,52,600,st===2?108:76,"#1a1f3af0");h.fillStyle=st===1?"#ffd45c":s?"#5fc06a":"#e8485f";h.fillRect(20,52,8,st===2?108:76);
 letra(k().n,44,74,{z:28,c:"#fff",p:700,w:420});letra(`${n} s`,604,74,{z:28,c:"#ffd45c",p:700,al:"right"});letra(s?"Protegido!":k().dica,44,106,{z:26,c:s?"#8be08f":st===2&&pi?"#ffab9f":"#cfd8f5",w:540});
 if(st===2)for(let i=0;i<MAX;i++)coracao(46+i*46,124,i<cor?"#e8485f":"#4a5078");
 if(X.menu||s||!cam.length)return;const[ax,ay]=cam.at(-1),tx=(ax*Q-X.cam.x+8)*4,ty=(ay*Q-X.cam.y+8)*4,b=Math.round(Math.abs(Math.sin(X.t*4))*10);
 /* a seta em volta dele aponta o próximo trecho do caminho; o alvo na tela ganha a sua */
 if(cam.length>3){const[px,py]=cam[Math.min(cam.length-1,5)],an=Math.atan2(py-my.py,px-my.px);h.save();h.translate(P[0],P[1]+30);h.rotate(an);h.translate(78+b,0);h.fillStyle=D;h.beginPath();h.moveTo(34,0);h.lineTo(-8,-26);h.lineTo(-8,26);h.fill();h.fillStyle="#ffd45c";h.beginPath();h.moveTo(25,0);h.lineTo(-3,-17);h.lineTo(-3,17);h.fill();h.restore()}
 if(tx>30&&tx<610&&ty>200&&ty<HP-30){h.fillStyle=D;h.beginPath();h.moveTo(tx,ty-14-b);h.lineTo(tx-24,ty-50-b);h.lineTo(tx+24,ty-50-b);h.fill();h.fillStyle="#ffd45c";h.beginPath();h.moveTo(tx,ty-24-b);h.lineTo(tx-14,ty-45-b);h.lineTo(tx+14,ty-45-b);h.fill()}}
return{TP,comeca,cancela,tick,ar,frente,hud,cor:luz,forte,chove,seguro,vale,rota,cura(){cor=MAX;mal=0},get st(){return st},get q(){return q},get coracoes(){return cor}}};
