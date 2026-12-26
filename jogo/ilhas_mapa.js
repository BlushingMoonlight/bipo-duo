/* O mar do sul: o Porto do Mundo, as seis ilhas e a ilhota que ninguém marcou no mapa. Fica embaixo das Fundezas na grade (linhas 148 a
   203), e só se chega de barca. O terras.js chama isto antes de fechar o mapa. */
window.IlhasMapa=({set,ret,oval,trilha,poe,at,hash,vago,solid,N,O,MURO})=>{
const S0=148,S1=204;MURO.add(40);
/* onde alguém mora ou há algo a achar: nenhuma peça nasce em cima nem em volta */
const RES=new Set();for(const[x,y]of[[60,167],[100,162],[126,159],[157,160],[57,189],[91,190],[127,188],[113,157],[143,156],[69,186],[85,187],[51,165],[101,155],[134,159],[153,162],[161,161],[62,190],[66,190],[88,192],[104,190],[123,187],[161,190]])for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)RES.add((y+j)*N+x+i);
/* na Costa Quebrada: o Jonas, os bilhetes e as pistas de antes */
for(const[x,y]of[[124,62],[156,63],[145,63],[167,61],[172,62],[153,63],[167,62],[142,68],[122,62],[156,62]])for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)RES.add((y+j)*N+x+i);
for(let y=S0;y<S1;y++)for(let x=44;x<N;x++)set(x,y,3);
/* 36 areia negra, 37 neve, 38 gelo, 39 cascalho riscado, 40 lava, 41 grama com pétalas, 42 pedra clara, 43 musgo que brilha */
const ilha=(cx,cy,rx,ry,v,areia=9)=>{oval(cx,cy,rx+2,ry+1.7,10);oval(cx,cy,rx+.9,ry+.8,areia);oval(cx,cy,rx,ry,v)};
const pier=(x,y,h,id)=>{ret(x,y,2,h,32);poe("barcaF",x+2,y+h-2,3,2,{id,s:0})};
/* espalha: [peça, peso, largura, altura, sólida], só em cima dos quadros pedidos e longe do caminho */
const semear=(x0,y0,w,h,q,chao,l,sal)=>{const tt=l.reduce((a,i)=>a+i[1],0);for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){if(hash(x,y,sal)>q)continue;let u=hash(x,y,sal+1)*tt,k=l[0];for(const i of l)if((u-=i[1])<0){k=i;break}const[p,,a=1,b=1,so=1]=k;let ok=true;for(let j=-1;j<=b&&ok;j++)for(let i=-1;i<=a;i++){const v=at(x+i,y+j),d=i>=0&&i<a&&j>=0&&j<b;if(d&&(!chao.includes(v)||!vago(x+i,y+j)||RES.has((y+j)*N+x+i))){ok=false;break}if(so&&(v===1||v===32||v===42&&!chao.includes(42)))ok=false}if(!ok)continue;if(O.some(o=>(o.y>=S0)===(y>=S0)&&(o.door&&Math.abs(o.door[0]-x)<2&&Math.abs(o.door[1]-y)<2||o.s===0&&x+a>o.x&&x<o.x+o.w&&y+b>o.y&&y<o.y+o.h)))continue;poe(p,x,y,a,b,{c:Math.floor(hash(x,y,sal+2)*4),...(so?{}:{s:0})})}};
/* ---------- Porto do Mundo: canal, jardim e mercado ---------- */
ret(46,152,40,25,42);ret(47,157,38,3,35);ret(46,160,40,2,3);ret(64,152,2,25,3);ret(47,162,17,1,35);ret(66,162,19,1,35);
for(const x of[51,58,71,79])ret(x,159,2,4,32);ret(63,157,4,2,32);ret(63,167,4,2,32);
/* dez casas estreitas, cada uma de um país */
[["br",47],["pt",50],["jp",53],["fr",56],["mx",59],["it",67],["de",70],["kr",73],["ng",76],["in",79]].forEach(([p,x],i)=>poe("casaC",x,153,3,3,{id:"pais_"+p,c:i,door:[x+1,156]}));poe("relogioT",83,153,2,3,{id:"relogioT"});
for(const[x,c]of[[49,0],[55,1],[69,2],[75,3],[82,0]])poe("gondola",x,160,2,1,{s:0,c});poe("gondola",64,164,1,1,{s:0,c:2,v:1});poe("gondola",64,172,1,1,{s:0,c:1,v:1});
for(const x of[50,57,62,70,77,84])poe("posteP",x,158,1,1,{});
/* jardim do portal */
ret(47,163,17,14,41);oval(57,171,4.4,2.6,3);ret(48,173,5,3,39);trilha([[51,163],[51,168],[55,168]],42,1);trilha([[51,168],[49,171]],42,1);trilha([[55,168],[62,168]],42,1);ret(56,169,1,5,32);trilha([[56,174],[60,175]],42,1);
poe("portalV",50,164,3,1,{id:"portalV",s:0});solid[164*N+50]=solid[164*N+52]=1;poe("casaCha",58,163,4,3,{id:"casaCha",door:[59,166]});for(const[x,y]of[[54,166],[53,171],[61,170],[60,173]])poe("lampP",x,y,1,1,{});for(const[x,y]of[[49,174],[51,173],[52,175]])poe("pedraZ",x,y,1,1,{});
for(const[x,y]of[[48,167],[62,173],[55,175],[54,164]])poe("cerej",x,y,1,1,{});for(let x=47;x<50;x++)poe("bambu",x,165,1,1,{});for(let y=169;y<172;y++)poe("bambu",47,y,1,1,{});poe("bambu",63,175);poe("bambu",62,176);
/* mercado dos arcos */
poe("mercado",69,163,13,4,{id:"mercado",sh:2,s:1});const BA=["frutas","flores","temperos","peixes","tecidos","doces"];BA.forEach((b,i)=>poe("bancaM",68+i%3*6,169+Math.floor(i/3)*4,3,1,{id:"b_"+b,c:i}));
semear(67,167,18,10,.62,[42],[["caixote",2],["barril",2],["vasoF",3],["cestaP",2],["pomba",4,1,1,0],["florC",5,1,1,0]],311);semear(47,163,17,13,.7,[41],[["florP",5,1,1,0],["musgoP",5,1,1,0],["pedraP",1]],317);semear(47,157,38,2,.24,[35,42],[["vasoF",3],["bancoP",1]],321);
ret(66,175,1,2,42);pier(65,177,3,"barca_porto");ret(64,175,4,2,32);
/* ---------- Ilha dos Coqueiros ---------- */
ilha(104,160,13,8.2,9);oval(104,157,8,3.6,0);oval(105,161,4.2,2,10);trilha([[103,167],[103,164],[97,162],[96,158],[104,155],[112,158]],1,1);ret(113,158,4,2,32);poe("casaVidro",116,155,6,4,{id:"alu_vidro",door:[117,159]});ret(115,159,7,1,32);
poe("tiki",101,153,1,2,{id:"tiki"});poe("barBamb",107,154,3,2,{id:"barBamb"});for(const[x,y]of[[95,163],[109,164]])poe("redeC",x,y,2,1,{s:0});for(const[x,y]of[[99,164],[111,161],[93,160]])poe("guardaS",x,y,1,1,{});pier(103,168,5,"barca_coco");
semear(89,150,30,20,.6,[9,0],[["coqueiro",5],["coco",3,1,1,0],["conchaG",3,1,1,0],["hibisco",3],["castelinho",1],["pranchaP",1],["estrelaM",2,1,1,0]],331);
/* ---------- Ilha do Vulcão ---------- */
ilha(134.5,161,12.2,9,36,36);poe("vulcao",129,152,8,6,{id:"vulcao",sh:4});trilha([[134,158],[134,161],[139,163]],40,1);oval(140,164,2.4,1.5,40);oval(126,163,2.8,1.6,15);oval(130,167,2.2,1.2,15);trilha([[132,169],[132,165],[127,160],[125,158]],1,1);trilha([[132,165],[137,167],[143,161],[143,156]],1,1);poe("forno",124,155,2,2,{id:"forno"});poe("ovoP",144,155,1,1,{id:"ovoP"});pier(131,170,4,"barca_vulcao");
semear(117,151,32,20,.58,[36],[["fumarola",5,1,1,0],["obsid",3],["pedrinhaV",5,1,1,0],["brasaF",4,1,1,0],["colunaB",3],["arvS",1],["rochaV",3]],341);
/* ---------- Ilha das Flores ---------- */
ilha(161,160,11.5,8.4,41);trilha([[160,168],[160,163],[154,160],[155,155],[163,154],[168,158],[160,163]],42,1);poe("coreto",160,157,3,3,{id:"coreto",door:[161,160]});poe("fonteF",165,160,2,2,{id:"fonteF"});for(const[x,y]of[[152,163],[153,164],[151,162]])poe("colmeia",x,y,1,1,{});poe("arcoF",160,165,2,1,{s:0});pier(160,169,4,"barca_flor");
for(const[x,y,c]of[[156,162,0],[156,164,1],[163,164,2],[166,163,3],[157,157,1],[164,151,2],[158,152,3]])if(vago(x,y)&&vago(x+1,y))poe("canteiroF",x,y,2,1,{c});
semear(148,150,26,19,.62,[41],[["cerej",3],["florP",6,1,1,0],["tulipa",5,1,1,0],["sebe",2],["cogum1",1,1,1,0],["borbo",2,1,1,0]],351);
/* ---------- Ilha Gelada ---------- */
ilha(60,191,13.5,8.5,37,37);oval(64,188,4.4,2.6,38);oval(53,193,2.6,1.5,38);trilha([[59,198],[59,194],[55,189],[57,184],[66,184],[70,190]],1,1);poe("iglu",55,185,3,2,{id:"iglu",door:[56,187]});poe("arcoG",65,184,3,1,{id:"arcoG",s:0,sh:1});poe("bonecoN",61,186,1,1,{id:"bonecoN"});poe("foca",63,188,2,1,{id:"foca",s:0});poe("trenoG",68,192,2,1,{id:"trenoG"});pier(58,199,4,"barca_gelo");
semear(44,180,33,20,.55,[37],[["pinhoN",5],["gelo",3],["cristalG",3],["montN",3,1,1,0],["pegada",3,1,1,0],["floco",4,1,1,0],["rochaN",2]],361);
/* ---------- Ilha dos Piratas ---------- */
ilha(95,190,14,9,9);oval(93,187,9,4.4,0);oval(103,193,2.5,1.4,10);trilha([[94,198],[94,193],[88,189],[90,184],[99,184],[104,189]],1,1);poe("navioP",99,180,8,4,{id:"navioP",sh:3});poe("caveiraR",84,183,4,3,{id:"caveiraR"});poe("canhao",96,194,2,1,{id:"canhao"});poe("canhao",91,195,2,1,{});poe("bauP",105,190,1,1,{id:"bauP"});poe("mastro",87,192,1,2,{id:"mastro"});pier(93,199,4,"barca_pirata");
semear(79,180,32,19,.6,[9,0],[["coqueiro",4],["barril",4],["caixote",3],["xis",2,1,1,0],["osso2",2,1,1,0],["bandeiraP",2],["garrafaP",2,1,1,0],["conchaG",4,1,1,0],["rochaV",1]],371);
/* ---------- Ilha das Estrelas ---------- */
ilha(131,190,14,9,43);trilha([[130,198],[130,194],[124,190],[126,184],[136,184],[141,190],[130,194]],42,1);poe("cupula",129,182,4,3,{id:"cupula",door:[130,185]});poe("meteoro",138,187,2,2,{id:"meteoro"});poe("circuloP",122,186,3,3,{id:"circuloP",s:0});oval(134,192,2.6,1.4,3);pier(129,199,4,"barca_estrela");
semear(115,180,33,20,.58,[43],[["cogumL1",4,1,1,0],["florN",8,1,1,0],["pedraE",4],["cristalE",3],["arvE",4],["lumiP",2]],381);
/* ---------- a ilhota ---------- */
ilha(161,190,5.4,3.4,0);poe("coqueiro",158,188,1,1,{c:0});poe("coqueiro",164,189,1,1,{c:1});poe("conchaV",161,188,1,1,{id:"conchaV"});pier(160,194,3,"barca_ilhota");
return{semear,S0,S1,cais:[[66,177],[103,169],[131,171],[160,170],[58,200],[93,200],[129,200],[160,195]]}};

/* A Costa Quebrada, refeita: cada pedaço da praia do leste tem a sua cara, do pântano ao farol. */
window.CostaMapa=({ret,oval,trilha,poe,at,hash,vago,N,C,O},costa,semear)=>{
/* poças da maré */
for(const[x,y,a,b]of[[53,64,2.2,1.1],[60,65,2.6,1.2],[66,65,1.8,1]])oval(x,y,a,b,10,[7,9]);for(const[x,y]of[[51,63],[56,64],[62,64],[65,63],[69,64]])poe("pocaM",x,y,1,1,{s:0});
/* estaleiro: passarela, cascos e palafitas */
for(let x=72;x<92;x++)ret(x,62,1,1,32);for(const x of[74,81,88]){ret(x+1,61,1,1,32);poe("palafita",x,58,3,3,{id:"pala"+x,c:x%3,door:[x+1,61]})};for(const[x,y,c]of[[73,63,0],[79,64,1],[85,63,2]])poe("casco",x,y,4,2,{c});for(const x of[78,85])poe("varalP",x,60,2,1,{});for(const x of[72,79,86,91])poe("posteP",x,61,1,1);
/* o arco e as agulhas de pedra */
poe("arcoMar",105,62,5,3,{id:"arcoMar",s:0});for(const[x,y]of[[108,68],[112,69],[104,68],[115,70]])if(at(x,y)===10)poe("agulha",x,y,1,1);poe("agulha",103,61);poe("agulha",112,62);
/* porto: a barca que leva às ilhas */
poe("barcaF",126,71,3,2,{id:"barca_costa",s:0});for(const x of[118,124,131])poe("posteP",x,61,1,1);poe("bancaM",127,59,3,1,{c:3});
/* o que sobrou do naufrágio */
for(const[k,x,y,w,h]of[["mastro",139,62,1,2],["bauP",140,66,1,1],["caveira2",151,66,1,1],["canhao",136,64,2,1],["mastro",151,60,1,2]])poe(k,x,y,w,h);
/* o farol particular e o jardim dele */
poe("casaFarol",155,59,4,3,{id:"alu_farol",door:[156,62]});for(let x=160;x<165;x++)poe("cerca",x,59,1,1);
for(const[x0,x1,l]of[[48,72,[["pocaM",3,1,1,0],["rochaV",3],["algaM",6,1,1,0],["caranguejo",4,1,1,0],["conchaG",6,1,1,0],["estrelaM",4,1,1,0],["capimM",5,1,1,0]]],[72,98,[["barril",3],["caixote",3],["rede2",3],["capimM",6,1,1,0],["conchaG",4,1,1,0],["caranguejo",2,1,1,0],["gaivota",4,1,1,0],["cestaP",2]]],[98,117,[["agulha",4],["rochaV",3],["capimM",6,1,1,0],["gaivota",4,1,1,0],["conchaG",5,1,1,0],["algaM",4,1,1,0]]],[117,134,[["barril",4],["caixote",3],["gaivota",5,1,1,0],["conchaG",4,1,1,0],["capimM",3,1,1,0]]],[134,154,[["osso2",3,1,1,0],["garrafaP",4,1,1,0],["barril",3],["algaM",5,1,1,0],["conchaG",4,1,1,0],["rochaV",2],["bandeiraP",1],["gaivota",3,1,1,0]]],[154,175,[["hibisco",4],["florP",7,1,1,0],["capimM",6,1,1,0],["conchaG",4,1,1,0],["gaivota",3,1,1,0],["sebe",2],["borbo",2,1,1,0]]]])semear(x0,58,x1-x0,14,.52,[7,9,0],l,391+x0)};
