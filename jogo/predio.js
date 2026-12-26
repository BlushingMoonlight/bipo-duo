/* O prédio da cidade, um só para todos (docs/fluxo/predio.md): a fachada, o saguão, o elevador e os corredores. As portas dos jogadores vêm
   do online (rede.js); sem ele, ficam os moradores do jogo e a porta de quem joga. */
window.PredioMod=function(X,C){
"use strict";
const{api,S,Z,R,g,h,F,clamp,hash,VW,VH,D,mk,open,toast,night,sprite,PCOL,RES,RI}=X,tr=s=>X.tr(s),V=()=>X.menuOff(),NP=8,ANDARES=28;
/* os moradores do jogo ficam nas quatro primeiras portas dos sete primeiros andares; a conta é a mesma do servidor/regras.mjs */
const TORRE=(()=>{const l=RES.map(r=>r.id),f=[];for(let n=0;n<7;n++){const v=n?(n*3)%4:-1,a=[];for(let i=0;i<4;i++)a.push(i===v?null:l.shift()||null);f.push(a)}return f})();
const andares=()=>Math.max(ANDARES,X.REDE?.andares||0),doJogo=(n,i)=>TORRE[n-1]?.[i]||null,X0=i=>12+i*50,W=X0(NP),EL=W/2-18,emFrente=i=>({x:X0(i)+7,y:70});
/* quem mora: "eu", "npc", "foi" (morador que se mudou para a rua), "jog", "livre" */
function porta(n,i){const l=Z().lar,id=doJogo(n,i);if(l?.t==="ap"&&!l.cob&&l.n===n&&l.i===i)return{t:"eu"};if(id)return Z().nb.includes(id)?{t:"foi",r:RI[id]}:{t:"npc",r:RI[id]};const j=X.REDE?.porta(n,i);return j?{t:"jog",j}:{t:"livre"}}
const linha=n=>Array.from({length:NP},(_,i)=>porta(n,i)),gente=n=>linha(n).filter(p=>p.t!=="livre"&&p.t!=="foi").length,livres=n=>linha(n).filter(p=>p.t==="livre").length;
const vagas=()=>{const l=[];for(let n=1;n<=andares();n++)linha(n).forEach((p,i)=>p.t==="livre"&&l.push([n,i]));return l};
/* um andar escolhido por faixa: a lista inteira seria comprida demais */
function faixas(tit,volta,nota,ao){const N=andares(),G=[];for(let a=1;a<=N;a+=7)G.unshift([a,Math.min(N,a+6)]);const um=n=>[`${n}º andar`,()=>ao(n),0,nota(n)];
 open(tit,[],[...G.map(([a,b])=>a===b?um(a):[`Andares ${a} a ${b}`,()=>open(`Andares ${a} a ${b}`,[],[...Array.from({length:b-a+1},(_,k)=>um(b-k)),["Voltar",()=>faixas(tit,volta,nota,ao)]])]),["Voltar",volta]])}
const lift=(x,y,op)=>{R(x,y,36,42,D);R(x+1,y+1,34,40,"#c9a34a");R(x+4,y+5,28,36,D);const k=Math.round(op*12);R(x+5,y+6,26,35,"#fff1c8");R(x+5,y+6,13-k,35,"#aeb8c4");R(x+18+k,y+6,13-k,35,"#aeb8c4");R(x+17-k,y+6,1,35,D);R(x+18+k,y+6,1,35,D);R(x+13,y-7,10,6,D);R(x+14,y-6,8,4,"#ff7a35")};
/* ---------- saguão ---------- */
const rua=()=>{X.scene=null;X.touch()};
function tower(at){C.inner({lug:"saguao",luz:()=>[[18,92,46,"#ffe0a6",.9],[80,30,60,"#ffd79a",.9],[132,50,50,"#ffd79a",.8],[80,120,80,"#ffd9a6",.55]],name:"Prédio da praça",get tip(){return Z().lar?"Ande com as setas. O elevador fica no fundo.":"Fale com a Cora, no balcão à esquerda."},at:at||{x:72,y:148},box:[2,50,142,154],hit:(x,y)=>x<48&&y>70&&y<96||x>116&&y>96&&y<118,
  draw(){R(0,0,VW,60,"#f2d9a8");for(let i=0;i<8;i++)R(i*20,0,10,60,"#ecd09a");R(0,56,VW,6,"#a8744a");for(let j=0;j<8;j++)for(let i=0;i<10;i++)R(i*16,62+j*16,16,16,(i+j)%2?"#f7efe0":"#c98d7a");R(56,62,48,114,"#b8434f");R(59,62,42,114,"#d85a64");R(3,8,30,30,D);for(let j=0;j<3;j++)for(let i=0;i<3;i++){R(5+i*9,10+j*9,8,8,"#c9a34a");R(7+i*9,12+j*9,4,1,D)}lift(62,16,0);R(112,8,40,28,D);R(114,10,36,24,"#8fd0f0");R(114,26,36,8,"#5fae68");R(120,20,8,8,"#d9573f");R(134,17,8,11,"#c98d7a");R(56,170,48,6,"#6b4426")},
  bodies:()=>[[95,()=>{R(2,82,46,20,D);R(3,83,44,18,"#8a5a34");R(3,83,44,4,"#c98d55");g.drawImage(sprite("tm2","ok",Math.floor(X.t*1.5)%2,1,"#8fb7ea"),16,64);R(20,63,10,3,D);R(21,62,8,3,"#ff7a35");R(3,83,44,18,"#8a5a34");R(3,83,44,4,"#c98d55");R(36,78,5,5,"#ffd45c")}],[116,()=>{R(118,98,40,18,D);R(119,99,38,8,"#5f8f6a");R(119,106,38,8,"#7ab08a")}],[70,()=>{R(146,62,10,12,D);R(147,63,8,10,"#d9773f");R(142,46,18,18,D);R(143,47,16,16,"#3f9455");R(146,50,5,4,"#6fc07a")}]],
  over(){if(!Z().lar&&!X.menu){const b=Math.floor(X.t*3)%2;h.fillStyle="#ffd45c";h.beginPath();h.moveTo(84,226+b*6);h.lineTo(116,226+b*6);h.lineTo(100,248+b*6);h.fill()}},
  look(m){if(m.y>146&&m.x>50&&m.x<94)return["Sair",rua];if(m.y<62&&m.x>54&&m.x<92)return["Elevador",()=>panel(0)];if(m.x<62&&m.y>60&&m.y<108)return["Falar com a Cora",()=>X.LAR.cora()];if(m.x<40&&m.y<62)return["Caixas de correio",()=>toast("Cada caixinha tem um nome.")];return null},
  tick(d,m,pad){if(pad&&pad[1]>0&&m.y>=154&&m.x>50&&m.x<94)rua()}})}
/* ---------- elevador: 0 é o térreo, 98 a cobertura e 99 o terraço ---------- */
/* de quantos países são os vizinhos do andar */
const paisesNo=n=>new Set(linha(n).map(p=>p.t==="npc"?window.Paises.DELES[p.r.id]:p.t==="jog"?p.j.p:p.t==="eu"?Z().pais:"").filter(Boolean)).size;
const nota=n=>{const l=Z().lar;if(l?.t==="ap"&&!l.cob&&l.n===n)return"Sua casa";const a=linha(n).find(p=>p.j&&X.REDE.amigo(p.j.id));if(a)return a.j.j;const q=gente(n),c=paisesNo(n);return q?c>1?`${q} moradores, ${c} países`:q===1?"1 morador":`${q} moradores`:"vazio"};
const paraTerraco=cur=>X.REDE.terraco||X.REDE.dono?ride(cur,99):toast("O terraço está fechado agora.");
const casa=cur=>Z().lar.cob?ride(cur,98):Z().lar.n===cur?hall(cur,emFrente(Z().lar.i)):ride(cur,Z().lar.n,emFrente(Z().lar.i));
function panel(cur){const l=Z().lar,c=X.REDE.cobertura;open("Elevador",[],[
 ...(l?.t==="ap"?[["Minha casa",()=>casa(cur),0,l.cob?"cobertura":`${l.n}º andar`]]:[]),...(cur!==99?[["Terraço",()=>paraTerraco(cur),0,X.REDE.terraco?"★":"fechado"]]:[]),...(cur?[["Térreo",()=>ride(cur,0)]]:[]),
 ["Escolher o andar",()=>faixas("Escolher o andar",()=>panel(cur),nota,n=>n===cur?V():ride(cur,n))],...(X.REDE.on()?[["Procurar morador",()=>procura(cur)]]:[]),
 ...(l?.cob?[]:[["Cobertura",()=>open("Cobertura",[c?`Aqui mora ${c.j}.`:"A porta está trancada.","Só sobe quem é convidado."],[...(c?[["Ver quem é",()=>X.REDE.perfil(c.id)]]:[]),["Voltar",()=>panel(cur)]]),0,c?c.j:""]]),["Voltar",V]])}
function procura(cur){V();api.digita("Nome do jogador",10,s=>{const q=s.trim().toUpperCase(),p=X.REDE.acha(q);if(!p)return toast("Ninguém com esse nome mora no prédio.");if(p.n==null)return X.REDE.perfil(p.id);open(p.j,[`Mora no ${p.n}º andar, porta ${p.i+1}.`],[["Ir até lá",()=>p.n===cur?hall(cur,emFrente(p.i)):ride(cur,p.n,emFrente(p.i))],["Voltar",()=>panel(cur)]])})}
function ride(a,b,at){V();X.TER.para();const t0=X.t,nc=andares()+1,nf=nc+2,al=q=>q===99?nf:q===98?nc:q,A0=al(a),B0=al(b),T1=1.2+Math.min(3,Math.abs(A0-B0)*.35);api.tune([[1300,120],[1700,200]]);X.scene={tip:"Subindo e descendo…",draw(){const q=clamp((X.t-t0)/T1,0,1),sh=q<1?Math.round(Math.sin(X.t*40)*.6):0;R(0,0,VW,VH,"#8a5a34");R(8,10+sh,144,160,"#c98d55");R(12,14+sh,136,152,"#e8c79a");R(76,14+sh,8,152,"#c9ab70");R(60,20+sh,40,18,D);R(62,22+sh,36,14,"#33291f");R(20,120+sh,120,3,"#a8744a");g.drawImage(sprite(X.my.f,"ok",Math.floor(X.t*2)%2,0,X.my.col),71,132+sh);C.dress(g,X.my.f,72,133+sh,Z().wear)},over(){const q=clamp((X.t-t0)/T1,0,1),n=Math.round(A0+(B0-A0)*q);h.font=F(52,700);h.textAlign="center";h.textBaseline="middle";h.fillStyle="#ff9a4a";h.fillText(n===0?"T":n===nf?"★":n>=nc?"C":String(n),320,118)},tick(){if(X.t-t0>T1){api.tune([[2000,80],[1600,160]]);X.scene=null;b===0?tower({x:72,y:58}):b===99?X.TER.roof():b===98?cobertura():hall(b,at)}},key(){}}}
/* a cobertura: pelo elevador do prédio chega embaixo; pelo particular, em cima */
const cobertura=o=>X.CASA.room(null,()=>tower({x:72,y:58}),o);
/* ---------- corredor ---------- */
const COR=[["#dbe8d0","#c9dabb"],["#e6dcf2","#d6c8e8"],["#f7e0d0","#eccdb8"],["#d3e6f0","#c0d8e6"],["#f2ecc8","#e6dda8"],["#f2d3dc","#e6c0cc"]];
function hall(n,at){const bk=i=>()=>hall(n,emFrente(i)),aceso=p=>p.t==="eu"||p.t==="npc"&&X.awake(p.r)||p.t==="jog"&&p.j.on;C.inner({lug:"a"+n,name:`${n}º andar`,W,luz:()=>[...linha(n).map((_,i)=>[X0(i)+36,38,34,"#ffd38c",1]),[EL+18,112,90,"#ffdcae",.5],[70,112,80,"#ffdcae",.4],[W-70,112,80,"#ffdcae",.4]],tip:"Toque a campainha de qualquer porta.",at:at||{x:EL+10,y:138},box:[2,64,W-18,146],hit:()=>false,
  draw(){const c=COR[n%6];R(0,0,W,72,c[0]);for(let i=0;i<W/10;i++)R(i*10,0,4,72,c[1]);R(0,68,W,5,"#8a5a34");R(0,73,W,103,"#a8744a");R(0,84,W,56,"#7a5fc0");R(0,87,W,50,"#8f76d2");for(let i=0;i<W/16;i++)R(4+i*16,110,8,4,"#c9b8ff");
   linha(n).forEach((p,i)=>{const x=X0(i),me=p.t==="eu",on=aceso(p);R(x,22,30,48,D);R(x+1,23,28,46,me?"#ff7a35":p.t==="livre"?"#d9c9a3":p.t==="foi"?"#8f8a86":["#d9573f","#3f78b5","#4f8f5a"][(i+n)%3]);R(x+4,28,22,14,"#0002");R(x+4,46,22,18,"#0002");R(x+23,45,3,3,"#ffe27a");R(x+33,42,5,7,D);R(x+34,43,3,5,on?"#ffe27a":"#6b6f86");R(x-4,10,38,10,D);R(x-3,11,36,8,me?"#ffe27a":p.t==="livre"?"#bfe8b0":p.t==="jog"?X.REDE.amigo(p.j.id)?"#ffc9d2":"#d8e8ff":"#fff6dc");if(on)R(x+2,69,26,2,"#ffe9a0");if(me)X.DAT.porta(x,X.DAT.cod(),Z().pais);else if(p.t==="jog")X.DAT.porta(x,p.j.dp,p.j.p);else R(x+4,71,22,4,"#d9773f");if(me){const b=Math.floor(X.t*2)%2;R(x+11,32-b,8,1,"#fff");R(x+9,33-b,12,1,"#fff");R(x+10,34-b,10,6,"#fff")}});R(EL,142,36,34,D);R(EL+2,144,32,32,"#aeb8c4");R(EL+17,144,1,32,D)},
  over(m,c){h.textAlign="center";h.textBaseline="middle";h.font=F(25,600);linha(n).forEach((p,i)=>{h.fillStyle=D;h.fillText(p.t==="jog"?p.j.j||tr("Ocupado"):tr(p.t==="eu"?"Sua casa":p.t==="livre"?"Livre":p.t==="npc"?p.r.n:"Mudou-se"),(X0(i)+15-c)*4,61,138);if(p.t==="eu")X.DAT.portaFina(X0(i),X.DAT.cod(),Z().pais,c);else if(p.t==="jog")X.DAT.portaFina(X0(i),p.j.dp,p.j.p,c);const s=p.t==="jog"?p.j.ins:p.t==="eu"?Z().insP:"";if(s)X.ECO.selo(s,(X0(i)+15-c)*4,192,44)})},
  look(m){if(m.y>124&&m.x>EL-10&&m.x<EL+32)return["Elevador",()=>panel(n)];if(m.y>=76)return null;const i=linha(n).findIndex((_,i)=>m.x+8>X0(i)-4&&m.x+8<X0(i)+36);if(i<0)return null;const p=porta(n,i);
   if(p.t==="eu")return["Sua casa",()=>X.CASA.room(null,bk(i))];if(p.t==="livre")return["Porta livre",()=>X.LAR.flat(n,i,()=>X.CASA.room(null,bk(i)))];if(p.t==="foi")return["Porta trancada",()=>toast(`${p.r.n} se mudou para a rua.`)];
   if(p.t==="jog")return p.j.id?[p.j.j,()=>X.REDE.perfil(p.j.id)]:["Porta trancada",()=>toast("Ninguém atende.")];return[`Casa de ${p.r.n}`,()=>C.ring(p.r,bk(i))]}})}
/* ---------- a fachada: tão alta que o topo só aparece andando para o norte ---------- */
const PA=5,BASE=26,tela=mk(64,300),q=tela.getContext("2d");let feita=-1;
function pinta(){const N=Math.min(andares(),38),nt=night()>.4,H=BASE+N*PA+34,y0=300-H,r=(x,y,w,l,f)=>{q.fillStyle=f;q.fillRect(x,y,w,l)},t=Math.floor(X.t/30);q.clearRect(0,0,64,300);
 const L=7,yC=y0+12;/* a cobertura, recuada e toda de vidro */
 r(L+5,yC,40,22,D);r(L+6,yC+1,38,20,"#f4ead6");for(const[y,s]of[[yC+3,0],[yC+13,1]]){r(L+8,y,34,6,D);for(let i=0;i<8;i++)r(L+9+i*4,y+1,3,4,nt?hash(i,s,t)<.8?"#ffe9a0":"#39406b":i%3?"#a9dcf2":"#dff4ff")}r(L+5,yC+10,40,1,"#c9a34a");
 /* o terraço */
 r(L+2,yC-2,46,3,D);r(L+3,yC-2,44,1,"#e8d3a2");r(L+7,yC-11,1,9,D);r(L+42,yC-11,1,9,D);for(let i=0;i<8;i++)r(L+8+i*4.4,yC-10+(i>1&&i<6?2:1),2,2,nt?PCOL[(i*2+Math.floor(X.t*2))%10]:"#fff6dc");r(L+12,yC-6,9,4,D);r(L+13,yC-5,7,3,"#ff7a35");r(L+30,yC-8,8,6,D);r(L+31,yC-7,6,5,"#8a90ad");
 /* o corpo */
 const yT=yC+22,hT=300-yT;r(L-1,yT,52,hT,D);r(L,yT+1,50,hT-1,"#c98d7a");r(L+20,yT+1,10,hT-BASE,"#d9a48f");r(L-2,yT-1,54,3,D);r(L-1,yT,52,1,"#f2d9a8");
 for(let n=0;n<N;n++){const y=300-BASE-(n+1)*PA;if(n%7===0&&n)r(L,y+4,50,1,"#f2d9a8");for(let i=0;i<8;i++){const x=L+2+i*6;r(x,y+1,4,3,nt?hash(i,n,t)<.5?"#ffe27a":"#39406b":(i+n)%5?"#9fd3ea":"#d8f0f8")}}
 /* a portaria */
 r(L,300-BASE,50,1,D);r(L+16,300-22,18,22,D);r(L+17,300-21,16,21,"#6b4426");r(L+18,300-19,6,18,"#9fd3ea");r(L+26,300-19,6,18,"#9fd3ea");r(L+12,300-27,26,6,D);r(L+13,300-26,24,4,"#ff7a35");for(const x of[L+3,L+39]){r(x,300-17,9,11,D);r(x+1,300-16,7,9,nt?"#ffe27a":"#9fd3ea")}}
function fachada(o,x,y){const k=Math.floor(X.t*2);if(k!==feita){feita=k;pinta()}const m=X.my,atras=m&&m.py<19.5&&m.py>5&&Math.abs(m.px-32.3)<2.6;R(x-2,y+61,54,4,"#0003");if(atras)g.globalAlpha=.35;g.drawImage(tela,x-8,y+64-300);g.globalAlpha=1}
return{TORRE,andares,porta,vagas,livres,gente,faixas,lift,tower,panel,ride,hall,cobertura,fachada,emFrente,paraTerraco}};
