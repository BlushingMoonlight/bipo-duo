/* Uma lista de amigos só, igual no aparelho e na cidade: os moradores e os jogadores. E a memória das conversas. */
window.AmigosMod=function(X,C,HIS){
"use strict";
const{api,S,Z,h,HP,open,shut,toast,lv,LV,RES,sprite,colOf,icon,hour,one,rain,season,evNow,day}=X,tr=s=>X.tr(s);
const MO=HIS.MO.map(r=>({...r,de:"das terras do leste",leste:1})),TODOS=[...RES,...MO],POR=Object.fromEntries(TODOS.map(r=>[r.id,r])),FA=window.MopaluFalas||{};
/* ---------- as falas: cada uma tem a sua hora, e nenhuma volta antes de a lista acabar ---------- */
let pescou=-1e9,nf=-1;const soma=o=>Object.values(o||{}).reduce((a,b)=>a+(+b||0),0);
const QD={manha:r=>{const a=r.a??5;return hour()>=a&&hour()<a+4},noite:()=>X.night()>.5,chuva:()=>rain(),bravo:()=>X.TEMPO.st>0,verao:()=>season()===0,outono:()=>season()===1,inverno:()=>season()===2,primavera:()=>season()===3,festa:()=>!!evNow(),
 roupa:()=>Object.values(Z().wear||{}).some(Boolean),peixe:()=>X.t-pescou<240,casa:()=>!!Z().lar,sumiu:()=>Z().sumiu===day(),leste:()=>(Z().mu?.fg||[]).length>40||X.MUNDO.fora(),pet:()=>!!Z().bichos?.length,trabalho:()=>!!Z().emp?.id};
function escolhe(r){const f=FA[r.id];if(!f)return null;const z=Z(),v=lv(z.fr[r.id]?.p||0),m=z.ouvi[r.id]||(z.ouvi[r.id]=[]),pode=[];let i=0,seq={};
 for(const c in f)for(const s of f[c]){const n=i++;if(c==="amigo"&&v<2||c==="melhor"&&v<3||QD[c]&&!QD[c](r))continue;/* as histórias em capítulos vão na ordem */if((c==="outros"||c==="melhor")&&!m.includes(n)){if(seq[c])continue;seq[c]=1}pode.push([n,s,QD[c]?6:c==="melhor"||c==="outros"?3:c==="amigo"?2:1])}
 let l=pode.filter(q=>!m.includes(q[0]));if(!l.length){const u=m.at(-1);z.ouvi[r.id]=m.filter(n=>!pode.some(q=>q[0]===n));l=pode.filter(q=>q[0]!==u)}if(!l.length)return null;
 let t=Math.random()*l.reduce((a,q)=>a+q[2],0);const e=l.find(q=>(t-=q[2])<=0)||l[0];z.ouvi[r.id].push(e[0]);z.ecoC++;return e[1]}
/* ---------- a lista ---------- */
const HF=v=>`${String(Math.floor(v%24)).padStart(2,"0")}h`;
const estado=r=>r.leste?"":X.awake(r)?"acordado":"dormindo";
const conhecidos=()=>TODOS.filter(r=>Z().fr[r.id]).sort((a,b)=>Z().fr[b.id].p-Z().fr[a.id].p);
/* jogadores: os do online e os que o aparelho já encontrou de perto; a mesma pessoa aparece uma vez só */
function jogadores(){const l=X.REDE.lista().map(a=>({id:a.id,n:a.eu?.n||"PALU",j:a.eu?.j,f:a.eu?.f,g:a.eu?.g,c:a.eu?.c,s:!a.ok?a.pedi?"pedido feito":"quer ser amigo":a.on==null?"fora":"na cidade",on:a.on!=null&&a.ok,abre:()=>X.REDE.perfil(a.id)}));
 for(const[k,a]of Object.entries(S().friends||{}).sort((a,b)=>b[1].fr-a[1].fr)){if(k[0]==="@"||!X.C[a.f]||l.some(q=>q.n===a.n&&q.f===a.f))continue;l.push({id:k,n:a.n,f:a.f,g:a.g,s:"do aparelho",fr:a.fr,abre:()=>doAparelho(k)})}return l}
const V=()=>lista(aba),rosto=(f,c)=>y=>{h.imageSmoothingEnabled=false;h.drawImage(sprite(f,"joy",0,0,c||colOf(f)),250,y,140,140)};
function doAparelho(k){const a=S().friends[k];open(a.n,["Amigo de perto, do aparelho.",`Amizade: ${a.fr} de 100`],[["Voltar",V]],{art:rosto(a.f),ah:148})}
function morador(r){const z=Z(),o=z.fr[r.id],e=r.leste?null:X.pets.find(p=>p.r===r),n=(FA[r.id]?Object.values(FA[r.id]).flat().length:0);
 open(r.n,[r.de,LV(r,lv(o.p)),...(r.leste?[]:[X.awake(r)?"Está pela cidade agora.":`Dorme até as ${HF(r.a)}.`]),...(n?[`Conversas ouvidas: ${(z.ouvi[r.id]||[]).length} de ${n}`]:[])],[
  ...(e?[["Ir até lá",()=>{X.menuOff();const m=X.my;if(m.boat)return toast("Primeiro desembarque.");if(m.y>69&&m.y<84&&m.x<20)return toast("Volte de barco primeiro.");X.scene=null;X.drive([e.x,e.y]);if(X.dest||m.path.length)toast(`Indo: ${r.n}`)}]]:r.leste&&X.MUNDO.fora()?[["Ir até lá",()=>{X.menuOff();if(r.y>=148===X.MUNDO.mar()&&r.y<148&&r.y>=84!==X.MUNDO.fundo())return toast(r.y>=84?"Fica nas Fundezas. Desça pela escada das ruínas.":"Fica lá em cima. Primeiro suba.");X.LAR.guia([r.x,r.y+1])}]]:[]),["Voltar",V]],{art:rosto(r.f,colOf(r.f)),ah:148})}
let aba=0;function lista(q=0){aba=q;const pn=()=>X.PAINEL;let cur=0,top=0;const N=7,AB=["Moradores","Jogadores"],linhas=()=>aba?jogadores().map(a=>({n:a.n,s:a.j?`De ${a.j}.`:"",v:a.s,on:a.on,f:a.f,c:a.c,a:a.abre})):conhecidos().map(r=>({n:r.n,s:r.de,v:LV(r,lv(Z().fr[r.id].p)),k:lv(Z().fr[r.id].p),f:r.f,on:!r.leste&&X.awake(r),a:()=>morador(r)}));
 open("Amigos",[],[["Voltar",shut]],{ficha:1,amigos:1,tela(){const{caixa,letra,placa}=pn(),l=linhas();caixa(0,0,640,HP,"#f4f6fc");caixa(0,0,640,72,"#1b2550");letra("Amigos",28,37,{z:40,c:"#fff",w:380,p:600});letra("B fecha",612,37,{z:26,w:180,al:"right",c:"#b9c6ee"});
  AB.forEach((n,i)=>{caixa(28+i*294,84,288,48,i===aba?"#2c5be8":"#e3e9f7");letra(n,172+i*294,109,{z:29,w:260,al:"center",c:i===aba?"#fff":"#1b2550",p:i===aba?600:500})});
  cur=Math.max(0,Math.min(cur,l.length-1));if(cur<top)top=cur;if(cur>=top+N)top=cur-N+1;
  if(!l.length)(aba?X.REDE.on()?["Ainda ninguém por aqui.","Chegue perto de um jogador e aperte A."]:["Ainda ninguém por aqui.","Entre no online para encontrar jogadores."]:["Ele ainda não conhece ninguém.","Chegue perto de um morador e aperte A."]).forEach((s,i)=>letra(s,320,300+i*44,{z:30,w:580,al:"center",c:i?"#5b678c":"#1b2550"}));
  l.slice(top,top+N).forEach((q,i)=>{const y=142+i*66,u=i+top===cur;placa(28,y,584,62,u?"#2c5be8":"#fff",u?"#1b2550":"#d5dcee");h.imageSmoothingEnabled=false;caixa(38,y+7,48,48,u?"#fff":"#e9eefa");if(q.f&&X.C[q.f])h.drawImage(sprite(q.f,"ok",0,0,q.c||colOf(q.f)),38,y+7,48,48);if(q.on)caixa(78,y+45,10,10,"#2f9e62");
   letra(q.n,102,y+(q.s?22:32),{z:31,w:210,c:u?"#fff":"#1b2550",p:600});if(q.s)letra(q.s,102,y+46,{z:22,w:230,c:u?"#dfe7ff":"#5b678c"});if(q.k!=null)for(let k=0;k<3;k++)h.drawImage(icon(k<q.k?"heart":"hollow",k<q.k?"#e0405a":u?"#dfe7ff":"#aab4cf"),q.k==null?0:500+k*34,y+6,28,28);letra(q.v,602,y+(q.k!=null?47:32),{z:23,w:240,al:"right",c:u?"#dfe7ff":"#5b678c"})});
  if(top>0)letra("▲",320,138,{z:20,al:"center"});caixa(0,612,640,HP-612,"#1b2550");letra(l.length?`${cur+1} de ${l.length}`:"",320,642,{z:28,w:590,al:"center",c:"#fff"});letra("Setas para os lados trocam a lista.",320,678,{z:24,w:590,al:"center",c:"#b9c6ee"})},
 nav(d){if(d[0]){aba=1-aba;cur=top=0}else cur=Math.max(0,cur+d[1])},tecla(b){if(b!=="A")return false;const l=linhas();if(l[cur])l[cur].a();return true}})}
/* ---------- o laço ---------- */
function tick(){const n=soma(Z().fishN);if(nf>=0&&n>nf)pescou=X.t;nf=n}
function entra(){const z=Z(),d=day();nf=-1;if(z.vu&&d-z.vu>=2)z.sumiu=d;z.vu=d}
/* o aparelho mostra os mesmos moradores */
const doBolso=()=>TODOS.filter(r=>(Z().fr[r.id]?.p||0)>0).sort((a,b)=>Z().fr[b.id].p-Z().fr[a.id].p).map(r=>({n:r.n.toUpperCase(),f:r.f,g:r.g,fr:Z().fr[r.id].p}));
return{lista,escolhe,tick,entra,conhecidos,jogadores,doBolso,POR,MO,QD}};
