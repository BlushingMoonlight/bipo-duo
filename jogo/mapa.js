/* O mundo: 176 quadros de largura. As 44 primeiras colunas são a praça (linhas 0 a 43), a praia (44 a 83) e a montanha (84 a 147); o
   resto, a leste, é o terras.js. com quadros de 16 pontos e a arte dela, toda desenhada aqui. */
window.PracaMapa=(()=>{"use strict";
const N=176,C=44,NB=84,NH=204,NF=148,Q=16,g=new Uint8Array(N*NH),solid=new Uint8Array(N*NH),at=(x,y)=>x<0||y<0||x>=N||y>=NH?0:g[y*N+x];
/* 0 grama, 1 caminho, 2 pedra, 3 água, 4 deque, 5 flores, 6 mato alto */
const put=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<N&&j<NH)g[j*N+i]=v};
const hash=(x,y,s=0)=>{let h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
put(3,36,41,2,1);put(21,26,2,11,1);put(13,16,18,12,2);put(3,21,10,2,1);put(31,21,10,2,1);
put(4,20,8,1,1);put(4,27,8,1,1);put(10,20,2,8,1);put(33,20,8,1,1);put(33,27,8,1,1);put(32,20,2,8,1);
put(21,8,2,8,1);put(17,8,5,2,1);put(22,9,4,1,1);
for(let y=3;y<14;y++)for(let x=3;x<18;x++){const a=(x+.5-10)/6.6,b=(y+.5-8.5)/4.6;if(a*a+b*b<1)g[y*N+x]=3}
put(13,8,4,2,4);
put(24,3,17,11,6);
const trail=[[25,9,4,1],[28,6,1,4],[28,6,5,1],[32,6,1,6],[32,11,5,1],[36,7,1,5],[36,7,4,1],[39,5,1,3],[27,12,6,1],[27,12,1,1],[33,4,4,1],[33,4,1,3],[25,5,2,2],[25,5,1,5]];
trail.forEach(t=>put(...t,1));put(38,5,3,1,1);
for(const[x,y,w,h]of[[13,29,3,1],[28,29,3,1],[14,14,3,1],[26,15,3,1],[17,31,2,2],[25,31,2,2],[13,39,18,1]])put(x,y,w,h,5);
/* praia: 7 areia, 8 calçadão, 9 areia molhada, 10 raso, 11 pedra */
const shore=x=>63+Math.round(1.3*Math.sin(x*.45)+.8*Math.sin(x*.17+1));
put(21,38,2,9,1);put(0,46,C,1,0);put(0,47,C,2,8);
for(let x=0;x<C;x++){const s=shore(x);for(let y=49;y<NB;y++)g[y*N+x]=y<s?7:y===s?9:y<=s+5?10:3}
put(2,59,7,5,11);put(35,57,7,9,11);put(30,60,2,14,4);put(28,74,6,3,4);
for(let y=70;y<82;y++)for(let x=1;x<20;x++){const a=(x+.5-10)/6,b=(y+.5-76)/3.6,q=a*a+b*b;if(q<1)g[y*N+x]=7;else if(q<1.7&&g[y*N+x]===3)g[y*N+x]=10}
/* montanha: 12 neve, 13 gelo, 14 paredão, 15 água quente, 16 trilha na neve, 17 escada. Linha 0 é o cume */
const MT=NB,el=(cx,cy,rx,ry,v)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry;if(a*a+b*b<1)g[(MT+y)*N+x]=v}},pm=(x,y,w,h,v)=>put(x,MT+y,w,h,v);
for(let y=0;y<64;y++)for(let x=0;x<C;x++)g[(MT+y)*N+x]=y<34+Math.round(2*Math.sin(x*.5)+1.5*Math.sin(x*.21+2))?12:0;
pm(0,0,C,2,14);for(const y of[10,25,40])pm(0,y,C,2,14);pm(0,0,1,42,14);pm(C-1,0,1,42,14);
el(11.5,33,7,4.2,13);el(8.5,47.5,5.4,3.2,15);
pm(19,59,6,1,1);pm(17,50,2,10,1);pm(8,51,23,1,1);pm(30,50,6,1,1);pm(35,49,1,2,1);pm(16,42,2,9,1);pm(16,36,2,4,1);pm(27,56,8,1,1);pm(27,51,1,6,1);pm(18,56,1,1,1);pm(6,57,12,1,1);
pm(16,37,12,1,16);pm(26,27,2,11,16);pm(27,31,9,1,16);pm(26,20,2,5,16);pm(20,20,7,1,16);pm(20,12,2,9,16);pm(7,17,14,1,16);pm(21,14,14,1,16);pm(20,7,2,3,16);pm(14,7,26,1,16);
pm(20,10,2,2,17);pm(26,25,2,2,17);pm(16,40,2,2,17);
for(const[x,y,w,h]of[[20,44,3,1],[12,53,4,1],[29,46,2,2],[38,52,2,3],[22,53,4,1],[4,42,4,1]])for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(g[(MT+j)*N+i]===0)g[(MT+j)*N+i]=5;
put(10,38,1,5,1);put(5,42,6,1,1);
/* 18: a calçada de pedrinhas dos dois lados da rua; 19: a cercadura da praça. Embaixo dos prédios da orla não nasce árvore */
for(let x=3;x<C;x++)for(const y of[35,38])if(at(x,y)===0)g[y*N+x]=18;
for(let y=16;y<28;y++)for(let x=13;x<31;x++)if((x===13||x===30||y===16||y===27)&&at(x,y)===2)g[y*N+x]=19;
for(const x of[14,27,34])put(x,42,4,2,1);put(23,41,4,3,1);
/* objetos */
const O=[],obj=o=>{O.push(o);if(o.s!==0)for(let j=o.y+o.h-(o.sh||o.h);j<o.y+o.h;j++)for(let i=o.x;i<o.x+o.w;i++)solid[j*N+i]=1;return o};
const tree=(x,y)=>obj({k:"tree",x,y,w:1,h:1});
for(let y=0;y<C;y++)for(let x=0;x<C;x++){if(x<2||y<2||x>C-3||y>C-3){if(at(x,y)!==1)tree(x,y);continue}if(at(x,y)===6){g[y*N+x]=0;const nearT=[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>at(x+a,y+b)===1);if(hash(x,y,3)<.86||nearT&&hash(x,y,9)<.95)tree(x,y);else g[y*N+x]=0}}
for(const[x,y]of[[4,15],[7,15],[3,18],[14,12],[19,12],[19,5],[24,15],[29,14],[37,15],[40,17],[3,25],[13,31],[15,33],[27,31],[34,31],[34,30],[38,30],[9,30],[5,30],[4,40],[9,41],[36,40],[40,40],[12,41],[31,41],[40,24],[3,30]])tree(x,y);
const house=(id,x)=>obj({k:"house",id,x,y:32,w:3,h:3,door:[x+1,35]});
house("h0",4);house("h1",9);house("h2",16);house("eu",25);house("h3",32);house("h4",37);
for(const x of[4,9,16,25,32,37])put(x+1,35,1,1,1);
for(const x of[4,9,16,25,32,37])obj({k:"box",id:x===25?"caixa":"cx"+x,x:x+3,y:35,w:1,h:1});
obj({k:"shop",id:"loja",x:5,y:17,w:4,h:3,door:[6,20]});obj({k:"wed",id:"agencia",x:5,y:24,w:4,h:3,door:[6,27]});
obj({k:"post",id:"correio",x:35,y:17,w:4,h:3,door:[36,20]});obj({k:"game",id:"jogos",x:35,y:24,w:4,h:3,door:[36,27]});
for(const[i,x]of[["cine",14],["sorvete",27],["hotel",34]])obj({k:"deco",id:i,q:{cine:"o1",sorvete:"o2",hotel:"o3"}[i],x,y:42,w:4,h:3,door:[x+1,45]});
obj({k:"pet",id:"bichos",x:23,y:39,w:4,h:3,door:[24,42]});obj({k:"fount",id:"fonte",x:20,y:20,w:4,h:3});
obj({k:"board",id:"mural",x:15,y:16,w:2,h:1});obj({k:"arv",id:"arvore",x:27,y:17,w:2,h:2});obj({k:"feira",id:"feira",x:35,y:21,w:3,h:1});obj({k:"stage",id:"palco",x:20,y:16,w:4,h:1});
for(const[x,y]of[[17,19],[26,19],[17,24],[26,24]])obj({k:"bench",id:"banco",x,y,w:1,h:1});
for(const[x,y]of[[13,16],[30,16],[13,27],[30,27],[20,30],[23,33],[12,35],[31,38],[3,38],[40,38],[4,46],[14,46],[28,46],[39,46],[16,11],[23,11],[12,23],[31,23]])obj({k:"lamp",x,y,w:1,h:1});
for(const[x,y]of[[18,33],[24,29],[14,34],[34,13],[27,13],[33,8],[37,12],[6,14],[17,5],[30,35],[38,33]])if(!solid[y*N+x]&&at(x,y)!==1)obj({k:"bush",id:"moita",x,y,w:1,h:1});
for(const[x,y]of[[23,31],[34,23],[18,11],[24,46]])obj({k:"rack",id:"bike",x,y,w:1,h:1});
obj({k:"tower",id:"predio",x:31,y:16,w:3,h:4,door:[32,20]});
for(let i=0;i<6;i++)obj({k:"plot",id:"canteiro",i,x:29+i%2,y:32+(i>>1),w:1,h:1});
obj({k:"stove",id:"cozinha",x:28,y:25,w:2,h:1});obj({k:"snack",id:"lanche",x:14,y:25,w:2,h:1});obj({k:"wc",id:"wc",x:11,y:29,w:1,h:2,door:[11,31]});
for(const[x,y]of[[2,45],[7,44],[17,45],[26,44],[33,45],[41,45],[3,52],[12,51],[24,51],[33,53],[40,52],[8,74],[12,74],[6,76],[13,77]])obj({k:"palm",id:y>70?"coqueiro":undefined,x,y,w:1,h:1});
for(const[x,y]of[[6,55],[20,52],[27,54],[32,57]])obj({k:"umb",id:"guardasol",x,y,w:1,h:1,c:x%4});
obj({k:"kiosk",id:"quiosque",x:8,y:45,w:3,h:2,door:[9,47]});obj({k:"boards",id:"surf",x:25,y:59,w:2,h:1});obj({k:"volley",id:"volei",x:14,y:55,w:4,h:1});obj({k:"fire",id:"fogueira",x:22,y:57,w:1,h:1});obj({k:"castle",id:"castelo",x:11,y:59,w:1,h:1});obj({k:"buoy",id:"mergulho",x:33,y:73,w:1,h:1});obj({k:"nest",id:"ninho",x:18,y:59,w:1,h:1});obj({k:"hammock",id:"rede",x:36,y:51,w:2,h:1});
for(const[x,y]of[[3,60],[6,60],[4,62]])obj({k:"pool",id:"poca",x,y,w:1,h:1});
obj({k:"light",id:"farol",x:38,y:58,w:3,h:3,door:[39,61]});obj({k:"chest",id:"bauilha",x:10,y:75,w:1,h:1});
obj({k:"sign",id:"placa",x:23,y:38,w:1,h:1});obj({k:"sign",id:"placa",x:20,y:28,w:1,h:1});obj({k:"sign",id:"placa",x:33,y:29,w:1,h:1});obj({k:"sign",id:"placa",x:20,y:46,w:1,h:1});
obj({k:"tenda",id:"tenda",x:20,y:4,w:4,h:3,door:[22,7]});obj({k:"brasa",id:"brasa",x:18,y:6,w:1,h:1});for(const[x,y]of[[19,3],[23,7],[18,22],[25,22],[20,50],[29,55]])obj({k:"lamp",x,y,w:1,h:1});
obj({k:"cave",id:"caverna",x:39,y:3,w:2,h:2,door:[39,5]});
for(let i=0;i<N*NH;i++)if(g[i]===3)solid[i]=1;
/* montanha: estação, chalés, pista, mina, paredão, termas, curral e mirante */
{const o=(k,id,x,y,w,h,door,m)=>obj({k,id,x,y:MT+y,w,h,...(door?{door:[door[0],MT+door[1]]}:{}),...m});
obj({k:"tele",id:"tele",x:5,y:39,w:4,h:3,door:[6,42]});o("tele","tele",20,56,4,3,[21,59]);o("chale","cafe",20,47,4,3,[21,50]);o("wc","wc",25,47,1,2,[25,49]);
["pema","urs","inti","suri"].forEach((r,i)=>{const[x,y]=[[28,53],[33,53],[6,54],[11,54]][i];o("chalm","chalm",x,y,3,3,[x+1,y+3],{r})});
o("ski","esqui",6,14,4,3,[7,17]);o("parede","paredao",33,12,4,1,null,{sh:1});o("mina","mina",33,27,4,3,[34,30]);o("obs","obs",31,4,4,3,[32,7]);o("sinos","sinos",14,4,3,2);o("cume","cume",22,4,1,1);o("eco","eco",39,6,1,1);o("neveb","boneco",17,14,1,1);
for(const[x,y]of[[8,32],[12,34],[14,31]])o("furo","furo",x,y,1,1);for(const[x,y]of[[5,46],[11,46],[8,49]])o("pedra","termas",x,y,1,1);
for(let x=32;x<39;x++)for(let y=43;y<49;y++)if((x===32||x===38||y===43||y===48)&&!(y===48&&x===35))o("cerca",undefined,x,y,1,1,null,{q:(x===32||x===38)&&y>43&&y<48?1:0});
for(const[x,y]of[[19,49],[24,50],[15,42],[18,38],[25,29],[31,30],[25,19],[9,18],[22,13],[19,8],[30,8],[13,8],[38,7],[25,59],[18,60],[14,47],[30,57],[10,56]])o("lamp",undefined,x,y,1,1);
for(const[x,y]of[[24,8],[28,8],[13,48],[22,52]])o("bench","banco",x,y,1,1);for(const[x,y]of[[19,61],[29,30]])o("sign","placaM",x,y,1,1);
for(const[x,y]of[[17,5],[25,5],[35,9],[10,4]])o("varal",undefined,x,y,3,1,null,{s:0});
const lv=(x,y)=>{for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++){if(i<0||i>=C)continue;const v=at(i,MT+j);if(v===1||v>=13)return false;if(solid[(MT+j)*N+i])return false}return true};
for(let y=2;y<64;y++)for(let x=0;x<C;x++){const v=at(x,MT+y);if(v!==0&&v!==12)continue;if(y>61||y>41&&(x<2||x>C-3)){if(!solid[(MT+y)*N+x])o("pine",undefined,x,y,1,1);continue}if(hash(x,y,61)<(y>41?.085:y<10?.045:.17))if(lv(x,y)&&!O.some(q=>q.door&&Math.abs(q.door[0]-x)<2&&Math.abs(q.door[1]-MT-y)<2))o("pine",undefined,x,y,1,1);else if(hash(x,y,62)<(y<10?.22:.1)&&lv(x,y)&&v===12)o("rocha",undefined,x,y,1,1)}}
/* cores por estação: 0 verão, 1 outono, 2 inverno, 3 primavera */
const PAL=[{g:"#8cc56a",g2:"#7ab559",g3:"#a5d683",t:["#2f7a43","#3f9455","#1f5a33"]},{g:"#c2b964",g2:"#aca451",g3:"#d3cb7d",t:["#c9702b","#e0953d","#94491d"]},{g:"#e6eff2",g2:"#cfdde4",g3:"#ffffff",t:["#4d8a74","#e9f4f6","#2f6353"]},{g:"#9bd07c",g2:"#86bf66",g3:"#b9e39c",t:["#ee9fb9","#f8c4d3","#c46f8e"]}];
const D="#33291f";
const mk=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const spr={};
function treeS(s,big){const k="t"+s+big;if(spr[k])return spr[k];const c=mk(20,28),x=c.getContext("2d"),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)},[a,b,d]=PAL[s].t;
 R(8,20,5,7,D);R(9,20,3,6,"#8a5a34");R(5,2,10,1,D);R(3,3,14,1,D);R(2,4,16,3,D);R(1,7,18,10,D);R(2,17,16,2,D);R(4,19,12,2,D);
 R(5,3,10,1,a);R(3,4,14,3,a);R(2,7,16,10,a);R(3,17,14,1,d);R(5,18,10,2,d);R(2,13,16,4,d);R(2,12,5,2,a);R(9,12,5,2,a);
 R(5,4,6,3,b);R(4,7,4,3,b);R(12,8,4,2,b);R(9,10,2,1,b);return spr[k]=c}
/* areia, calçadão, raso e pedra */
function beach(v,i,j,X,Y,R,same,s){const h=(k)=>hash(i,j,k);
 if(v===7||v===9){R(X,Y,Q,Q,v===9?"#d9bd86":"#f2dca6");for(let k=0;k<5;k++)R(X+Math.floor(h(k)*15),Y+Math.floor(h(k+9)*15),k%2?2:1,1,v===9?"#c9aa70":k%3?"#e3c98c":"#fff0c8");if(v===7&&h(40)<.05){R(X+5,Y+6,4,3,"#fff");R(X+6,Y+6,1,3,"#f2b8a0")}if(v===7&&same(i,j-1,8)){R(X,Y,Q,3,"#d9bd86")}return}
 if(v===8){R(X,Y,Q,Q,"#efe6d6");const u=(j%2)*8;for(let k=0;k<16;k++){const w=Math.round(Math.sin((i*16+k)/16*Math.PI)*3);R(X+k,Y+3+w,1,3,"#8a7f74");R(X+k,Y+11+w,1,3,"#8a7f74")}if(j%2===1)R(X,Y,Q,1,"#b6a98f");else R(X,Y+15,Q,1,"#b6a98f");return}
 if(v===10){R(X,Y,Q,Q,"#6fcbe2");for(let k=0;k<3;k++)R(X+Math.floor(h(k)*12),Y+Math.floor(h(k+5)*14),4,1,"#8fdcee");const n=[[0,1],[0,2]].some(([a,b])=>same(i+a,j+b,3));if(n)R(X,Y,Q,Q,"#55b8dc");return}
 R(X,Y,Q,Q,"#9a948c");for(let k=0;k<4;k++)R(X+Math.floor(h(k)*12),Y+Math.floor(h(k+5)*13),4,2,k%2?"#b3ada4":"#857f78");for(const[a,b,x,y,w,q]of[[0,1,0,13,16,3],[0,-1,0,0,16,2],[1,0,14,0,2,16],[-1,0,0,0,2,16]])if(!same(i+a,j+b,11,4))R(X+x,Y+y,w,q,"#6a645f")}
/* pedrinhas: flores claras e escuras na rua, laço em volta da praça */
function pedrinha(v,i,j,X,Y,R,same){R(X,Y,Q,Q,"#efe6d6");for(let k=0;k<7;k++)R(X+Math.floor(hash(i,j,k)*15),Y+Math.floor(hash(i,j,k+9)*15),1,1,k%2?"#dccfb8":"#fff");const P="#8a7f74";
 if(v===19){if(same(i-1,j,19)||same(i+1,j,19)){for(let k=0;k<16;k++){const q=Math.round(Math.sin((k+.5)/16*Math.PI*2)*4);R(X+k,Y+6+q,1,3,P);R(X+k,Y+7-q,1,3,"#c98d6a")}R(X,Y,Q,1,P);R(X,Y+15,Q,1,P)}else{for(let k=0;k<16;k++){const q=Math.round(Math.sin((k+.5)/16*Math.PI*2)*4);R(X+6+q,Y+k,3,1,P);R(X+7-q,Y+k,3,1,"#c98d6a")}R(X,Y,1,Q,P);R(X+15,Y,1,Q,P)}return}
 if((i+j)%2){for(const[a,b,w,h]of[[6,2,4,4],[6,10,4,4],[2,6,4,4],[10,6,4,4],[5,5,1,1],[10,5,1,1],[5,10,1,1],[10,10,1,1]])R(X+a,Y+b,w,h,P);R(X+7,Y+7,2,2,"#c98d6a")}else for(let k=0;k<4;k++){R(X+k,Y+3-k,1,1,P);R(X+15-k,Y+3-k,1,1,P);R(X+k,Y+12+k,1,1,P);R(X+15-k,Y+12+k,1,1,P)}
 if(!same(i,j-1,18,19,1,2))R(X,Y,Q,1,"#b6a98f");if(!same(i,j+1,18,19,1,2))R(X,Y+15,Q,1,"#b6a98f")}
/* neve, gelo, paredão, termas e degraus */
function monte(v,i,j,X,Y,R,same){const h=k=>hash(i,j,k),nv=(a,b)=>same(a,b,12,13,16);
 if(v===12||v===16){R(X,Y,Q,Q,"#eef5fa");for(let k=0;k<4;k++)R(X+Math.floor(h(k)*13),Y+Math.floor(h(k+20)*14),k%2?3:2,1,k%2?"#d6e4ee":"#ffffff");if(h(30)<.1){R(X+4,Y+9,8,2,"#dbe7f0");R(X+5,Y+8,5,1,"#fff")}if(v===16){for(let k=0;k<4;k++){const a=X+2+Math.floor(h(k+3)*10),b=Y+1+k*4;R(a,b,3,2,"#c8d8e6");R(a,b+2,3,1,"#fbfdff")}for(const[a,b,x,y,w,q]of[[0,-1,0,0,16,1],[0,1,0,15,16,1],[-1,0,0,0,1,16],[1,0,15,0,1,16]])if(same(i+a,j+b,12))R(X+x,Y+y,w,q,"#cbdae6")}
  if(v===12)for(const[a,b,x,y,w,q]of[[0,1,0,14,16,2],[1,0,14,0,2,16],[-1,0,0,0,2,16]])if(same(i+a,j+b,0,1,5)){R(X+x,Y+y,w,q,"#c9dbe6")}return}
 if(v===13){R(X,Y,Q,Q,(i+j)%2?"#bfe4f2":"#b8dff0");R(X+Math.floor(h(1)*8),Y+3,6,1,"#e6f8ff");R(X+Math.floor(h(2)*9),Y+10,4,1,"#e6f8ff");if(h(3)<.2){R(X+4,Y+6,1,5,"#93c6dc");R(X+5,Y+10,4,1,"#93c6dc")}for(const[a,b,x,y,w,q]of[[0,-1,0,0,16,3],[0,1,0,14,16,2],[-1,0,0,0,3,16],[1,0,13,0,3,16]])if(!same(i+a,j+b,13))R(X+x,Y+y,w,q,"#f6fbfe");return}
 if(v===15){R(X,Y,Q,Q,(i+j)%2?"#6fd0cf":"#79d6d4");R(X+Math.floor(h(1)*9),Y+4,5,1,"#a9ece6");R(X+Math.floor(h(2)*9),Y+11,4,1,"#a9ece6");for(const[a,b,x,y,w,q]of[[0,-1,0,0,16,4],[0,1,0,13,16,3],[-1,0,0,0,4,16],[1,0,12,0,4,16]])if(!same(i+a,j+b,15)){R(X+x,Y+y,w,q,"#8f8a86");if(w>q)for(let k=0;k<4;k++)R(X+k*4+(j%2),Y+y,3,q-1,k%2?"#aaa59f":"#9a948c");else for(let k=0;k<4;k++)R(X+x,Y+k*4+(i%2),w-1,3,k%2?"#aaa59f":"#9a948c")}return}
 if(v===17){R(X,Y,Q,Q,"#8a5a34");for(let k=0;k<4;k++){R(X,Y+k*4,Q,3,"#c98d55");R(X,Y+k*4,Q,1,"#e0ac74")}if(!same(i-1,j,17))R(X,Y,2,Q,"#6b4426");if(!same(i+1,j,17))R(X+14,Y,2,Q,"#6b4426");return}
 /* paredão: topo nevado e face de pedra */
 const topo=nv(i,j-1)||same(i,j-1,0,1,5),base=!same(i,j+1,14)&&j+1<NH;R(X,Y,Q,Q,"#8d8f9d");for(let k=0;k<5;k++){const a=Math.floor(h(k)*13),b=Math.floor(h(k+9)*13);R(X+a,Y+b,3+k%2,2,k%2?"#a3a5b3":"#767887")}R(X+Math.floor(h(40)*12)+2,Y,1,Q,"#696b7a");if(h(41)<.5)R(X+Math.floor(h(42)*10),Y+7,6,1,"#696b7a");
 if(topo){R(X,Y,Q,5,"#f6fbfe");for(let k=0;k<4;k++)R(X+k*4,Y+5,3,1+Math.floor(h(k+50)*4),"#f6fbfe");R(X,Y,Q,1,"#dbe7f0")}if(base){R(X,Y+13,Q,3,"#5c5e6c");if(same(i,j+1,12,16))for(let k=0;k<3;k++)R(X+k*6,Y+14,4,2,"#e3edf4")}}
/* chão pronto numa folha só */
/* o chão é desenhado em pedaços de 16 por 16 quadros, só os que aparecem; os mais antigos saem da memória */
const PD=16,peds=new Map(),extra={f:null};
function pedaco(s,a,b){const k=s+"_"+a+"_"+b;let c=peds.get(k);if(c){peds.delete(k);peds.set(k,c);return c}c=faz(s,a*PD,b*PD);peds.set(k,c);if(peds.size>60)peds.delete(peds.keys().next().value);return c}
/* pinta no contexto o retângulo do mundo que começa em vx, vy (pontos), na escala z */
function chao(x,s,vx,vy,w,h,X=0,Y=0,z=1){const L=PD*Q;for(let b=Math.max(0,Math.floor(vy/L));b*L<vy+h&&b*PD<NH;b++)for(let a=Math.max(0,Math.floor(vx/L));a*L<vx+w&&a*PD<N;a++){const c=pedaco(s,a,b);x.drawImage(c,X+(a*L-vx)*z,Y+(b*L-vy)*z,c.width*z,c.height*z)}}
const limpaChao=()=>peds.clear();
function faz(s,i0,j0){const nw=Math.min(PD,N-i0),nh=Math.min(PD,NH-j0),c=mk(nw*Q,nh*Q),x=c.getContext("2d"),P=PAL[s],R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)},same=(i,j,...v)=>v.includes(at(i,j));
 x.translate(-i0*Q,-j0*Q);for(let j=j0;j<j0+nh;j++)for(let i=i0;i<i0+nw;i++){const X=i*Q,Y=j*Q,v=at(i,j);if(v>=20){extra.f(v,i,j,X,Y,R,same,s,P);continue}if(v===18||v===19){pedrinha(v,i,j,X,Y,R,same);continue}if(v>=12){monte(v,i,j,X,Y,R,same);continue}if(v>=7){beach(v,i,j,X,Y,R,same,s);continue}R(X,Y,Q,Q,P.g);
  for(let k=0;k<4;k++){const a=Math.floor(hash(i,j,k)*14),b=Math.floor(hash(i,j,k+20)*14);if(k<2){R(X+a,Y+b,1,2,P.g2);R(X+a+2,Y+b,1,2,P.g2);R(X+a+1,Y+b+1,1,1,P.g2)}else R(X+a,Y+b,2,1,P.g3)}
  if(v===0&&hash(i,j,50)<.09&&s!==2){const a=X+4+Math.floor(hash(i,j,51)*7),b=Y+5+Math.floor(hash(i,j,52)*6);R(a,b-1,1,3,"#fff");R(a-1,b,3,1,"#fff");R(a,b,1,1,"#f2c14e")}
  if(v===1||v===4&&0){const u=s===2?"#d9cdb8":"#e8d3a2",e=s===2?"#b9ab92":"#c9ab70";R(X,Y,Q,Q,u);for(let k=0;k<3;k++)R(X+Math.floor(hash(i,j,k+5)*14),Y+Math.floor(hash(i,j,k+9)*15),2,1,e);
   const o=(a,b)=>same(a,b,0,3,5);if(o(i,j-1)){R(X,Y,Q,1,P.g2);R(X,Y+1,Q,1,e)}if(o(i,j+1))R(X,Y+Q-2,Q,2,e);if(o(i-1,j))R(X,Y,2,Q,e);if(o(i+1,j))R(X+Q-2,Y,2,Q,e)}
  if(v===2){R(X,Y,Q,Q,(i+j)%2?"#dcd2bf":"#d0c4ae");R(X,Y,Q,1,"#ebe3d3");R(X,Y,1,Q,"#ebe3d3");R(X,Y+Q-1,Q,1,"#b6a98f");R(X+Q-1,Y,1,Q,"#b6a98f");if(Math.hypot(i-21.5,j-21)<4.6){R(X+1,Y+1,14,14,(i+j)%2?"#e9b79a":"#f0cbae")}if(hash(i,j,4)<.12){R(X+4,Y+6,3,1,"#b6a98f");R(X+7,Y+7,2,1,"#b6a98f")}}
  if(v===3||v===4){const sea=j>49&&(i<C||j>61);R(X,Y,Q,Q,sea?(j%2?"#2f86c4":"#3189c8"):(j%2)?"#4aa3d6":"#4ea8da");if(sea&&v===4&&j<70)R(X,Y,Q,Q,"#55b8dc");const b=(a,c)=>!same(a,c,3,4,10)&&c<NH&&a>=0&&a<N,bk=s===2?"#c5b79c":"#c9ab70";if(b(i,j-1)){R(X,Y,Q,4,bk);R(X,Y+4,Q,2,"#2f7fb3")}if(b(i,j+1)){R(X,Y+13,Q,3,bk);R(X,Y+12,Q,1,"#a9dcf2")}if(b(i-1,j)){R(X,Y,3,Q,bk);R(X+3,Y,1,Q,"#a9dcf2")}if(b(i+1,j)){R(X+13,Y,3,Q,bk);R(X+12,Y,1,Q,"#a9dcf2")}}
  if(v===4){R(X,Y+1,Q,14,"#7a5230");for(let k=0;k<4;k++)R(X+k*4,Y+1,3,13,k%2?"#b98553":"#c69460")}
  if(v===5){for(let k=0;k<6;k++){const a=X+1+k%3*5,b=Y+2+Math.floor(k/3)*7,f=s===2?["#cfe0e8","#b8d0db"]:["#e8485f","#f6b73c","#fff","#b06fd0"];R(a+1,b+3,1,3,"#3f7d3a");R(a,b,3,3,f[(k+i)%f.length]);R(a+1,b+1,1,1,"#ffe27a")}}}
 if(s===2)for(let j=j0;j<Math.min(j0+nh,NB);j++)for(let i=i0;i<i0+nw;i++)if((j<47||i>=C)&&at(i,j)<7&&at(i,j)!==3&&hash(i,j,77)<.3)R(i*Q+3,j*Q+9,7,2,"#ffffff");
 return c}
/* construções: devolve o desenho com folga de ALT pontos no alto. Cada bairro tem o seu estilo, todos inventados aqui */
const ALT=30;
function build(k,s){const key="b"+k+s;if(spr[key])return spr[key];const casa=k[0]==="h",w=(casa||k[0]==="v"?3:4)*Q,c=mk(w+8,58+ALT),x=c.getContext("2d"),R=(a,b,ww,h,f)=>{x.fillStyle=f;x.fillRect(a+4,b+ALT,ww,h)},dk="#0003",lt="#fff5",neve=s===2;
 /* redondo em degraus: topo curvo sem borda macia */
 const curva=(a,b,ww,h,f,n=6)=>{for(let i=0;i<h;i++){const u=1-i/h,q=Math.round(n*(1-Math.sqrt(Math.max(0,1-u*u))));R(a+q,b+i,ww-q*2,1,f)}};
 const jan=(a,b,ww=10,h=10,o={})=>{if(o.fol){R(a-4,b,4,h,D);R(a-3,b+1,2,h-2,o.fol);R(a+ww,b,4,h,D);R(a+ww+1,b+1,2,h-2,o.fol)}R(a,b,ww,h,D);R(a+1,b+1,ww-2,h-2,"#9fd3ea");R(a+1,b+1,3,3,"#d8f0f8");R(a+(ww>>1)-1,b+1,1,h-2,D);if(o.trav!==0)R(a+1,b+(h>>1)-1,ww-2,1,D);if(o.arco){R(a,b,1,1,o.arco);R(a+ww-1,b,1,1,o.arco)}if(o.flor)for(let i=0;i<ww+2;i+=3){R(a-1+i,b+h-1,3,3,"#3f7d3a");R(a+i,b+h-2,2,2,neve?"#fff":o.flor[(i/3)%o.flor.length])}};
 const porta=(a,f="#8a5a34",g="#a8744a")=>{R(a-1,38,12,19,D);R(a,39,10,17,f);R(a+1,41,8,6,g);R(a+7,48,2,2,"#ffe27a")};
 /* azulejo: ladrilhos de 4 por 4 com losango */
 const azul=(a,b,ww,h,f)=>{for(let j=0;j+4<=h;j+=4)for(let i=0;i+4<=ww;i+=4){R(a+i+1,b+j,2,1,f);R(a+i,b+j+1,1,2,f);R(a+i+3,b+j+1,1,2,f);R(a+i+1,b+j+3,2,1,f)}};
 const telha=(a,b,ww,h,f)=>{R(a,b,ww,h,f);for(let j=0;j<h;j+=4){R(a,b+j+3,ww,1,dk);for(let i=(j>>2)%2*3;i<ww;i+=6)R(a+i,b+j,1,3,dk)}R(a,b,ww,1,lt);if(neve)for(let i=0;i<ww;i+=5)R(a+i,b,5,3+i%3,"#fff")};
 const sacada=(a,b,ww)=>{R(a,b,ww,1,D);R(a,b+7,ww,2,D);for(let i=0;i<ww;i+=3)R(a+i,b+1,1,6,D);for(let i=1;i<ww-2;i+=6)R(a+i,b+3,2,2,D)};
 R(-1,55,w+3,3,"#0002");
 if(casa){/* a rua: sobrados estreitos de azulejo, com sacada de ferro */
  const[pa,te,az,fo,to]={hh0:["#f6b7a0","#c9573f","","#fff6e8",0],hh1:["#fff6e0","#d08a3c","#5b8fd0","#3f78b5",1],hh2:["#a9d3a4","#b8603f","","#fff6e8",2],heu:["#bcdcf2","#3f78b5","","#fff",1],hh3:["#fbf3ff","#8a63b0","#a98bd6","#7a5fc0",0],hh4:["#ffd3a0","#c25b86","","#c25b86",2]}[k]||["#f7e4bd","#d9573f","","#fff",0],br="#fffaf0";
  R(1,2,w-2,55,D);R(2,3,w-4,53,pa);if(az){azul(3,14,w-8,20,az);azul(3,38,w-8,16,az)}R(2,34,w-4,3,br);R(2,36,w-4,1,dk);R(2,3,3,53,br);R(w-5,3,3,53,br);R(2,52,w-4,4,"#b9a78c");
  if(to===0){R(-1,-2,w+2,6,D);R(0,-1,w,4,br);for(let i=2;i<w-3;i+=6){R(i,-6,3,5,D);R(i+1,-5,1,3,br)}R(0,-8,w,2,D);R(1,-8,w-2,1,br)}
  else if(to===1){curva(8,-14,w-16,16,D,14);curva(9,-13,w-18,15,pa,13);if(az)azul(16,-5,w-32,6,az);R(w/2-4,-9,8,8,D);R(w/2-3,-8,6,6,"#fff6dc");R(w/2-1,-7,2,4,te);R(-1,-1,w+2,5,D);R(0,0,w,3,br)}
  else{for(let i=0;i<14;i++)R(-2+i,2-i,w+4-i*2,1,i%4===3?dk:te);telha(-2,-1,w+4,5,te);for(let i=0;i<13;i++){R(-3+i,1-i,1,1,D);R(w+2-i,1-i,1,1,D)}R(11,-12,w-22,1,D);if(neve)R(11,-12,w-22,2,"#fff")}
  for(const a of[8,30]){jan(a,12,10,16,{fol:fo,arco:pa});R(a-1,10,12,1,br)}sacada(4,24,w-8);for(let i=0;i<4;i++){R(8+i*10,31,4,3,"#3f7d3a");R(9+i*10,30,2,2,neve?"#fff":["#e8485f","#f6b73c","#ff9fc0"][i%3])}
  porta(Q+3,te,"#fff3");jan(4,37);jan(33,37);if(k==="heu"){R(Q+6,43,4,4,"#ffd45c")}
  return spr[key]=c}
 if(k[0]==="v"){/* a vila velha: pedra bruta, telhado de ardósia íngreme e chaminé */
  const t=["#5d6b86","#6b6480","#4f7079","#6f6a63"][+k[1]%4];R(1,26,w-2,31,D);R(2,26,w-4,30,"#cfc3ab");for(let j=0;j<7;j++)for(let i=0;i<7;i++){const q=hash(i,j,+k[1]+5);R(2+i*7-(j%2)*3+(i||!(j%2)?0:3),27+j*4,5+(q>.6?1:0),3,q<.33?"#b9ac92":q<.66?"#dbd1bb":"#c4b79c")}
  for(let i=0;i<34;i++){const q=Math.round(i*.8);R(27-q-3,-7+i,q*2-6,1,D);if(i>1)R(27-q-2,-7+i,q*2-8,1,i%4===3?"#0000":t)}for(let j=0;j<8;j++)for(let i=0;i<=j+1;i++){const X0=24-(j+1)*3.1+i*6.2;R(X0,-2+j*4,1,3,"#0004");R(X0+2,-2+j*4,3,1,"#fff3")}if(neve)for(let i=2;i<34;i+=1)if(i%4<2){const q=Math.round(i*.8);R(27-q-2,-7+i,Math.min(8,q*2-8),1,"#fff")}
  R(w-12,-6,8,18,D);R(w-11,-5,6,16,"#a89c86");R(w-11,1,3,2,"#8a7f6c");R(w-8,6,3,2,"#8a7f6c");R(w-13,-8,10,3,D);R(20,12,8,9,D);R(21,13,6,7,"#ffe7a8");R(23,13,1,7,D);
  porta(Q+3,"#5a6b4a","#6f8259");R(Q+1,36,14,2,"#8a7f6c");jan(4,38,10,9,{flor:["#e8485f","#ffd45c"]});jan(33,38,10,9,{flor:["#b06fd0","#fff"]});for(let i=0;i<5;i++){R(1+i%2,28+i*5,3,4,"#4f8a46");R(3-i%2,30+i*5,2,2,"#6fae55")}
  return spr[key]=c}
 if(k[0]==="o"){/* a orla: linhas curvas, faixas, janelas de navio e letreiro em pé */
  const[pa,fx,le]={o1:["#ffe3ea","#e8638c","#5ad0ff"],o2:["#d9f3ea","#2fa58c","#ff9a5f"],o3:["#fff3d0","#e59a1c","#e8485f"]}[k];
  curva(0,8,w,49,D,9);curva(1,9,w-2,47,pa,9);R(1,20,w-2,36,pa);for(const y of[15,18,32,35]){R(1,y,w-2,2,fx);R(1,y+2,w-2,1,"#0002")}R(0,52,w,4,"#b9a78c");
  R(w/2-6,-20,12,42,D);R(w/2-5,-19,10,40,fx);curva(w/2-5,-23,10,4,fx,4);for(let i=0;i<4;i++)R(w/2-3,-16+i*6,6,4,i%2?"#fff":le);R(w/2-1,-28,2,6,D);
  for(const a of[7,w-17]){R(a+1,21,8,10,D);R(a,22,10,8,D);R(a+1,22,8,8,"#9fd3ea");R(a+2,23,3,3,"#d8f0f8")}for(const a of[3,w-17]){R(a,38,14,11,D);R(a+1,39,12,9,"#9fd3ea");R(a+1,39,5,4,"#d8f0f8");R(a+6,39,1,9,D)}
  R(Q+2,36,w-Q*2-4,3,D);R(Q+3,36,w-Q*2-6,2,fx);porta(Q+3,"#fff6e8","#9fd3ea");R(Q+18,40,8,14,"#0002");for(let j=0;j<3;j++)for(let i=0;i<2;i++){R(Q+18+i*4,40+j*5,4,5,fx);R(Q+19+i*4,41+j*5,2,3,pa)}if(neve)curva(1,8,w-2,4,"#fff",9);
  return spr[key]=c}
 /* o comércio da praça: cada um com a sua fachada */
 const col={shop:["#d9573f","#fbe9c4"],wed:["#e58aa8","#fff0f2"],post:["#3f78b5","#eef0e6"],game:["#7a5fc0","#efe7d8"],pet:["#54a868","#eaf7e2"]}[k]||["#d9573f","#f7e4bd"],m=w/2-6;
 R(1,10,w-2,47,D);R(2,11,w-4,45,col[1]);R(2,51,w-4,5,"#b9a78c");R(2,11,4,45,"#fffaf0");R(w-6,11,4,45,"#fffaf0");
 if(k==="shop"){curva(4,-10,w-8,22,D,18);curva(5,-9,w-10,21,col[0],17);R(-1,8,w+2,5,D);R(0,9,w,3,"#fffaf0");azul(6,30,w-12,4,"#d9573f");for(let i=0;i<4;i++){R(11+i*11,-1+Math.abs(i-1.5)*3|0,8,9-(Math.abs(i-1.5)*2|0),D);R(12+i*11,Math.abs(i-1.5)*3|0,6,6-(Math.abs(i-1.5)*2|0),"#9fd3ea")}}
 if(k==="post"){R(-1,8,w+2,5,D);R(0,9,w,3,"#fffaf0");telha(1,2,w-2,6,col[0]);R(m-6,-26,24,36,D);R(m-5,-25,22,34,col[1]);R(m-5,6,22,2,dk);for(let i=0;i<9;i++)R(m-7+i,-26-i*.4,26-i*2,1,i?col[0]:D);R(m-1,-21,14,14,D);R(m,-20,12,12,"#fffaf0");R(m+5,-18,2,6,D);R(m+5,-13,5,2,D);R(m+1,-3,10,9,D);R(m+2,-2,8,7,"#5a6b8a");R(m+5,-1,3,5,"#ffd45c")}
 if(k==="wed"){curva(m-12,-18,36,28,D,18);curva(m-11,-17,34,27,col[0],17);for(let i=0;i<5;i++)R(m-8+i*7,-6+Math.abs(i-2)*3,1,14-Math.abs(i-2)*3,dk);R(m+3,-24,6,7,D);R(m+4,-23,4,5,"#ffd45c");R(-1,8,w+2,5,D);R(0,9,w,3,"#fffaf0");for(let i=0;i<w-6;i+=5){const q=Math.round(Math.sin(i/(w-6)*Math.PI*3)*2);R(3+i,31+q,4,3,"#4f8a46");R(4+i,30+q,2,2,["#fff","#ff9fc0","#ffd45c"][(i/5)%3])}}
 if(k==="game"){for(let i=0;i<4;i++){R(4+i*7,8-i*7,w-8-i*14,9,D);R(5+i*7,9-i*7,w-10-i*14,8,i%2?"#ff7fa8":col[0])}R(-1,9,w+2,4,D);R(0,10,w,2,"#ffd45c");for(let i=0;i<w-4;i+=6)R(2+i,14,3,3,i%12?"#ffe27a":"#ff9a5f")}
 if(k==="pet"){/* duas orelhas e um telhado redondo */for(const x of[6,w-20])for(let i=0;i<14;i++){const q=Math.round(i*.55);R(x+7-q,-10+i,q*2+1,1,D);if(i>2)R(x+8-q,-10+i,q*2-1,1,i>5&&i<13?"#f7b6c8":col[0])}curva(2,-4,w-4,14,D,12);curva(3,-3,w-6,13,col[0],11);R(-1,8,w+2,5,D);R(0,9,w,3,"#fffaf0")}
 porta(Q+3,k==="wed"?"#fff6e8":k==="game"?"#3b2f6b":"#8a5a34",k==="wed"?"#ffd0dc":k==="game"?"#5ad0ff":"#a8744a");jan(4,37);jan(Q+17,37);jan(w-14,37);
 {const I="#33291f";R(10,15,w-20,13,D);R(11,16,w-22,11,"#fff6dc");
  if(k==="shop"){R(m+1,19,10,7,"#d9573f");R(m+3,17,6,2,I);R(m+4,18,4,1,"#fff6dc")}if(k==="wed"){R(m+1,18,4,3,"#d8344a");R(m+7,18,4,3,"#d8344a");R(m,19,12,3,"#d8344a");R(m+2,22,8,2,"#d8344a");R(m+4,24,4,1,"#d8344a")}
  if(k==="post"){R(m-1,17,14,9,I);R(m,18,12,7,"#fff");for(let i=0;i<6;i++){R(m+i,18+Math.floor(i*.7),1,1,I);R(m+11-i,18+Math.floor(i*.7),1,1,I)}}
  if(k==="game"){R(m-1,18,14,7,I);R(m+1,21,4,1,"#fff");R(m+2,20,2,3,"#fff");R(m+8,20,2,2,"#ff6f5e");R(m+10,22,2,2,"#5ad0ff")}
  if(k==="pet"){R(m+3,21,6,5,"#54a868");for(const x of[0,3,7,10])R(m+x+.5,18+(x===3||x===7?-1:1),2,3,"#54a868")}
  for(let i=0;i<w-4;i++){R(2+i,32,1,5,i%8<4?col[0]:"#fff");if(i%8===7)R(i-5,37,7,1,"#0002")}}
 if(neve){R(0,8,w,3,"#fff")}
 return spr[key]=c}
const free=(x,y)=>x>=0&&y>=0&&x<N&&y<NH&&!solid[y*N+x];
/* caminho mais curto até um quadro, ou até encostar nele */
function route(sx,sy,tx,ty,near){if(sx===tx&&sy===ty)return[];const from=new Int32Array(N*NH).fill(-1),q=[sy*N+sx];from[q[0]]=q[0];let best=-1,bd=1e9;
 for(let h=0;h<q.length;h++){const c=q[h],x=c%N,y=c/N|0,d=Math.abs(x-tx)+Math.abs(y-ty);if(d<bd){bd=d;best=c}if(near?d===1:d===0){best=c;break}
  for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]]){const i=x+a,j=y+b,k=j*N+i;if(free(i,j)&&from[k]<0){from[k]=c;q.push(k)}}}
 const p=[];for(let c=best;c!==q[0]&&c>=0;c=from[c])p.unshift([c%N,c/N|0]);return p}
return{N,C,NB,NH,NF,MT,ALT,put,chao,limpaChao,extra,tree,obj,reg:y=>y<NB?0:1,shore,Q,g,solid,at,O,PAL,hash,build,treeS,free,route,mk,D}})();
