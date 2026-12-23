/* A página de regras e privacidade: o idioma e o pedido de apagar a conta com o código de recuperação. */
(()=>{"use strict";
const $=i=>document.getElementById(i),tr=s=>window.MopaluTr(s);let m="";const diz=s=>{m=s;$("fim").textContent=tr(s)};
window.MopaluLang.start(()=>{document.title=tr("Regras e privacidade");if(m)diz(m)});document.title=tr("Regras e privacidade");
let certeza=0;$("apaga").onsubmit=async e=>{e.preventDefault();const codigo=$("cod").value.trim();if(!codigo)return;if(!certeza){certeza=1;return diz("Isso não tem volta. Toque de novo para apagar.")}certeza=0;
 try{const r=await fetch("api/apagar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({codigo})}),o=await r.json();if(o.ok)$("cod").value="";diz(o.ok?"Conta apagada.":r.status===404?"Esse código não existe. Confira as letras.":"Não deu agora. Tente mais tarde.")}catch{diz("Não deu agora. Tente mais tarde.")}};
$("cod").oninput=()=>{certeza=0}})();
