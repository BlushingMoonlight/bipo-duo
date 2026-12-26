/* A ponte com o aplicativo de Android. Fora dele o MopaluAndroid não existe e nada daqui roda. O que o aplicativo faz do outro lado
   está em android/ e em docs/aplicativo.md: guardar uma cópia do jogo salvo, agendar os avisos e tratar o botão Voltar. */
(()=>{"use strict";
const N=window.MopaluAndroid;if(!N)return;
const $=i=>document.getElementById(i),TR=s=>window.MopaluTr?window.MopaluTr(s):s,manda=o=>N.postMessage(JSON.stringify(o)),MIN=6e4;
let J=null,cel={avisos:false,perguntou:true},copiado="";
/* a marca diz que o armazenamento da página não foi perdido: com ela presente, o aplicativo nunca repõe a cópia por cima */
try{localStorage.setItem("mopalu-aparelho","1")}catch{}
function copia(){const d={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith("mopalu")&&k!=="mopalu-backup")d[k]=localStorage.getItem(k)}}catch{return}
 const s=JSON.stringify(d);if(s!==copiado){copiado=s;manda({t:"copia",d})}}
/* ---------- avisos ---------- */
const FRASE={doente:"Está doente. Dê remédio.",bebe:"O bebê adoeceu. Dê remédio.",fome:"Está com fome.",triste:"Está triste. Dê um lanche ou jogue.",sono:"Está com sono. Apague a luz.",aceso:"Dormiu com a luz acesa. Apague na lua.",cresceu:"Cresceu! Venha ver como ficou."},PRIO=Object.keys(FRASE);
/* das 22h às 8h ninguém é acordado: o aviso passa para as 8h; o do sono só vale na hora, então some */
const calado=ms=>{const h=new Date(ms).getHours();return h>=22||h<8},manha=ms=>{const d=new Date(ms);if(d.getHours()>=22)d.setDate(d.getDate()+1);d.setHours(8,0,0,0);return+d};
function preve(){const S=J.S(),l=[];if(!J.corre()||S.paused||S.st!=="on")return l;
 const t0=Date.now()-S.t%MIN-S.ms,visto={},nota=(k,ms)=>{const g=k==="aceso"?"sono":k==="bebe"?"doente":k;if(visto[g])return;if(calado(ms)){if(g==="sono")return;ms=manha(ms)}visto[g]=1;l.push({k,em:ms})};
 J.simula(2880,(s,evs,i)=>{const p=s.P,ms=t0+i*MIN;if(!p)return;
  for(const[n]of evs){if(n==="evo")nota("cresceu",ms);if(n==="yawn"&&J.sono(s))nota("sono",ms);if(n==="call"){if(s.fam?.sick)nota("bebe",ms);if(p.call.sick===0)nota("doente",ms);if(p.call.hu===0)nota("fome",ms);if(p.call.ha===0)nota("triste",ms);if(p.call.light===0)nota("aceso",ms)}}});
 l.sort((a,b)=>a.em-b.em||PRIO.indexOf(a.k)-PRIO.indexOf(b.k));
 /* no máximo três, com 45 minutos entre um e outro */
 const r=[];for(const a of l)if(r.length<3&&(!r.length||a.em-r[r.length-1].em>=45*MIN))r.push(a);
 const nome=S.P.name||document.querySelector("h1").textContent;return r.map(a=>({em:a.em,titulo:nome,texto:TR(FRASE[a.k])}))}
const planeja=()=>manda({t:"avisos",canal:TR("Avisos"),l:cel.avisos?preve():[]});
/* o que chega da cidade com o jogo fechado: o aplicativo pergunta ao servidor, com a chave da conta, só quantos são */
const FL={vez:"Chegou a vez dele na casa de aluguel!",carta:"Chegou uma carta na cidade.",amigo:"Alguém quer ser amigo dele.",venda:"Vendeu na feira!"};
function longe(){let k="";try{const c=JSON.parse(localStorage.getItem("mopalu-conta"));if(c?.id&&J.S().pz?.net)k=c.id+"."+c.chave}catch{}manda({t:"longe",chave:k,textos:Object.fromEntries(Object.entries(FL).map(([a,b])=>[a,TR(b)]))})}
const guarda=()=>{copia();planeja();longe()};
function mostra(){const b=$("avb");b.textContent=TR(cel.avisos?"Avisos ligados":"Avisos desligados");b.setAttribute("aria-pressed",cel.avisos)}
/* a pergunta vem uma vez só, com ele já nascido e a tela parada */
function pergunta(){const u=J.ui();if(cel.perguntou||J.folha.aberta||document.hidden||J.S().st!=="on"||!J.S().P?.name||u.mode!=="main"||u.ic||J.cena())return;cel.perguntou=true;
 manda({t:"perguntar",titulo:TR("Quer que o celular avise?"),texto:TR("O celular avisa quando ele estiver com fome, triste, doente, com sono ou quando crescer. São no máximo três avisos por saída, nunca das 22h às 8h."),sim:TR("Quero"),nao:TR("Agora não")})}
/* ---------- segredo do volume ---------- */
/* 15 toques seguidos no volume para baixo e uma pausa: pontos. Se seguir até 20, em vez dos pontos, tudo no máximo. */
let toques=0,espera=0;function volume(){if(!J)return;clearTimeout(espera);if(++toques===20){toques=0;return J.truque(20)}espera=setTimeout(()=>{const n=toques;toques=0;if(n>=15)J.truque(15)},toques>=15?1500:2500)}
/* ---------- botão Voltar ---------- */
/* o Voltar é o B da cidade e o C do aparelho, onde o B confirma. Devolve o texto do aviso de saída quando não há o que fechar. */
function voltar(){const u=J.ui(),m=u.mode,sair=TR("Aperte voltar de novo para sair.");
 if(window.MopaluNome.aberta){if(document.getElementById("nms").hidden)return sair;window.MopaluNome.fecha();return""}
 if(J.folha.aberta)return J.folha.volta(),"";
 if(J.digita())return J.fecha(),"";
 if(m==="praca"&&!J.cena()){if(!J.PZ.busy())return sair;J.PZ.key("B");return""}
 if(J.S().paused||["play","name","set"].includes(m))return sair;
 if(m==="code")return J.casa(),"";
 if(J.cena()||m!=="main"||u.ic)return J.press(m==="clock"&&!J.cena()?"B":"C"),"";
 return sair}
window.MopaluAparelho={volume,preve:()=>preve(),voltar:()=>J?voltar():"",avisos:()=>cel.avisos,trocaAvisos:()=>manda({t:"ligar",v:!cel.avisos}),
liga(api){J=api;N.onmessage=e=>{cel=JSON.parse(e.data);mostra();if(cel.avisos)planeja()};$("avisos").hidden=false;$("avb").onclick=this.trocaAvisos;mostra();manda({t:"oi"});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)guarda()});addEventListener("pagehide",guarda);
 setInterval(()=>{if(!document.hidden)guarda()},MIN);setInterval(()=>{mostra();pergunta()},2500);setTimeout(copia,3000)}}})();
