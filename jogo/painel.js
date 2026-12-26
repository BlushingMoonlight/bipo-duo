/* As telas do Select e do Start na cidade: a ficha dele, em páginas, e o menu em quadros com ícone. */
window.PainelMod=function(X,C){
"use strict";
const{api,S,Z,h,F,HP,open,shut,icon,iconC,RES,lv}=X,tr=s=>X.tr(s),AZ="#1b2550",FO="#f4f6fc",LI="#d5dcee",VI="#2c5be8",LA="#ff7a35",CZ="#5b678c",P=()=>S().P;
const caixa=(x,y,w,a,f)=>{h.fillStyle=f;h.fillRect(x,y,w,a)},placa=(x,y,w,a,f="#fff",b=LI)=>{caixa(x,y,w,a,b);caixa(x+3,y+3,w-6,a-6,f)};
/* escreve cabendo na largura: diminui a letra em vez de cortar */
function letra(s,x,y,{z=30,w=560,c=AZ,al="left",p=500}={}){s=tr(String(s));h.font=F(z,p);const m=h.measureText(s).width;if(m>w)h.font=F(Math.max(17,Math.floor(z*w/m)),p);h.fillStyle=c;h.textAlign=al;h.textBaseline="middle";h.fillText(s,x,y,w);h.textAlign="left"}
const cor=(n,x,y,s=34,t=4)=>{h.imageSmoothingEnabled=false;for(let i=0;i<t;i++)h.drawImage(icon(i<n?"heart":"hollow",i<n?"#e0405a":"#aab4cf"),x+i*(s+5),y,s,s)};
const barra=(q,x,y,w,c=VI)=>{caixa(x,y,w,18,LI);caixa(x+3,y+3,Math.round((w-6)*Math.max(0,Math.min(1,q))),12,c)};
const topo=(t,y0=0)=>{caixa(0,y0,640,72,AZ);letra(t,28,y0+37,{z:40,c:"#fff",w:420,p:600})};
/* ---------- a ficha ---------- */
const FASE={baby:"Bebê",kid:"Criança",teen:"Jovem",adult:"Adulto",elder:"Idoso",secret:"Secreto"},JEITO={serio:"sério",normal:"normal",travesso:"travesso",fragil:"frágil",teimoso:"teimoso"},ABAS=["Ficha","Saúde","Talentos","Coleção"];
const saude=p=>p.sick||p.tooth?"doente":p.sleep?"dormindo":"saudável";
const PAG=[
()=>{const p=P(),c=api.C[p.f],n=Object.keys(api.C).indexOf(p.f)+1;placa(28,150,248,270);h.imageSmoothingEnabled=false;caixa(56,372,192,10,"#e3e9f7");C.retrato(152,372,10,p.sleep?"zz":p.sick?"mad":"ok");letra("#"+String(n).padStart(3,"0"),152,398,{z:28,c:CZ,al:"center"});
 letra(p.name||"?",300,178,{z:52,w:310,p:600});letra(c.n,300,222,{z:32,w:190,c:CZ});letra(`Nível ${X.ECO.nivel()}`,612,222,{z:28,w:112,al:"right",c:VI,p:600});if(Z().insP)X.ECO.selo(Z().insP,212,156,56);caixa(300,250,312,3,LI);
 const l=[["Fase",FASE[c.st]||"Secreto"],["Sexo",p.g==="F"?"fêmea":"macho"],["Idade",`${p.age} anos`],["Peso",`${p.wt} lb`]];if(c.st==="adult"&&JEITO[c.grp])l.push(["Jeito",JEITO[c.grp]]);l.forEach(([a,b],i)=>{letra(a,300,276+i*34,{z:28,w:120,c:CZ});letra(b,612,276+i*34,{z:30,w:180,al:"right"})});
 [["Geração",S().gen,"royal"],["Moedas",S().pts,"star"],["Amigos",Object.values(Z().fr).filter(f=>f.p>=25).length,"heart"]].forEach(([a,b,k],i)=>{const x=28+i*198;placa(x,440,188,118);h.imageSmoothingEnabled=false;h.drawImage(iconC(k),x+14,456,40,40);letra(b,x+172,477,{z:40,w:112,al:"right",p:600});letra(a,x+94,530,{z:27,w:164,c:CZ,al:"center"})});
 return p.sleep?"Está dormindo.":X.CUI.alerta()||"Tudo bem com ele."},
()=>{const p=P(),l=[["Fome",x=>cor(Math.min(4,p.hu),x,-17)],["Alegria",x=>cor(Math.min(4,p.ha),x,-17)],["Educação",0,p.tr/10,`${p.tr}/10`],["Saúde",0,0,saude(p)],["Banheiro",0,0,p.pre>0?"agora!":"tranquilo"],["Limpeza",0,0,p.poop?"precisa limpar":"limpo"]];l.forEach(([a,f,q,s],i)=>{const y=150+i*68;placa(28,y,584,60);letra(a,50,y+31,{z:32,w:220});if(f){h.save();h.translate(0,y+31);f(430);h.restore()}else if(s&&!q&&a!=="Educação")letra(s,592,y+31,{z:30,w:300,al:"right",c:/agora|doente|precisa/.test(s)?"#c8361b":CZ});else{barra(q,360,y+22,150);letra(s,592,y+31,{z:28,w:70,al:"right",c:CZ})}});return"A abre o Cuidar dele."},
()=>{C.tal().forEach(([n,q],i)=>{const y=150+i*80;placa(28,y,584,70);letra(n,50,y+36,{z:32,w:290});h.imageSmoothingEnabled=false;for(let k=0;k<5;k++)h.drawImage(icon("star",k<q?"#f0a81c":"#cdd5e8"),382+k*43,y+16,38,38)});return"Quanto mais faz, melhor fica."},
()=>{const l=[...C.colecao(),["Amigos",RES.filter(r=>lv(Z().fr[r.id]?.p||0)>=2).length,RES.length]].slice(0,18),m=Math.ceil(l.length/2),a=Math.min(66,Math.floor(462/m));l.forEach(([n,q,t],i)=>{const x=28+(i%2)*296,y=146+(i>>1)*a;placa(x,y,288,a-6);letra(n,x+14,y+a*.3,{z:25,w:180});letra(`${q}/${t}`,x+274,y+a*.3,{z:25,w:80,al:"right",c:CZ});barra(q/t,x+14,y+a*.56,260,q===t?"#2f9e62":VI)});return"A abre o álbum."}];
function ficha(){let a=0;open("Ficha",[],[["Voltar",shut]],{ficha:1,tela(){caixa(0,0,640,HP,FO);topo("Ficha");letra("B fecha",612,37,{z:26,w:180,al:"right",c:"#b9c6ee"});
  ABAS.forEach((n,i)=>{const w=146,x=28+i*146;caixa(x,84,w-6,48,i===a?VI:"#e3e9f7");letra(n,x+w/2-3,109,{z:27,w:w-18,al:"center",c:i===a?"#fff":AZ,p:i===a?600:500})});
  const r=PAG[a]();caixa(0,612,640,HP-612,AZ);letra(r,320,642,{z:30,w:590,al:"center",c:"#fff"});letra("Setas mudam de página.",320,678,{z:24,w:590,al:"center",c:"#b9c6ee"})},
 nav(d){a=(a+(d[0]||d[1])+ABAS.length)%ABAS.length},tecla(b){if(b!=="A")return false;if(a===1){X.CUI.menu();return true}if(a===3&&!X.scene){C.album();return true}a=(a+1)%ABAS.length;return true}})}
/* o Select: abre, fecha, e não atrapalha jogo nem pergunta aberta */
function select(){const m=X.menu;if(m?.ficha||m?.cuida)return shut();if(m&&!m.grade)return;if(!P())return;const s=X.scene;if(!m&&s&&(!s.room&&!s.inn||s.trava))return X.toast("Termine aqui ou aperte B para sair.");api.tune(api.SOM.key);X.CUI.menu()}
/* ---------- o menu em quadros ---------- */
function grade(m){const l=m.opts,n=Math.ceil(l.length/2),ah=m.art?m.ah:0,RH=Math.min(82,Math.floor((HP-104-ah)/n)),H=72+ah+n*RH+20,y0=Math.round((HP-H)/2);caixa(0,0,640,HP,"#141b3dd9");caixa(16,y0-4,608,H+8,AZ);caixa(20,y0,600,H,FO);caixa(20,y0,600,60,AZ);letra(m.title,40,y0+31,{z:38,c:"#fff",w:400,p:600});letra("B fecha",600,y0+31,{z:24,w:150,al:"right",c:"#b9c6ee"});
 if(m.art)m.art(y0+72);const y1=y0+72+ah;l.forEach((o,i)=>{const x=32+(i%2)*292,y=y1+(i>>1)*RH,u=i===m.cur,a=RH-8,w=284;placa(x,y,w,a,u?VI:"#fff",u?AZ:LI);h.imageSmoothingEnabled=false;caixa(x+10,y+a/2-24,48,48,u?"#fff":"#e9eefa");if(o[5])X.LOJA.peca(o[5]+(o[5]==="mo"?"poltrona0":o[5]==="re"?"poltrona6":o[5]==="fl"?"poltrona2":o[5]==="pr"?"poltrona7":o[5]==="ar"?"poltrona5":o[5]==="dc"?"poltrona4":o[5]==="es"?"poltrona0":"poltrona1"),x+34,y+a/2+20,1.6);else h.drawImage(o[4]?iconC(o[4]):icon("shell","#8f9bbd"),x+14,y+a/2-20,40,40);
  const s=o[3]||"",ag=o[3]==="agora!";letra(o[0],x+68,y+a/2+(s?-11:1),{z:29,w:w-80,c:u?"#fff":AZ,p:u?600:500});if(s)letra(s,x+68,y+a/2+17,{z:23,w:w-80,c:u?"#dfe7ff":ag?"#c8361b":CZ})})}
const anda=(m,d)=>{const n=m.opts.length,c=m.cur%2,f=(n-1)>>1;if(d[0])m.cur=(m.cur+d[0]+n)%n;else{const l=((m.cur>>1)+d[1]+f+1)%(f+1);m.cur=Math.min(l*2+c,n-1)}};
/* o retrato com os medidores, no alto do Cuidar dele */
const resumo=y=>{const p=P();placa(32,y,576,122);caixa(44,y+12,98,98,"#e9eefa");h.imageSmoothingEnabled=false;C.retrato(93,y+104,4,p.sleep?"zz":p.sick||p.tooth?"mad":"ok");letra(p.name||"?",160,y+34,{z:36,w:176,p:600});letra(saude(p),160,y+66,{z:26,w:190,c:p.sick||p.tooth?"#c8361b":CZ});letra(`${p.wt} lb`,160,y+94,{z:26,w:190,c:CZ});letra("Fome",362,y+36,{z:27,w:78,c:CZ});cor(Math.min(4,p.hu),446,y+20,32);letra("Alegria",362,y+84,{z:27,w:78,c:CZ});cor(Math.min(4,p.ha),446,y+68,32)};
return{caixa,placa,letra,ficha,select,grade,anda,resumo,saude}};
