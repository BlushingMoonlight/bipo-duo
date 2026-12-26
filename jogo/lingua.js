/* Idiomas: o jogo é escrito em português e traduzido na hora de desenhar. As traduções vêm de textos.js. */
(()=>{"use strict";
const NAMES={pt:"Português",en:"English",es:"Español",fr:"Français",de:"Deutsch",it:"Italiano",nl:"Nederlands",pl:"Polski"},K=window.MopaluKeys||[],D=window.MopaluDict||{},has=k=>k==="pt"||!!D[k];
let L="pt";try{L=localStorage.getItem("mopalu-lang")||""}catch{}if(!has(L)||!NAMES[L]){const l=(navigator.languages||[navigator.language||"en"]).map(s=>s.slice(0,2).toLowerCase()).find(k=>NAMES[k]&&has(k));L=l||(has("en")?"en":"pt")}
let M=new Map(),pats=[],cache=new Map(),nodes=[],cb=()=>{};
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
function load(){M=new Map();pats=[];cache=new Map();const d=D[L];if(!d)return;K.forEach((k,i)=>{const v=d[i];if(!v)return;if(/\{\d\}/.test(k)){const ord=[...k.matchAll(/\{(\d)\}/g)].map(m=>+m[1]);pats.push({re:new RegExp("^"+k.split(/\{\d\}/).map(esc).join(/* "2 de 3" é só de número: senão "Flor de cerejeira" vira "2 sur 3" */k==="{0} de {1}"?"(\\d+)":"(.+?)")+"$"),v,ord,n:k.replace(/\{\d\}/g,"").length})}else M.set(k,v)});pats.sort((a,b)=>b.n-a.n)}
function tr(s){if(L==="pt"||s==null)return String(s??"");s=String(s);if(cache.has(s))return cache.get(s);let o=M.get(s);
 if(o==null){const m=s.match(/^(\d\d\/\d\d) (\d\d)h (.+)$/);if(m)o=`${m[1]} ${m[2]}h ${tr(m[3])}`}
 if(o==null){const m=s.match(/^(.+): (\d+\/\d+)$/);if(m)o=`${tr(m[1])}: ${m[2]}`}
 /* nome de móvel com a linha: cada lado é um texto */
 if(o==null){const m=s.match(/^(.+?) · (.+)$/);if(m)o=`${tr(m[1])} · ${tr(m[2])}`}
 if(o==null)for(const p of pats){const m=s.match(p.re);if(m){o=p.v;p.ord.forEach((n,i)=>{o=o.split("{"+n+"}").join(tr(m[i+1]))});break}}
 if(o==null){o=s;if(window.__miss)window.__miss.add(s)}if(cache.size>3000)cache.clear();cache.set(s,o);return o}
window.MopaluTr=tr;
function page(){document.documentElement.lang=L==="pt"?"pt-BR":L;for(const n of nodes){if(n.t)n.n.nodeValue=n.a+tr(n.t)+n.b;else n.n.setAttribute(n.at,tr(n.v))}}
window.MopaluLang={get:()=>L,name:()=>NAMES[L],list:()=>Object.entries(NAMES).filter(([k])=>has(k)),set(k){L=k;try{localStorage.setItem("mopalu-lang",k)}catch{}load();page();const s=document.getElementById("lang");if(s)s.value=k;cb()},
 start(f){cb=f;const w=document.createTreeWalker(document.querySelector("main"),NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest("script,style,#bench,#lang,#hint,#log,#pw,#ft,#fuv,#idv,#saldo,#fundos,#idiomas,.zoo,h1,.lcd")||!/[A-Za-zÀ-ú]{2}/.test(n.nodeValue)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;while(n=w.nextNode()){const m=n.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);nodes.push({n,a:m[1],t:m[2].replace(/\s+/g," "),b:m[3]})}
  for(const e of document.querySelectorAll("main [placeholder],main [aria-label]:not(#lang)")){for(const at of["placeholder","aria-label"])if(e.hasAttribute(at)&&/[a-zà-ú]{3}/.test(e.getAttribute(at)))nodes.push({n:e,at,v:e.getAttribute(at)})}
  const s=document.getElementById("lang");if(s){for(const[k,v]of this.list()){const o=document.createElement("option");o.value=k;o.textContent=v;s.append(o)}s.onchange=()=>this.set(s.value)}load();page();if(s)s.value=L},nodes:()=>nodes.map(n=>n.t||n.v)};
load()})();
