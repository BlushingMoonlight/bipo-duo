/* As terras do leste: tudo o que fica além da rua da praça (colunas 44 a 175). Em cima, a superfície (linhas 0 a 83); embaixo, as
   Fundezas (84 a 147), onde só se chega por escada. Aqui mora o desenho do mapa: chão, regiões, objetos e o que é cada quadro. */
window.Terras=(()=>{"use strict";
const M=window.PracaMapa,{N,C,NB,NH,g,solid,at,hash,Q,D,PAL,treeS,build,mk}=M;
const set=(x,y,v)=>{if(x>=C&&y>=0&&x<N&&y<NH)g[y*N+x]=v},ret=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,v)};
const oval=(cx,cy,rx,ry,v,so)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry,q=a*a+b*b+(hash(x,y,71)-.5)*.16;if(q<1&&(!so||so.includes(at(x,y))))set(x,y,v)}};
/* trilha por pontos, com a largura pedida; no bosque ela é aberta entre as árvores, sem mudar o chão */
const abertos=new Set();
const trilha=(l,v,w=2,nao=[])=>{for(let k=1;k<l.length;k++){let[x,y]=l[k-1];const[a,b]=l[k];const p=()=>{for(let i=0;i<w;i++)for(let j=0;j<w;j++)if(!nao.includes(at(x+i,y+j))){set(x+i,y+j,v);if(v===31)abertos.add((y+j)*N+x+i)}};p();while(x!==a||y!==b){const dx=Math.abs(a-x),dy=Math.abs(b-y);if(dx>dy||dx===dy&&hash(x,y,5)<.5)x+=Math.sign(a-x);else y+=Math.sign(b-y);p()}}};
/* 20 trigo, 21 lama, 22 água parada, 23 terra vermelha, 24 paredão vermelho, 25 laje, 26 chão de caverna, 27 parede de caverna,
   28 chão de cristal, 29 chão de cogumelo, 30 água funda, 31 folhas do bosque, 32 ponte, 33 muro antigo, 34 mosaico, 35 calçamento */
const MURO=new Set([3,11,22,24,27,30,33]);
/* ---------- superfície ---------- */
const costa=x=>66+Math.round(1.8*Math.sin(x*.21)+1.1*Math.sin(x*.093+2)),rio=y=>97+Math.round(4*Math.sin(y*.13)+1.6*Math.sin(y*.31));
ret(C,0,N-C,NB,0);
for(let x=C;x<N;x++){const s=costa(x);for(let y=s-5;y<NB;y++)set(x,y,y<s?7:y===s?9:y<=s+3?10:3)}
/* a serra que separa a praia da vila do pântano */
for(let y=43;y<NB;y++)for(let x=C;x<48+Math.round(hash(y,1,2)*2);x++)set(x,y,y>68?3:11);
for(let y=0;y<27;y++)for(let x=C;x<92;x++)if(hash(x,y,80)<.8&&y<24+3*Math.sin(x*.4))set(x,y,31);
oval(99,10,13,7.5,3);for(let y=16;y<costa(98)+2;y++){const c=rio(y);for(let x=c-1;x<=c+2;x++)set(x,y,3)}
/* campos */
for(const[x,y,w,h]of[[52,28,11,6],[66,28,12,6],[52,40,9,5],[82,29,8,5]])ret(x,y,w,h,20);
/* pântano */
oval(68,56,21,8.5,21);for(const[x,y,a,b]of[[56,55,4,2.2],[64,60,5,2],[73,53,5,2.4],[81,57,4,2.4],[69,56.5,2.6,1.4],[60,51,3,1.4],[77,61,4,1.5]])oval(x,y,a,b,22,[21]);
/* cânion: terra vermelha com paredões em degraus */
for(let y=3;y<46;y++)for(let x=139;x<N;x++)if(x>140+Math.round(2*Math.sin(y*.3)+hash(y,3,3)))set(x,y,23);
for(const[x,y,w]of[[143,9,14],[160,9,14],[141,19,9],[154,19,20],[146,29,20],[170,29,5],[142,38,12],[158,38,16]])for(let i=0;i<w;i++)ret(x+i,y+(hash(x+i,y,9)<.35?1:0),1,2,24);
/* campo dos ventos */
for(let y=47;y<60;y++)for(let x=138;x<N-2;x++)if(at(x,y)===0&&hash(x>>1,y>>1,21)<.34)set(x,y,5);
/* ruínas */
ret(114,15,22,18,25);for(let i=0;i<22;i++){set(114+i,15,33);if(i<9||i>12)set(114+i,32,33)}for(let j=0;j<18;j++){set(114,15+j,33);set(135,15+j,33)}
ret(121,21,8,6,34);ret(124,16,2,3,34);for(const[x,y,w,h]of[[114,24,5,1],[131,24,5,1],[118,19,1,3],[131,19,1,3]])ret(x,y,w,h,33);for(let i=0;i<40;i++){const x=115+Math.floor(hash(i,1,91)*20),y=16+Math.floor(hash(i,2,91)*15);if(at(x,y)===25&&hash(i,3,91)<.6)set(x,y,0)}
/* vila velha */
ret(110,42,18,12,35);
/* caminhos */
const V=[3,33];
trilha([[C,36],[94,36]],1);trilha([[102,36],[118,36],[118,42]],1);ret(rio(36)-1,36,4,2,32);ret(rio(37)-1,36,5,2,32);for(let x=94;x<103;x++)for(const y of[36,37])if(at(x,y)===3)set(x,y,32);else if(at(x,y)!==32)set(x,y,1);
trilha([[123,33],[123,42]],1);trilha([[128,47],[139,47],[139,24],[143,24]],1);ret(141,24,33,2,23);trilha([[139,47],[139,53],[168,53]],1);
trilha([[118,53],[118,60],[124,62]],1);trilha([[70,36],[70,46],[68,48]],1);trilha([[62,36],[62,24]],1);
trilha([[62,24],[56,18],[56,10],[66,6],[76,10],[76,18],[84,20]],31,2);trilha([[62,24],[70,20],[76,18]],31,2);trilha([[70,20],[68,15],[65,13]],31,2);trilha([[65,13],[61,15]],31,2);trilha([[84,20],[90,18]],1);trilha([[71,9],[71,6]],31,2);
trilha([[90,18],[88,14]],1);trilha([[108,18],[108,12],[104,18],[112,24],[112,36]],1,2,V);
/* ---------- objetos ---------- */
const O=[],cel=new Map(),ck=(x,y)=>(x>>3)+"_"+(y>>3),porId={};
const poe=(k,x,y,w=1,h=1,m={})=>{const o={k,x,y,w,h,...m};if(o.s!==0)for(let j=y+h-(o.sh||h);j<y+h;j++)for(let i=x;i<x+w;i++)if(i<N&&j<NH)solid[j*N+i]=1;O.push(o);if(o.id)porId[o.id]=o;const q=ck(x+w/2,y+h);cel.has(q)?cel.get(q).push(o):cel.set(q,[o]);return o};
const perto=(x0,y0,x1,y1)=>{const l=[];for(let b=y0>>3;b<=y1>>3;b++)for(let a=x0>>3;a<=x1>>3;a++){const q=cel.get(a+"_"+b);if(q)l.push(...q)}return l};
const vago=(x,y,m=0)=>{for(let j=y-m;j<=y+m;j++)for(let i=x-m;i<=x+m;i++)if(solid[j*N+i]||MURO.has(at(i,j)))return false;return true};
/* marcos de viagem */
const MARCOS=[["vilaM","Estrada dos campos",50,34],["bosqueM","Fundo do bosque",78,13],["pantM","Beira do pântano",72,47],["velhaM","Vila Velha",116,47],["ruinaM","Ruínas",123,35],["canM","Boca do cânion",142,26],["portoM","Porto quebrado",122,61],["ventoM","Campo dos ventos",158,51],["fundoM","Entrada das Fundezas",58,97],["baixoM","Cidade de Baixo",122,128]];
MARCOS.forEach(([id,n,x,y])=>poe("marco",x,y,1,1,{id,n}));
/* vila velha */
poe("museu",116,38,6,4,{id:"museu",door:[118,42]});poe("casaV",110,38,3,3,{id:"ferraria",q:"v3",door:[111,41]});poe("casaV",125,38,3,3,{id:"cv1",q:"v0",door:[126,41]});poe("casaV",110,51,3,3,{id:"cv2",q:"v1",door:[111,54]});poe("casaV",124,51,3,3,{id:"cv3",q:"v2",door:[125,54]});poe("poco",119,46,2,2,{id:"poco"});poe("quadro",113,44,2,1,{id:"recados"});poe("bigorna",114,41,1,1,{id:"bigorna"});for(const[x,y]of[[112,46],[126,46],[116,52],[122,52]])poe("lanterna",x,y);
/* fazenda, moinho e espantalho */
poe("celeiro",79,30,5,4,{id:"celeiro",door:[81,34]});poe("moinho",85,38,4,5,{id:"moinho",door:[87,43]});poe("espant",58,31,1,1,{id:"espant"});for(let x=51;x<64;x++)if(x!==57)poe("cerca",x,35,1,1);poe("balao",92,41,3,3,{id:"balao"});for(const[x,y]of[[55,42],[58,43],[53,44]])poe("abob",x,y);
/* bosque */
poe("carvalho",65,9,4,4,{id:"carvalho"});poe("anel",55,6,3,3,{id:"anel",s:0});poe("casinha",70,3,3,3,{id:"casa0",door:[71,6]});poe("cogum",60,13,2,2,{});poe("cogum",73,22,2,2,{});poe("cogum",51,14,2,2,{});poe("altar",81,16,1,1,{id:"a_bosque",e:0});poe("tronco",80,18,2,2,{id:"g_tronco",g:"machado"});
/* campos: altar do moinho */
poe("altar",84,44,1,1,{id:"a_campo",e:1});
/* pântano */
poe("altar",69,59,1,1,{id:"a_pant",e:2});poe("sapo",66,54,1,1,{id:"sapo"});poe("cabana",84,51,3,3,{id:"cabana",door:[85,54]});poe("placaL",72,45,1,1,{id:"pl_pant"});
/* lago */
poe("altar",92,18,1,1,{id:"a_lago",e:3});poe("barquinho",109,16,2,1,{id:"barquinho"});
/* ruínas */
poe("pontec",94,36,9,2,{s:0});poe("rochedo",123,33,2,1,{id:"g_ruina",g:"picareta"});for(const[x,y]of[[118,28],[131,28],[120,17],[129,17],[117,21],[133,21]])poe("coluna",x,y);for(const[i,x,y]of[[0,121,21],[1,128,21],[2,121,26],[3,128,26]])poe("estatua",x,y,1,1,{id:"est"+i,i});poe("altar",124,18,1,1,{id:"a_ruina",e:4});poe("mural",125,15,2,1,{id:"mural2"});poe("escada",117,17,2,2,{id:"desce",g:"lanterna"});poe("alcapao",132,17,2,2,{id:"alcapao",s:0});
/* cânion */
poe("ossada",150,13,5,2,{id:"ossada"});poe("gigante",163,3,8,5,{id:"gigante"});poe("arco",156,23,3,2,{id:"arco",sh:1,s:0});poe("tenda2",146,33,3,2,{id:"tenda2"});poe("altar",168,34,1,1,{id:"a_canion",e:5});poe("eco2",171,14,1,1,{id:"eco2"});for(let i=0;i<46;i++){const x=142+Math.floor(hash(i,1,55)*31),y=5+Math.floor(hash(i,2,55)*39);if(at(x,y)===23&&(y<23||y>26)&&vago(x,y,1))poe(hash(i,3,55)<.55?"cacto":"pedraV",x,y)}
/* costa e porto */
ret(118,62,14,3,32);ret(124,64,2,10,32);poe("navio",142,64,8,4,{id:"navio"});poe("farolV",166,57,3,4,{id:"farolV",door:[167,61]});poe("altar",153,62,1,1,{id:"a_costa",e:6});for(const[x,y,k]of[[119,63,"barril"],[120,63,"caixote"],[130,63,"barril"],[131,62,"caixote"],[128,64,"rede2"]])poe(k,x,y);poe("cabine",115,60,3,2,{id:"cabine"});
/* campo dos ventos */
poe("altar",171,49,1,1,{id:"a_vento",e:7});for(const[x,y]of[[146,49],[153,56],[163,48]])poe("catavento",x,y);poe("botao",150,50,1,1,{id:"botao"});poe("pedraRei",160,57,2,1,{id:"pedraRei"});
poe("placaL",48,35,1,1,{id:"pl_leste"});poe("placaL",121,35,1,1,{id:"pl_ruina"});poe("placaL",138,49,1,1,{id:"pl_vento"});poe("placaL",60,23,1,1,{id:"pl_bosque"});
/* as casas de aluguel da terra firme (docs/fluxo/ilhas.md) */
trilha([[73,16],[76,16]],31,1);trilha([[76,42],[76,46],[70,46]],1,1);trilha([[112,7],[112,11],[109,12]],1,1);
poe("casaLago",110,4,4,3,{id:"alu_lago",door:[112,7]});poe("casaVinha",74,39,5,3,{id:"alu_vinha",door:[76,42]});poe("casaArv",71,13,4,3,{id:"alu_arvore",door:[73,16]});for(const y of[43,45])for(let x=78;x<84;x+=2)poe("videira",x,y,2,1);
/* bordas e mato: árvores onde ninguém passa */
const cam=(x,y,m)=>{for(let j=y-m;j<=y+m;j++)for(let i=x-m;i<=x+m;i++){const v=at(i,j);if(v===1||v===32||v===35)return true}return false};
for(let y=0;y<62;y++)for(let x=C;x<N;x++){const v=at(x,y);if(x<46&&y<43&&!(y===36||y===37)||y<2||x>N-3){if(vago(x,y)&&![7,9,10].includes(v))poe(v===23?"pedraV":"arv",x,y);continue}if(!vago(x,y)||O.some(o=>o.door&&Math.abs(o.door[0]-x)<2&&Math.abs(o.door[1]-y)<2))continue;
 if(v===31){let livre=false;for(const[a,b]of[[0,0],[1,0],[0,1],[-1,0],[0,-1]])if(abertos.has((y+b)*N+x+a))livre=true;if(!livre&&hash(x,y,33)<.56)poe("arv",x,y)}
 else if(v===0&&!cam(x,y,1)){const q=hash(x,y,35),d=x>108&&x<138&&y<34?.06:x>136?.035:.075;if(q<d)poe("arv",x,y);else if(q<d+.03)poe("moitaV",x,y);else if(q<d+.036)poe("pedraC",x,y)}
 else if(v===21&&!cam(x,y,1)&&hash(x,y,36)<.13)poe(hash(x,y,37)<.7?"junco":"arvS",x,y)}
/* ---------- as Fundezas ---------- */
const F0=NB,F1=M.NF;for(let y=F0;y<F1;y++)for(let x=C;x<N;x++)set(x,y,27);
const cava=(cx,cy,rx,ry,v=26)=>oval(cx,cy,rx,ry,v),tun=(l,w=2)=>{for(let k=1;k<l.length;k++){let[x,y]=l[k-1];const[a,b]=l[k];const p=()=>{for(let i=-1;i<=w;i++)for(let j=-1;j<=w;j++)if((i>=0&&i<w&&j>=0&&j<w||hash(x+i,y+j,44)<.4)&&at(x+i,y+j)===27)set(x+i,y+j,26)};p();while(x!==a||y!==b){const dx=Math.abs(a-x),dy=Math.abs(b-y);if(dx>dy||dx===dy&&hash(x,y,5)<.5)x+=Math.sign(a-x);else y+=Math.sign(b-y);p()}}};
cava(58,96,7,5);cava(83,99,11,7,29);cava(110,104,13,8);cava(140,96,12,7,28);cava(163,100,8,6,25);cava(70,122,9,6);cava(121,130,16,9,25);cava(91,136,8,6);cava(156,130,10,8,25);cava(54,136,6,5,29);cava(140,115,6,4);
tun([[62,97],[74,99]]);tun([[92,101],[99,103]]);tun([[122,103],[130,98]]);tun([[150,97],[157,99]]);tun([[84,104],[82,114],[76,119]]);tun([[110,111],[116,122]]);tun([[78,124],[88,132]]);tun([[98,135],[106,131]]);tun([[62,124],[56,132]]);tun([[142,102],[140,112]]);tun([[139,118],[133,125]]);tun([[163,105],[158,123]]);
oval(111,103,8,4.2,30);ret(110,99,2,9,32);oval(118,133,3,1.6,30,[25]);ret(148,124,17,1,33);for(const x of[155,156])set(x,124,34);ret(150,126,13,8,34);
const f=(k,x,y,w,h,m)=>poe(k,x,y,w,h,m);
f("escadaS",56,92,2,2,{id:"sobe"});f("subida",68,117,2,2,{id:"pocoF"});for(const[x,y]of[[78,96],[88,95],[86,102],[52,134],[56,138]])f("cogumL",x,y,2,2,{});f("altarF",91,131,1,1,{id:"forja"});f("bigorna",88,134,1,1,{});
for(const[x,y]of[[157,96],[159,96],[161,96],[163,96],[165,96],[167,96],[158,102],[161,102],[164,102]])f("estanteV",x,y,2,1,{});f("atril",163,99,1,1,{id:"atril"});
for(const[x,y]of[[111,124],[116,123],[121,123],[126,123],[130,126],[110,133],[127,134]])f("casaP",x,y,3,2,{});f("obelisco",121,128,1,1,{id:"obelisco"});
f("portaRei",155,123,2,1,{id:"g_rei",g:"selos",sh:1});f("trono",155,126,2,2,{id:"trono"});for(const x of[151,160])for(const y of[127,131])f("coluna",x,y,1,1,{});
f("espelho2",140,92,2,1,{id:"espelho"});f("sinoG",139,113,2,2,{id:"sinoG"});f("barco2",104,99,2,1,{id:"barcoF"});
for(let y=F0+1;y<F1-1;y++)for(let x=C+1;x<N-1;x++){const v=at(x,y);if(![26,28,29].includes(v)||!vago(x,y,1))continue;const q=hash(x,y,61);if(q<(v===28?.14:.045))f(v===28||q<.012?"cristalE":v===29?"cogumL1":"estal",x,y,1,1,{c:Math.floor(hash(x,y,62)*3)})}
/* ---------- o mar do sul ---------- */
const MAR=window.IlhasMapa({set,ret,oval,trilha,poe,at,hash,vago,solid,N,O,MURO});
window.CostaMapa({ret,oval,trilha,poe,at,hash,vago,N,C,O},costa,MAR.semear);
/* as regiões, para o nome na tela, a coleta e as lendas */
const REG=[["bosque","Bosque dos Sussurros"],["campo","Campos dourados"],["pantano","Pântano da Névoa"],["lago","Lago Espelho"],["vila","Vila Velha"],["ruina","Ruínas do Rei"],["canion","Cânion Vermelho"],["costa","Costa Quebrada"],["vento","Campo dos Ventos"],["fundo","Fundezas"],["porto","Porto do Mundo"],["coco","Ilha dos Coqueiros"],["vulcao","Ilha do Vulcão"],["flor","Ilha das Flores"],["gelo","Ilha Gelada"],["pirata","Ilha dos Piratas"],["estrela","Ilha das Estrelas"],["ilhota","Ilhota sem nome"],["aluguel","Casas de férias"]],REGI=Object.fromEntries(REG.map((r,i)=>[r[0],i]));
function regiao(x,y){if(x<C)return null;if(y>=F1)return y<180?x<89?"porto":x<118?"coco":x<147?"vulcao":"flor":x<78?"gelo":x<112?"pirata":x<147?"estrela":"ilhota";if(y>=NB)return"fundo";if(y>=costa(x)-6)return"costa";if(Math.hypot((x-99)/15,(y-10)/10)<1)return"lago";if(x<92)return y<26?"bosque":y<47?"campo":"pantano";if(x>=108&&x<137&&y<34)return"ruina";if(x>=138)return y<46?"canion":"vento";if(x>=106&&x<132&&y>=37&&y<58)return"vila";return x<106&&y<47?"campo":"vento"}
/* onde se chega a pé com todas as passagens abertas: a coleta só nasce aí */
const alcance=new Uint8Array(N*NH);{const portas=O.filter(o=>o.g),ab=new Set();for(const o of portas)for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++)ab.add((o.y+j)*N+o.x+i);const q=[36*N+45,97*N+59,...MAR.cais.map(([x,y])=>y*N+x)];for(const k of q)alcance[k]=1;for(let i=0;i<q.length;i++){const x=q[i]%N,y=q[i]/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,k=Y*N+X;if(X<C||Y<0||X>=N||Y>=NH||alcance[k]||MURO.has(at(X,Y))||solid[k]&&!ab.has(k))continue;alcance[k]=1;q.push(k)}}}
/* água, parede e muro barram; as peças soltas já se marcaram */
for(let y=0;y<NH;y++)for(let x=C;x<N;x++)if(MURO.has(at(x,y)))solid[y*N+x]=1;
/* mistura duas cores, para as cenas das lendas */
const px=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),mix=(a,b,k)=>{const y=px(b);return"#"+px(a).map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,"0")).join("")};
return{M,O,MAR,mix,cel,perto,poe,porId,vago,MURO,MARCOS,REG,REGI,regiao,alcance,costa,rio,abertos}})();
