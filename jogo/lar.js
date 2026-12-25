/* Moradia: onde ele mora, como se muda, quantos cômodos tem, e os primeiros passos na cidade. */
window.LarMod=function(X,C){
"use strict";
const{api,S,Z,h,F,one,clamp,open,shut,toast,emote,pts,diary,day,bar,HP,D,Q,at}=X,tr=s=>X.tr(s);
const PC=1500,PQ=800,PT=100,has=()=>Z().lar||null,casa=()=>Z().lar?.t==="casa";
/* quem já tinha comprado móveis antes desta versão fica com a casa da rua */
function enter(){const z=Z();tq=null;X.hold=false;if(z.lar===undefined){const n=Object.values(z.fur).reduce((a,b)=>a+b,0);if(n>3){z.lar={t:"casa"};z.casa=1}else z.lar=null}X.CASA.meus();if(z.ps&&z.jb==null&&PASS.every(s=>s.id==="monte"||z.ps[s.id]))z.jb=1;if(!z.ps){z.ps={};for(const s of PASS)if(s.ok(z))z.ps[s.id]=1}}
const addr=l=>!l?"":l.cob?"Cobertura":l.t==="casa"?"Casa da rua":`${l.n}º andar, porta ${l.i+1}`;
/* ---------- mudança ---------- */
function mudar(l,then){const z=Z(),f=!z.lar,men=z.lar?.t==="casa"&&l.t==="ap";z.lar=l;X.CASA.meus();z.v7=1;api.save();api.tune(api.SOM.evo);emote(X.my,"heart",4);diary(l.cob?"mudou para a cobertura do prédio":l.t==="casa"?"mudou para a casa da rua":`mudou para o ${l.n}º andar do prédio`);open(f?"Casa nova!":"Mudança feita!",[f?"A chave é dele, e já vem mobiliada!":men?"O que não coube ficou guardado.":"Os móveis foram junto."],[["Ver a casa",()=>{X.menuOff();then?then():visit()}]],{art:chave,ah:130})}
const chave=y=>{const r=(a,b,w,q,f)=>{h.fillStyle=f;h.fillRect(256+a*8,y+b*8,w*8,q*8)};r(0,3,8,9,D);r(1,4,6,7,"#ffc21f");r(3,6,2,3,"#fff8e6");r(7,6,9,3,D);r(7,7,8,1,"#ffc21f");r(11,8,3,4,D);r(12,8,1,3,"#ffc21f")};
/* o servidor deu outra porta: a escolhida já tinha dono. O que ele pagou volta. */
function corrige(n,i){const z=Z();z.lar={t:"ap",n,i};S().pts+=z.pgP||0;z.pgP=0;api.save();toast(`Aquela porta já tinha dono. Agora ele mora no ${n}º andar, porta ${i+1}.`,7000)}
function flat(n,i,then){const z=Z(),mv=z.lar;if(mv&&mv.t==="ap"&&!mv.cob&&mv.n===n&&mv.i===i)return;const p=mv?PT:0;open(`${n}º andar, porta ${i+1}`,[mv?`A mudança custa ${PT} moedas. Os móveis vão junto.`:"Está livre. Morar no prédio é de graça!"],[["Morar aqui",()=>{if(S().pts<p)return open("Mudança",["Faltam moedas."],[["Certo",()=>X.menuOff()]]);S().pts-=p;z.pgP=p;mudar({t:"ap",n,i},then)}],["Agora não",()=>X.menuOff()]])}
/* porteira */
const B=X.PREDIO,entra=(n,i)=>flat(n,i,()=>B.ride(0,n,B.emFrente(i)));
/* a melhor porta livre: no andar de um amigo ou, sem amigo, onde já mora mais gente */
function melhor(){const v=B.vagas(),nt={};for(const[n]of v)nt[n]??=B.gente(n)+(X.REDE.amigosNo(n)?20:0);return v.sort((a,b)=>nt[b[0]]-nt[a[0]]||a[0]-b[0])[0]}
function cora(){const z=Z(),l=z.lar,V=()=>X.menuOff(),dono=X.REDE.dono&&!l?.cob?[["Morar na cobertura",()=>cobre()]]:[],
 pick=()=>open("Portas livres",[],[["Escolha por mim",()=>entra(...melhor())],["Escolher o andar",()=>B.faixas("Escolher o andar",pick,n=>{const q=B.livres(n);return q?q===1?"1 livre":`${q} livres`:"cheio"},n=>{const v=B.vagas().filter(q=>q[0]===n);open(`${n}º andar`,v.length?[]:["Este andar está cheio."],[...v.map(([a,i])=>[`Porta ${i+1}`,()=>entra(a,i)]),["Voltar",pick]])})],["Voltar",cora]]);
 if(!l)return open("Cora",["Bem-vindo! Morar aqui é de graça.","É só escolher uma porta livre."],[...dono,["Escolher apartamento",pick],["Só estou olhando",V]]);
 open("Cora",[one(["O elevador está uma beleza hoje.","De noite o terraço acende todo. Suba lá!","No terraço tem bar, piscina e uma jukebox.","O pôr do sol lá de cima é das 17 às 19 horas.","Sexta e sábado tem festa no terraço."])],[...(l.t==="ap"?[["Ir para casa",()=>l.cob?B.ride(0,98):B.ride(0,l.n,B.emFrente(l.i)),0,l.cob?"cobertura":`${l.n}º andar`],...dono,...(l.cob?[]:[["Trocar de apartamento",pick,0,PT+" ●"]])]:[...dono,["Morar no prédio",pick,0,PT+" ●"]]),["Aumentar a casa",aumentar,0,z.comodo||l.cob?"feito":PQ+" ●"],["Tchau",V]])}
/* a cobertura é só do dono do jogo: quem diz é o servidor */
const cobre=()=>mudar({t:"ap",n:B.andares()+1,i:0,cob:1},()=>B.ride(0,98));
const oferta=()=>open("A cobertura é sua!",["Dois andares, com escada por dentro.","E um elevador só seu para o terraço."],[["Mudar para lá",()=>mudar({t:"ap",n:B.andares()+1,i:0,cob:1},()=>visit())],["Depois",()=>X.menuOff()]]);
function aumentar(){const z=Z(),b=()=>X.menuOff();if(!z.lar)return toast("Primeiro arranje uma casa.");if(z.comodo||z.lar.cob)return open("Aumentar a casa",["A casa já está do maior tamanho."],[["Certo",b]]);open("Aumentar a casa",["Ganha um ateliê, ao lado do quarto.",`Custa ${PQ} moedas. Você tem ${S().pts}.`],[["Construir",()=>{if(S().pts<PQ)return open("Aumentar a casa",["Faltam moedas."],[["Certo",b]]);S().pts-=PQ;z.comodo=1;X.CASA.meus();X.scene?.own&&X.scene.obra();api.tune(api.SOM.evo);api.save();diary("ganhou um cômodo novo");open("Obra pronta!",["O ateliê já está mobiliado."],[["Oba!",b]])}],["Agora não",b]])}
/* ---------- casa da rua ---------- */
function rua(){const z=Z();if(casa())return C.room();if(z.casa)return open("Casa da rua",["Ela é sua, mas ele mora no prédio."],[["Morar aqui",()=>mudar({t:"casa"},()=>C.room())],["Agora não",shut]]);open("Casa à venda",["Dois quartos, sala, cozinha e quintal.",`Preço: ${PC} moedas. Você tem ${S().pts}.`],[["Comprar",()=>{if(S().pts<PC)return open("Casa à venda",["Ainda faltam moedas.","Peixes, conchas e jogos ajudam a juntar."]);S().pts-=PC;z.casa=1;mudar({t:"casa"},()=>C.room())}],["Agora não",shut]])}
/* ---------- botão Casa ---------- */
const porta=()=>casa()?[26,35]:[32,20];
function visit(o){X.menuOff();X.scene=null;const m=X.my;m.boat=false;m.bike=false;m.rest=null;X.place(m,...porta());X.touch();casa()?C.room(null,null,o):Z().lar.cob?B.cobertura(o):C.room(null,()=>B.hall(Z().lar.n,B.emFrente(Z().lar.i)),o)}
/* o teletransporte quântico: ele vira pontinhos de luz onde está e se junta de novo em casa */
let tq=null;const indo=()=>!!tq&&!tq.foi;
function quantico(o,dep){if(tq&&!tq.foi)return;X.menuOff();tq={t0:X.t,o,dep};X.my.path=[];X.dest=null;X.hold=true;api.tune([[700,60],[900,60],[1200,60],[1600,60],[2100,60],[2800,120]])}
function passa(){if(!tq)return;const q=X.t-tq.t0;if(!tq.foi&&q>.85){const{o,dep,vai}=tq;tq.foi=1;tq.t0=X.t;X.hold=false;vai?vai():Z().lar&&visit(o||undefined);dep?.();api.tune([[2800,60],[2100,60],[1600,60],[2400,160]])}else if(tq.foi&&q>.7)tq=null}
const CQ=["#8fd8ff","#ffffff","#c9b8ff","#ffd0f0","#a8ffe0"];
function pontos(){if(!tq)return;const v=tq.foi,q=Math.min(1,(X.t-tq.t0)/(v?.7:.85)),e=v?1-q:q,c=X.cam,s=X.scene,m=X.my,cx=s?.me?(s.me.x+8-clamp(s.me.x+8-80,0,Math.max(0,(s.W||160)-160)))*4:(m.px*Q-c.x+8)*4,cy=s?.me?s.me.y*4+20:(m.py*Q-c.y+8)*4;
 for(let i=0;i<64;i++){const a=i*2.4+e*5,r=(10+(i*37%90))*e*2.2,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.7-e*(i*53%160)+((i*29)%60-30)*(1-e),z=i%3?8:12;h.globalAlpha=Math.min(1,1.5-e);h.fillStyle=CQ[i%5];h.fillRect(Math.round(x/4)*4,Math.round(y/4)*4,z,z)}
 const f=v?1-q:Math.max(0,q*1.6-.6);h.globalAlpha=1;if(f>0){h.fillStyle=`rgba(214,226,255,${(f*.96).toFixed(2)})`;h.fillRect(0,0,640,HP)}}
/* o convite aceito: o mesmo efeito, mas para onde o amigo está */
function salta(e,x,y){if(tq&&!tq.foi)return;if(e==="terraco"&&!X.REDE.terraco)return toast("O terraço está fechado.");if(e==="rua"&&!X.pisa(x,y))return toast("Ele ainda não conhece o caminho até lá.",4500);X.menuOff();tq={t0:X.t,vai(){X.scene=null;const m=X.my;m.boat=false;m.bike=false;m.cav=null;m.rest=null;if(e==="rua"){const l=X.pisa(x,y);X.place(m,l[0],l[1])}else{X.place(m,32,20);e==="terraco"?X.TER.roof():B.tower()}X.touch()}};X.my.path=[];X.dest=null;X.hold=true;api.tune([[700,60],[900,60],[1200,60],[1600,60],[2100,60],[2800,120]])}
function guia(p){if(p[1]>=X.MUNDO.T.M.NF!==X.MUNDO.mar())return X.ILHAS.longe(p);const s=X.scene;if(X.my.boat)return toast("Primeiro desembarque.");if(X.my.y>69&&X.my.y<84&&X.my.x<20&&at(X.my.x,X.my.y)!==4)return toast("Volte de barco primeiro.");X.menuOff();X.scene=null;X.drive(p);toast("Ele está indo. Use as setas para parar.")}
function home(){if(X.my.boat)return toast("Primeiro desembarque.");const z=Z(),sc=X.scene,ap=["Voltar ao aparelho",()=>{shut();api.home()}];if(!z.lar)return open("Casa",["Ele ainda não tem casa na cidade.","A Cora dá a chave, de graça, no prédio."],[["Levar até a Cora",()=>guia([32,20])],ap,["Fechar",()=>X.menuOff()]]);
 open("Casa",[addr(z.lar)],[...(sc?.own?[]:[["Teletransporte quântico",()=>quantico()],["Arrumar os móveis",()=>quantico({ed:1})]]),...(sc?.own||sc?[]:[["Ir andando",()=>guia(porta())]]),ap,["Fechar",()=>X.menuOff()]])}
/* ---------- primeiros passos ---------- */
const PASS=[["casa","Arranje uma casa",["Fale com a Cora, no saguão do prédio.","É de graça!"],[32,20],z=>!!z.lar],
["movel","Arrume um móvel",["Em casa: Menu, Arrumar móveis.","Leve o quadrado a um móvel e aperte A."],"lar",z=>!!z.f1],
["oi","Conheça alguém","Chegue perto de um morador e aperte A.",[22,24],z=>Object.keys(z.fr).length>0],
["peixe","Pesque um peixe",["Na beira do lago, aperte A.","Quando a boia afundar, A de novo."],[14,9],z=>Object.keys(z.fishN).length>0],
["loja","Compre algo para a casa",["Em casa: Menu, Comprar móveis.","Ou na loja, das 8 às 21 horas."],[6,20],z=>!!z.f7],
["visita","Receba uma visita",["Em casa: Menu, Convidar alguém."],"lar",z=>!!z.f2],
["terraco","Toque uma música no terraço","Pegue o elevador do prédio até o terraço.",[32,20],z=>!!z.f3],
["praia","Pise na areia da praia","Siga o caminho para o sul da rua.",[21,50],z=>!!z.f4],
["monte","Suba a montanha","O teleférico sai do fim da rua, à esquerda.",[6,42],z=>!!z.f9]].map(a=>({id:a[0],n:a[1],d:a[2],go:a[3],ok:a[4]}));
const prox=()=>PASS.find(s=>!Z().ps?.[s.id]);
let ck=0;function tick(d){const z=Z();passa();if(X.my.y>=50&&X.my.y<84&&!z.f4)z.f4=1;if((ck-=d)>0||!z.ps)return;ck=.6;if(X.menu||X.scene&&!X.scene.walking)return;const s=PASS.find(s=>!z.ps[s.id]&&s.ok(z));if(!s)return;z.ps[s.id]=1;pts(40);api.tune(api.SOM.good);if(!prox()&&!z.jb){z.jb=1;z.fur.juke=(z.fur.juke||0)+1;pts(200);toast("Todos os passos feitos! Ganhou uma jukebox para a casa.",6500);diary("aprendeu tudo sobre a cidade")}else toast("Passo feito! +40 moedas",3500);api.save()}
const leva=s=>{const q=X.hour();if(s.go==="lar"||s.id==="loja"&&Z().lar&&(q<8||q>=21)){if(!Z().lar)return guia([32,20]);return visit()}guia(s.go)};
function passos(){const z=Z();open("Primeiros passos",[],[...PASS.map(s=>[s.n,()=>open(s.n,[].concat(s.d),[...(z.ps[s.id]?[]:[["Levar ele até lá",()=>leva(s)]]),["Voltar",passos]]),0,z.ps[s.id]?"✓":""]),["Dica na tela",()=>{z.psH=!z.psH;api.save();const c=X.menu.cur;passos();X.menu.cur=c},0,z.psH?"não":"sim"],["Fechar",()=>X.menuOff()]]);const i=PASS.findIndex(s=>!z.ps[s.id]);if(i>0)X.menu.cur=i}
function hud(){const z=Z(),s=prox();if(!s||z.psH||C.tt||X.my.boat||X.auto)return;const n=tr(s.n);h.font=F(26,600);const w=Math.min(560,h.measureText(n).width+58);h.fillStyle="#1a1f3acc";h.fillRect(8,50,w,36);const g=X.reg()?[21,X.MT+59]:s.go==="lar"?(z.lar?porta():[32,20]):s.go,a=Math.atan2(g[1]-X.my.py,g[0]-X.my.px),nr=Math.hypot(g[0]-X.my.px,g[1]-X.my.py)<1.5;h.save();h.translate(28,68);if(nr){h.fillStyle="#8be08f";h.beginPath();h.arc(0,0,8,0,7);h.fill()}else{h.rotate(a);h.fillStyle="#ffd45c";h.beginPath();h.moveTo(13,0);h.lineTo(-8,-10);h.lineTo(-8,10);h.fill()}h.restore();h.fillStyle="#fff";h.textAlign="left";h.textBaseline="middle";h.fillText(n,50,69,500)}
function hudIn(y){const z=Z(),s=prox();if(!s||z.psH)return;const n=tr(s.n);h.font=F(26,600);const w=h.measureText(n).width+42;h.fillStyle="#1a1f3acc";h.fillRect(8,y,w,36);h.fillStyle="#ffd45c";h.fillRect(20,y+13,10,10);h.fillStyle="#fff";h.textAlign="left";h.textBaseline="middle";h.fillText(n,38,y+19,560)}
function hello(){const z=Z();if(z.lar&&!z.v7){z.v7=1;return open("Casa reformada!",[casa()?"Agora tem quartos, sala, cozinha e quintal.":"Agora tem quarto, sala, cozinha e sacada.","Já vem mobiliada."],[["Ver como ficou",()=>visit()],["Depois",shut]])}if(z.wel)return;z.wel=1;if(z.lar)return;open("Bem-vindo à cidade!",["Aqui ele mora, passeia e faz amigos.","Primeiro, uma casa. É de graça!"],[["Ir até o prédio",()=>guia([32,20])],["Explorar sozinho",shut]])}
return{quantico,salta,pontos,indo,guia,has,corrige,oferta,semPago(){Z().pgP=0},casa,enter,cora,flat,rua,home,visit,passos,prox,hud,hudIn,tick,hello,aumentar,addr,porta,PASS}};
