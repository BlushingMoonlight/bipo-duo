/* A tela do nome, do jogador ("j") e do bichinho ("p"): o teclado do celular, só letra sem acento e número, de 3 a 10. Com servidor, ela
   diz na hora se o nome já tem dono; sem servidor, o nome fica escolhido e a reserva é feita ao entrar no online. */
window.NomeMod=function(op){"use strict";const{TR,S,livre,grava,som}=op;
const $=i=>document.getElementById(i),d=$("nome"),cx=$("nmi"),av=$("nma"),ok=$("nmo"),sai=$("nms"),MSG={forma:"De 3 a 10 letras e números, sem espaço.",feia:"Esse nome não pode. Tente outro.",dono:"Esse nome já tem dono. Tente outro.",ver:"Vendo se está livre…",livre:"Está livre!"};
const limpa=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,10),atual=t=>(t==="j"?S().owner:S().P?.name)||"";
let fim=null,tipo="p",vez=0,rel=0,res={};
const diz=k=>{av.textContent=TR(MSG[k]);av.dataset.k=k};
/* devolve null (livre), "sem" (sem servidor) ou o motivo */
async function confere(n){if(n.length<3)return"forma";if(n in res)return res[n];const r=await livre(tipo,n)||null;if(r!=="sem")res[n]=r;return r}
function escreveu(){const n=limpa(cx.value);if(cx.value!==n)cx.value=n;const v=++vez;clearTimeout(rel);ok.disabled=n.length<3;diz("forma");if(n.length<3||n===atual(tipo))return;
 rel=setTimeout(async()=>{const q=setTimeout(()=>v===vez&&diz("ver"),250),r=await confere(n);clearTimeout(q);if(v!==vez)return;if(r==="sem")return diz("forma");ok.disabled=!!r;diz(r||"livre")},350)}
cx.oninput=e=>{if(!e.isComposing)escreveu()};cx.addEventListener("compositionend",escreveu);
$("nmf").onsubmit=async e=>{e.preventDefault();const n=limpa(cx.value);cx.value=n;if(ok.disabled||n.length<3)return;const v=++vez;clearTimeout(rel);ok.disabled=true;const r=n===atual(tipo)&&!res[n]?null:await confere(n);if(v!==vez)return;if(r&&r!=="sem"){som(false);return diz(r)}const f=fim;fim=null;d.close();grava(tipo,n);som(true);f?.(true)};
const larga=()=>{const f=fim;fim=null;vez++;clearTimeout(rel);d.close();f?.(false)};sai.onclick=larga;d.addEventListener("cancel",e=>{e.preventDefault();if(!sai.hidden)larga()});
/** Abre a tela. {nao: o motivo de estar pedindo outro, sai: dá para desistir}. Devolve true se escolheu. */
function pede(t,{nao=null,sai:s=false}={}){return new Promise(r=>{if(fim){const f=fim;fim=null;f(false)}tipo=t;fim=r;res={};const n=limpa(atual(t));if(nao==="dono"||nao==="feia")res[n]=nao;
 $("nmt").textContent=TR(t==="j"?"Seu nome de jogador":"Nome do bichinho");$("nmd").textContent=TR(t==="j"?"É assim que os outros jogadores vão ver você. Cada nome tem um dono só.":"Ele vai se chamar assim. Cada nome tem um dono só.");ok.textContent=TR("Usar este nome");sai.textContent=TR("Agora não");sai.hidden=!s;
 $("nmc").hidden=nao!=="dono";$("nmc").textContent=TR("Era você em outro aparelho? Toque em Agora não e use o seu código em Menu, Online.");cx.value=n==="PALU"?"":n;escreveu();if(nao&&MSG[nao]&&n){ok.disabled=true;diz(nao)}if(!d.open)d.showModal();cx.focus();cx.select()})}
return{pede,limpa,get aberta(){return d.open},fecha(){if(!sai.hidden)larga()}}};
