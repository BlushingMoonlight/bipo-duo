/* A parte online: outros jogadores na praça, amigos, visitas, cartas, casamento e a casa doada. Sem servidor, nada daqui aparece. */
window.RedeMod=function(X,C){
"use strict";
const{api,S,Z,h,F,clamp,open,shut,toast,emote,pts,diary,sprite,colOf,HP,D,Q,RES}=X,tr=s=>X.tr(s),K=api.cuida,V=()=>X.menuOff(),BASE=window.MOPALU_SERVIDOR||"",VER="0.4.1";
const PH=["Oi!","Tudo bem?","Vamos brincar?","Vem comigo!","Que legal!","Obrigado!","Boa noite!","Tchau!","Bom dia!","Sim!","Não, obrigado.","Espera um pouco.","Vamos pescar?","Vamos para a praia?","Vamos subir a montanha?","Vamos para a fonte?","Adorei a sua roupa!","Vamos ser amigos?","Posso visitar você?","Parabéns!","Que fofo!","Desculpa!","Já volto.","Achei um tesouro!"];
const CARTA=["Oi! Pensei em você hoje.","Vem me visitar qualquer dia!","Um abraço bem longe daqui.","Feliz dia para você!","Adorei a sua casa!","Obrigado pela visita!","Vamos pescar juntos amanhã?","Parabéns pelo bebê!","Feliz aniversário!","Senti sua falta na praça.","Trouxe um presente da praia.","Boa noite e bons sonhos!"];
const NAO={contato:"Sem links, contatos nem números longos na praça.",feia:"Essa palavra não pode aqui.",calma:"Calma, uma mensagem de cada vez.",longe:"Essa pessoa não está por aqui agora.",ocupado:"Agora não dá para receber visita.",recusou:"A resposta foi: ainda não.",casar:"Para casar, os dois precisam ser adultos há um dia, menino e menina, e sem bebê.",cartas:"Por hoje já foram cartas demais. Amanhã tem mais.",presente:"Um presente por dia para cada amigo.",doacao:"Só uma casa doada por semana.",lista:"A lista de amigos está cheia.",juntos:"Vocês já estão na mesma praça.",cheia:"A praça dessa pessoa está cheia."};
const MOT=[["nome","O nome dele"],["fala","O que ele disse"],["incomoda","Fica incomodando"],["outro","Outra coisa"]];
/* ---------- a conta: uma chave que fica neste aparelho ---------- */
let conta=null;try{conta=JSON.parse(localStorage.getItem("mopalu-conta"))}catch{}const guarda=c=>{conta=c;try{c?localStorage.setItem("mopalu-conta",JSON.stringify(c)):localStorage.removeItem("mopalu-conta")}catch{}};
let ha=null,chat=false,perg=null;
async function pede(m,u,corpo,auth){const r=await fetch(BASE+"/api/"+u,{method:m,cache:"no-store",headers:{...(corpo?{"Content-Type":"application/json"}:{}),...(auth&&conta?{Authorization:`Bearer ${conta.id}.${conta.chave}`}:{})},body:corpo?JSON.stringify(corpo):undefined});let o={};try{o=await r.json()}catch{}return{...o,st:r.status}}
/* no claude.ai e no arquivo solto não há servidor: nem pergunta */
const tem=()=>perg||(perg=(async()=>{if(!BASE&&(window.claude||!/^http/.test(location.protocol)))return ha=false;try{const o=await pede("GET","estado");ha=!!o.online;chat=!!o.chat}catch{ha=false}if(!ha)setTimeout(()=>{perg=null},60000);return ha})());
/* o jogo que voltou do backup do celular pode ser velho: o online só liga de novo se a pessoa quiser, ou com o código */
function veioDoBackup(){try{if(!localStorage.getItem("mopalu-backup"))return;localStorage.removeItem("mopalu-backup");if(!conta&&Z().net){Z().net=0;api.save();toast("O bichinho voltou do backup do celular. Para o online, use o seu código em Menu, Online.",7000)}}catch{}}
/* ---------- a ligação ---------- */
let ws=null,st="off",sala=0,eu=null,gente=new Map(),amigos=[],cartas=[],doa=[],calado=false,tenta=0,volta=0,ult=[],cena=null,sess=null,ultCasa="",tCasa=0,tEu=0,ped=[],tJogo=0,uso={},digo=null;
const on=()=>st==="on",manda=(...m)=>{if(ws?.readyState===1)ws.send(JSON.stringify(m))},NOME=/^[A-Z0-9.]{1,10}$/,conhece=e=>e&&typeof e==="object"&&Object.hasOwn(X.C,e.f)&&NOME.test(e.n)&&(e.j===undefined||NOME.test(e.j));
const ficha=()=>{const v=K.vis();return{n:NOME.test(v.n||"")?v.n:"PALU",j:NOME.test(S().owner||"")?S().owner:"PALU",f:v.f,g:v.g,st:K.fase(),w:{...Z().wear},c:X.my.col,s:v.luck,a:v.ad||"normal",d:!!v.day,b:!!S().fam}};
const modo=()=>(X.my.bike?1:0)|(X.my.boat?2:0)|(X.my.dance>X.t?4:0);
async function liga(){if(st!=="off"||!Z().net)return;st="liga";try{if(!await tem())throw 0;if(!conta){const c=await pede("POST","conta");if(!c.id)throw 0;guarda({id:c.id,chave:c.chave})}if(st!=="liga")return;
 const w=ws=new WebSocket((BASE||location.origin).replace(/^http/,"ws")+"/online");w.onopen=()=>{eu=ficha();ult=[X.my.x,X.my.y,modo()];cena=!!X.scene;w.send(JSON.stringify(["ola",{v:1,id:conta.id,chave:conta.chave,eu,x:ult[0],y:ult[1],cena}]))};
 w.onmessage=e=>{if(w!==ws)return;let m;try{m=JSON.parse(e.data)}catch{return}if(Object.hasOwn(R,m[0]))R[m[0]](...m.slice(1))};
 w.onclose=e=>{if(w!==ws)return;const era=on();solta();if(e.code===4401){guarda(null);tenta=0;return agenda(2)}if(e.code===4001){Z().net=0;api.save();return X.on()&&toast("Esta conta entrou em outro aparelho. Aqui ele segue sem os outros jogadores.",6000)}if(e.code===4002||e.code===4004)return;if(era&&X.on())toast("A conexão caiu. Tentando de novo…");agenda(Math.min(60,3*2**tenta++))}}
 catch{st="off";ws=null;agenda(Math.min(120,10*2**tenta++))}}
const agenda=s=>{volta=X.t+s*(.8+Math.random()*.4)};
function solta(){if(sess)fimSess();ws=null;st="off";gente.clear();sala=0;ped=[]}
function desliga(){const w=ws;solta();volta=0;w?.close()}
/* ---------- o que chega ---------- */
const novo=([id,e,x,y,m,c])=>{if(!conhece(e))return;const p=X.ent({j:1,id,sp:4.2});X.place(p,x,y);gente.set(id,p);veste(p,e);modoDe(p,m);p.cena=!!c};
const veste=(p,e)=>{p.eu=e;p.f=e.f;p.col=e.c||colOf(e.f);p.wear=e.w||{}},modoDe=(p,m)=>{p.bike=!!(m&1);p.boat=!!(m&2);if(m&4)p.dance=X.t+3};
/* o nome já tem dono: escolhe outro e entra de novo. Sem um nome só seu, o online fica desligado. */
async function outroNome(n){const era=on();for(const t of["j","p"])if(n?.[t]&&!await window.MopaluNome.pede(t,{nao:n[t],sai:true})){if(!era){Z().net=0;api.save();toast("Sem um nome livre, o online fica desligado.",5000)}return}
 api.save();if(on()){eu=ficha();manda("eu",eu)}else{tenta=0;liga()}}
/* a tela do nome pergunta se ele está livre: null é sim, "sem" é sem servidor */
async function nomeLivre(t,n){if(!await tem())return"sem";try{const o=await pede("POST","nome",{t,n},true);return o.st===200?o.nao:"sem"}catch{return"sem"}}
const R={
 nomes(n){outroNome(n)},
 oi(o){st="on";tenta=0;chat=!!o.chat;calado=false;conta1("online");if(!Z().codN){Z().codN=1;api.save();setTimeout(()=>X.on()&&toast("Seus nomes estão reservados! Guarde o código em Menu, Online, Minha conta.",7000),4500)}},
 sala(n,l){sala=n;gente.clear();l.forEach(novo);toast(l.length?l.length===1?"Tem mais 1 jogador nesta praça.":`Tem mais ${l.length} jogadores nesta praça.`:"Você é o primeiro nesta praça.",3500)},
 entra(p){novo(p)},sai(id){gente.delete(id);const g=sess?.scene.gs;if(g)tiraG(id)},
 anda(l){for(const[id,x,y,m]of l){const p=gente.get(id);if(!p)continue;const d=Math.abs(p.x-x)+Math.abs(p.y-y);modoDe(p,m);if(d>9){X.place(p,x,y);continue}if(!d)continue;const f=p.path.at(-1)||[p.x,p.y];if(p.path.length<6&&Math.abs(f[0]-x)+Math.abs(f[1]-y)===1)p.path.push([x,y]);else p.path=X.route(p.x,p.y,x,y);if(p.path.length>12)X.place(p,x,y);p.sp=(p.boat?6.5:p.bike?8.5:4.2)*(1+Math.max(0,p.path.length-2)*.35)}},
 cena(id,v){const p=gente.get(id);if(p)p.cena=!!v},eu(id,e){const p=gente.get(id);if(p&&conhece(e))veste(p,e)},
 frase(id,n){fala(id,PH[n],0)},texto(id,s,so){fala(id,String(s).slice(0,60),1,so)},cara(id,k){const p=quem(id);if(!p||!X.T8[k])return;if(p.out)p.p.joy=X.t+3;else emote(p.p,k,3)},
 calado(){calado=true;devolve();toast("Por um dia ele só pode passear, sem falar com os outros jogadores.",6000)},nao(m){if(env&&["longe","cartas","presente"].includes(m))devolve();if(NAO[m])toast(NAO[m],4500)},
 amigos(l){amigos=l.filter(a=>!a.eu||conhece(a.eu));const n=amigos.filter(a=>!a.ok&&!a.pedi).length;if(n>vistos)toast(`${nome(amigos.find(a=>!a.ok&&!a.pedi))} quer ser seu amigo. Veja em Menu, Online.`,6000);vistos=n},
 amigoOn(id,e,s){const a=am(id);if(!a)return;a.on=s;if(conhece(e))a.eu=e;toast(`${nome(a)} entrou no jogo.`)},amigoOff(id){const a=am(id);if(a)a.on=null},novoAmigo(id,e){if(conhece(e)){toast(`${e.n} agora é seu amigo!`);diary(`fez amizade com ${e.n}, de outra casa`);api.tune(api.SOM.good)}},
 correio(c,d){const n=c.length;const li=Z().cLi||[];c.forEach(k=>{if(li.includes(k[0]))manda("leu",k[0])});cartas=c.filter(k=>conhece(k[2])&&CARTA[k[3]]&&!li.includes(k[0]));doa=d.filter(k=>conhece(k.eu)||k.minha&&k.estado==="volta");if(cartas.length)toast(cartas.length===1?"Chegou uma carta! Veja em Menu, Online.":`Chegaram ${cartas.length} cartas! Veja em Menu, Online.`,5000);chaves()},
 foi(){env=null;toast("A carta já chegou lá!");api.tune(api.SOM.good)},
 campainha(id,e){if(conhece(e))ped.push({t:"visita",id,e,u:X.t+30})},pedido(id,e){if(conhece(e))ped.push({t:"casar",id,e,u:X.t+45})},
 casou(id,e){if(!conhece(e)||S().fam||!pronto())return;X.scene=null;V();if(sess)fimSess();X.VIDA.casar({f:e.f,n:e.n,luck:clamp(e.s|0||2,1,5),ad:X.C[e.f].grp||e.a||"normal",j:1})},
 entrou(id,e,c,l){const k=arruma(c);if(!k||!conhece(e))return manda("casaSai");X.scene=null;V();X.my.rest=null;X.CASA.room({id:"@"+id,n:e.n,f:e.f,j:1,casa:k,w:e.w,col:e.c},null);sess={scene:X.scene,dono:0};l.forEach(([i,q])=>poeG(i,q));toast(`Visita na casa de ${e.n}.`);diary(`visitou ${e.n}`);api.save()},
 chegou(id,e){if(sess&&conhece(e)){poeG(id,e);if(sess.dono){api.tune(api.SOM.good);diary(`recebeu ${e.n} em casa`)}}},
 casaFim(id){if(!sess)return;const h0=sess.scene.gs.find(p=>p.r.id==="@"+id);if(!sess.dono&&h0?.host){const s=sess.scene;sess=null;if(X.scene===s)X.scene=null;return toast("A visita acabou.")}tiraG(id);if(sess.dono&&!sess.scene.gs.some(p=>p.r.j))sess=null},
 casa(id,x,y,f){const p=sess?.scene.gs.find(p=>p.r.id==="@"+id);if(p){p.alvo=[x,y];p.f=f}},
 doou(id){saiuCasa(id);open("Casa doada!",["A chave está a caminho.","Se a pessoa não quiser, a casa volta em até 14 dias.","A Cora dá outra casa, de graça."],[["Certo",V]])},
 doacaoR(e,ok){if(conhece(e))toast(ok?`${e.n} adorou a casa nova!`:`${e.n} não pôde ficar com a casa.`,5000)},denunciou(){toast("Obrigado por avisar. Você não vai mais ver essa pessoa.",5000)}};
/* o presente sai da mochila ao mandar e volta se a carta não for: cair no meio não duplica */
let env=null;const devolve=()=>{if(env){C.add(env,1);env=null;api.save()}};
let vistos=0;const am=id=>amigos.find(a=>a.id===id),nome=a=>a?.eu?.n||"PALU",quem=id=>{const g=sess?.scene.gs.find(p=>p.r.id==="@"+id);if(g)return{p:g,out:1};const p=gente.get(id);return p&&!p.cena?{p}:null};
function fala(id,s,bruto,so){if(!s)return;const q=quem(id);if(so){const a=am(id);toast(`${nome(a)}: ${s}`,6000);if(!q)return}if(!q)return;q.p.sy=s;q.p.bruto=bruto;q.p.syU=X.t+4+s.length*.04}
/* ---------- as visitas ---------- */
const poeG=(id,e,host)=>{const gs=sess.scene.gs;if(gs.some(p=>p.r.id==="@"+id))return;const p=C.I.walkIn(e.f,e.c||colOf(e.f),e.w,{id:"@"+id,n:e.n,f:e.f,j:1},120);p.y=140;p.w=1;p.pl=0;p.host=host;p.alvo=null;gs.push(p)},tiraG=id=>{const g=sess?.scene.gs;const i=g?g.findIndex(p=>p.r.id==="@"+id):-1;if(i>=0)g.splice(i,1)};
function fimSess(){const s=sess;sess=null;manda("casaSai");s.scene.gs.splice(0,99,...s.scene.gs.filter(p=>!p.r.j))}
/* quem vem de outro aparelho anda até onde ele disse que está */
function anda(p,d){p.mvg=false;if(!p.alvo){p.w=1;return}const a=p.alvo[0]-p.x,b=p.alvo[1]-p.y,m=Math.hypot(a,b);p.w=1;if(m<1)return;const v=Math.min(m,(m>60?400:m>20?120:72)*d);p.x+=a/m*v;p.y+=b/m*v;p.mvg=true;if(Math.abs(a)>1)p.f=a>0?1:0}
const ORD=["quarto2","banho","quarto","estudio","sala","fora"],minhaCasa=()=>{const z=Z(),cs={};for(const k of X.CASA.planta())cs[k]={wall:z.cs[k].wall,floor:z.cs[k].floor,rm:z.cs[k].rm.map(m=>({i:m.i,x:m.x,y:m.y}))};return{ap:z.lar.t==="ap",n:z.lar.n||0,cs,fishN:z.fishN,bugN:z.bugN}};
/* a casa que veio de fora: só móvel conhecido, no lugar em que cabe */
const so=(o,f)=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>f(k)));
function arruma(c){const FU=C.FUI,I=C.I;if(!c?.cs?.sala||!c.cs.quarto||!c.cs.banho||!c.cs.fora)return null;const ks=ORD.filter(k=>c.cs[k]),cs={};ks.forEach((k,i)=>{const o=c.cs[k];cs[k]={wall:(o.wall|0)%I.WALL.length,floor:(o.floor|0)%I.FLO.length,rm:[]};for(const m of o.rm)if(Object.hasOwn(FU,m.i)&&X.CASA.cabe(k,cs[k].rm,m.i,m.x,m.y,[i,ks.length]))cs[k].rm.push({i:m.i,x:m.x,y:m.y})});return{ks,cs,mem:[],fishN:so(c.fishN,C.peixe),bugN:so(c.bugN,C.inseto),ap:!!c.ap,nv:c.n|0}}
function recebe(p){const s=X.scene,livre=!s||s.own;if(!Z().lar||!livre||K.sono?.()&&S().P.sleep||S().fam&&0)return manda("porta",p.id,0);api.tune([[1500,180],[0,40],[1200,300]]);open("Ding-dong!",[`${p.e.n} quer visitar a sua casa.`],[["Deixar entrar",()=>{V();if(!X.scene?.own)X.LAR.visit();if(!X.scene?.own)return manda("porta",p.id,0);if(!sess)sess={scene:X.scene,dono:1};manda("porta",p.id,1,minhaCasa())}],["Agora não",()=>{V();manda("porta",p.id,0)}]],{art:y=>rosto(p.e,y),ah:130})}
const rosto=(e,y,x=256)=>{h.imageSmoothingEnabled=false;h.drawImage(sprite(e.f,"joy",0,0,e.c||colOf(e.f)),x,y,126,126)};
/* ---------- casamento ---------- */
const pronto=()=>{const v=K.vis();return!!v.day&&!S().fam&&!S().P.sleep&&["adult","elder"].includes(K.fase())},combina=e=>pronto()&&e.d&&!e.b&&e.g!==S().P.g&&e.st===K.fase();
function noivado(p){if(!combina(p.e)||X.scene&&!X.scene.own&&!sess)return manda("casarR",p.id,0);api.tune(api.SOM.call);open("Um pedido!",[`${p.e.n} quer casar com ele.`,"Vem um bebê e uma nova geração, uma em cada casa."],[["Ainda não",()=>{V();manda("casarR",p.id,0)}],["Sim, casar",()=>{V();manda("casarR",p.id,1)}]],{art:y=>{rosto({f:X.my.f,c:X.my.col},y,190);rosto(p.e,y,324)},ah:130})}
/* ---------- a casa doada ---------- */
function tiraCasa(){const z=Z();for(const k in z.cs)for(const m of z.cs[k].rm)if((z.fur[m.i]=(z.fur[m.i]||0)-1)<=0)delete z.fur[m.i];delete z.cs;z.kit={};z.comodo=0;z.casa=0;z.lar=null;diary("doou a casa para um amigo")}
function poeCasa(c){const k=arruma(c),z=Z();if(!k)return false;z.kit=z.kit||{};z.cs={};for(const q of k.ks){z.cs[q]=k.cs[q];z.kit[q]=1;for(const m of k.cs[q].rm)z.fur[m.i]=(z.fur[m.i]||0)+1}if(k.cs.estudio)z.comodo=1;z.casa=1;z.lar={t:"casa"};X.CASA.meus();return true}
const LAR0=()=>X.LAR.casa();
/* chaves que chegaram: a casa aceita entra uma vez só, mesmo se a conexão cair no meio */
function saiuCasa(id){if(sess)fimSess();if(X.scene?.own)X.scene=null;if(Z().cs)tiraCasa();Z().doou=id;api.save();mandaJogo(true)}
function chaves(){const z=Z();for(const d of doa)if(d.minha&&d.estado==="espera"&&z.doou!==d.id&&LAR0())saiuCasa(d.id);
 for(const d of doa)if((d.estado==="aceita"&&!d.minha||d.estado==="volta"&&d.minha)&&d.casa){z.doaOk=z.doaOk||[];const nunca=d.minha&&z.doou!==d.id&&LAR0();if(!nunca&&!z.doaOk.includes(d.id)){if(X.scene?.own)X.scene=null;if(poeCasa(d.casa)){z.doaOk=[...z.doaOk,d.id].slice(-20);api.save();mandaJogo(true);api.tune(api.SOM.evo);diary(d.minha?"recebeu a casa de volta":`ganhou uma casa de ${d.eu.n}`);ped.push({t:"chave",d,u:1e9})}}manda("doacaoOk",d.id)}doa=doa.filter(d=>d.estado==="espera")}
const casaNova=d=>open(d.minha?"A casa voltou!":"Casa nova!",[d.minha?"A Casa da rua é sua de novo, com os móveis.":`${d.eu.n} deu a Casa da rua, já mobiliada.`,"Os móveis que ele já tinha ficaram guardados."],[["Ver a casa",()=>{V();X.LAR.visit()}],["Depois",V]]);
/* ---------- telas ---------- */
const VO=f=>["Voltar",f];
function perfil(id){const p=gente.get(id)||null,a=am(id),e=p?.eu||a?.eu||sess?.scene.gs.find(q=>q.r.id==="@"+id)?.r;if(!e)return toast(NAO.longe);const cs=!!sess?.scene.gs.some(q=>q.r.id==="@"+id);if(p&&!cs){X.my.flip=p.px>X.my.px?1:0}
 open(e.n,[...(e.j?[`De ${e.j}.`]:[]),a?.ok?"Amigo, de outra casa.":"Jogador de outra casa."],[
  ...(p||cs?[["Cumprimentar",()=>{V();emote(X.my,"heart");manda("cara","heart")}],["Frases",()=>X.phrases()]]:[]),
  ...(!a?[["Pedir amizade",()=>{V();manda("amigo","pedir",id);toast("Pedido enviado.")}]]:!a.ok?a.pedi?[]:[["Aceitar amizade",()=>{V();manda("amigo","aceita",id)}]]:[
   ...(chat&&a.on!=null?[["Falar só com ele",()=>{V();api.digita("Só ele vai ler",60,s=>{manda("texto",s,id)})}]]:[]),
   ...(a.on!=null&&a.on!==sala&&!cs?[["Ir até a praça dele",()=>{V();if(X.scene)X.scene=null;manda("ir",id)}]]:[]),
   ...(a.on!=null&&!cs?[["Tocar a campainha",()=>{V();if(X.my.boat)return toast("Primeiro desembarque.");manda("visita",id);toast("Ding-dong! Esperando abrirem a porta…",5000)}]]:[]),
   ["Mandar carta",()=>escreve(id)],...(a.on!=null&&a.eu&&combina(p?.eu||a.eu)?[["Pedir em casamento",()=>open(`Casar com ${e.n}?`,["Vem um bebê e uma nova geração, uma em cada casa."],[["Ainda não",V],["Fazer o pedido",()=>{V();manda("casar",id);toast("Pedido feito. Agora é esperar a resposta.",5000)}]])]]:[]),
   ...(X.LAR.casa()?[["Doar a minha casa",()=>doar(id,e.n)]]:[]),["Desfazer amizade",()=>open("Desfazer amizade?",[],[["Não",()=>perfil(id)],["Sim",()=>{V();manda("amigo","desfaz",id)}]])]]),
  ["Bloquear",()=>open(`Bloquear ${e.n}?`,["Um não vê mais o outro, e a amizade acaba."],[["Não",()=>perfil(id)],["Bloquear",()=>{V();manda("bloqueia",id);toast("Pronto. Você não vai mais ver essa pessoa.")}]])],
  ["Denunciar",()=>open("O que houve?",["Uma pessoa vai olhar. Ela também some da sua tela."],[...MOT.map(([k,n])=>[n,()=>{V();manda("denuncia",id,k)}]),VO(()=>perfil(id))])],["Fechar",V]],p||a?{art:y=>rosto(e,y),ah:130}:{})}
function escreve(id){open("Escolha a frase",[],[...CARTA.map((s,i)=>[s,()=>{const l=Object.keys(Z().pan),vai=g=>{V();if(!on())return toast(NAO.longe);if(g&&C.P(g)){C.add(g,-1);env=g;api.save()}manda("carta",id,i,g)};if(!l.length)return vai(null);open("Mandar um presente?",["Vai junto com a carta."],[["Só a carta",()=>vai(null)],...l.map(k=>[k,()=>vai(k),0,"x"+Z().pan[k]]),VO(()=>escreve(id))])}]),VO(()=>am(id)?perfil(id):V())])}
function doar(id,n){open("Doar a Casa da rua?",[`${n} ganha a casa com tudo o que está nela.`,"Ele fica sem casa. A Cora dá outra, de graça."],[["Não",()=>perfil(id)],["Doar de verdade",()=>{V();manda("doar",id,minhaCasa())}]])}
function carta(){const k=cartas[0];if(!k)return V();const[id,de,e,f,g]=k,pega=()=>{const z=Z();cartas=cartas.filter(c=>c!==k);if(!(z.cLi||[]).includes(id)){z.cLi=[...(z.cLi||[]),id].slice(-60);if(g&&PRES(g))C.add(g,1);api.save()}manda("leu",id);cartas.length?carta():V()};open(`Carta de ${e.n}`,[CARTA[f],...(g&&PRES(g)?[`Veio junto: ${tr(g)}.`]:[])],[["Guardar",pega],...(am(de)?.ok?[["Responder",()=>{pega();escreve(de)}]]:[])],{art:y=>rosto(e,y),ah:130})}
const PRES=g=>C.presentes.includes(g)||!!X.mine?.(g);
function lista(){const l=[...amigos].sort((a,b)=>(b.on!=null)-(a.on!=null)||(a.ok-b.ok));open("Amigos de outras casas",l.length?[]:["Ainda ninguém. Chegue perto de um jogador na praça e aperte A."],[...l.map(a=>[nome(a),()=>perfil(a.id),0,!a.ok?a.pedi?"pedido feito":"quer ser amigo":a.on==null?"fora":a.on===sala?"nesta praça":"em outra praça"]),VO(menu)])}
function menu(){const z=Z();if(ha===null){tem().then(()=>X.menu?.net&&menu());return open("Online",["Procurando o servidor…"],[["Voltar",()=>X.principal()]],{net:1})}if(!ha)return open("Online",["Agora não há conexão. O jogo segue normal."],[["Tentar de novo",()=>{perg=null;ha=null;menu()}],["Voltar",()=>X.principal()]]);
 const esp=doa.filter(d=>!d.minha);
 open("Online",[on()?gente.size===1?`Praça ${sala}, com mais 1 jogador.`:`Praça ${sala}, com mais ${gente.size} jogadores.`:st==="liga"?"Entrando…":z.net?"Tentando entrar…":"Veja outros jogadores passeando na praça."],[
  ...(cartas.length?[["Cartas",carta,0,String(cartas.length)]]:[]),...esp.map(d=>["Uma casa de presente!",()=>open("Uma casa de presente!",[`${d.eu.n} quer dar a Casa da rua, com os móveis.`,"Ele se muda para lá. Os móveis de hoje ficam guardados."],[["Aceitar",()=>{V();manda("doacao",d.id,1)}],["Não, obrigado",()=>{V();doa=doa.filter(q=>q!==d);manda("doacao",d.id,0)}],["Depois",V]])]),
  ...(on()?[["Amigos",lista,0,String(amigos.filter(a=>a.ok&&a.on!=null).length||"")]]:[]),[z.net?"Sair do online":"Entrar no online",()=>z.net?(z.net=0,api.save(),desliga(),menu()):entrar()],...(conta?[["Minha conta",minha]]:[]),...(on()?[]:[["Já tenho um código",usaCodigo]]),["Regras e privacidade",regras],["Voltar",()=>X.principal()]])}
function entrar(){open("Entrar no online",["Os outros veem só o nome, a roupa e a casa dele.",chat?"Seja gentil. Não conte onde mora nem quem você é.":"A conversa é só com frases prontas.","A partir dos 13 anos. Com menos de 18, peça antes a um responsável."],[["Tenho 13 anos ou mais",()=>{V();const z=Z();z.net=1;api.save();tenta=0;liga()}],["Regras e privacidade",regras],["Agora não",V]])}
const regras=()=>{const u=(BASE?BASE+"/":"")+"privacidade.html";try{if(window.MopaluAndroid||!window.open(u,"_blank"))location.href=u}catch{}};
function minha(){open("Minha conta",["Não tem e-mail nem senha: a chave fica neste aparelho.","Guarde o código para não perder o bichinho."],[["Ver o código",async()=>{open("Minha conta",["Só um instante…"],[VO(menu)]);let o={};try{o=await pede("POST","codigo",null,1);mandaJogo(true)}catch{}if(!o.codigo)return open("Minha conta",["Não deu agora. Tente mais tarde."],[VO(menu)]);open("Código de recuperação",["Anote e guarde. Quem tiver o código abre a sua conta. O anterior deixou de valer."],[["Copiar",()=>{navigator.clipboard?.writeText(o.codigo).then(()=>toast("Copiado!"),()=>{})}],["Já guardei",V]],{cod:o.codigo,ah:70,art:y=>{h.font=F(46,700);h.textAlign="center";h.textBaseline="middle";h.fillStyle="#23306b";h.fillText(o.codigo,320,y+34,540)}})}],["Já tenho um código",usaCodigo],["Apagar minha conta",()=>open("Apagar a conta?",["Some do servidor: a cópia do jogo, os amigos e as cartas.","O bichinho continua neste aparelho."],[["Não",minha],["Apagar",async()=>{let o={};try{o=await pede("DELETE","conta",null,1)}catch{}if(o.st===401)return open("Minha conta",["Esta conta está aberta em outro aparelho.","Apague por lá, ou com o código, na página Regras e privacidade."],[["Regras e privacidade",regras],VO(menu)]);if(o.st!==200)return open("Minha conta",["Não deu agora. Tente mais tarde."],[VO(menu)]);Z().net=0;desliga();guarda(null);amigos=[];cartas=[];doa=[];api.save();open("Minha conta",["Conta apagada."],[["Certo",V]])}]])],VO(menu)])}
function usaCodigo(){V();api.digita("Código de recuperação",24,async s=>{let o={};try{o=await pede("POST","recuperar",{codigo:s})}catch{}if(!o.id)return toast(o.st===404?"Esse código não existe. Confira as letras.":"Não deu agora. Tente mais tarde.",5000);const vai=()=>{desliga();guarda({id:o.id,chave:o.chave,dec:o.jogo?1:0})},fica=()=>guarda({id:o.id,chave:o.chave});if(!o.jogo)return vai(),Z().net=1,toast("Conta recuperada!");vai();Z().net=0;const qual=()=>open("Conta recuperada!",["Trazer o bichinho que estava guardado?","Ele entra no lugar do que está neste aparelho."],[["Trazer o guardado",()=>{V();api.home();if(K.troca(o.jogo)){fica();Z().net=1;api.save()}else toast("Não deu agora. Tente mais tarde.")}],["Ficar com o daqui",()=>open("Ficar com o daqui?",["O bichinho guardado será apagado e não volta."],[["Não",qual],["Apagar o guardado",()=>{V();fica();Z().net=1;api.save();liga()}]])],["Decidir depois",()=>{V();toast("Use o mesmo código quando quiser escolher.",5000)}]]);qual()})}
/* a cópia do jogo, para o código de recuperação trazer de volta */
/* enquanto a pessoa não escolheu entre os dois bichinhos (dec), a cópia guardada fica como está */
async function mandaJogo(ja){if(!conta||conta.dec||!Z().net&&!ja||!ja&&Date.now()-tJogo<3e5)return;tJogo=Date.now();try{await pede("PUT","jogo",{jogo:K.jogo()},1)}catch{}}
/* ---------- opinião, falhas e números do jogo: sem nada que diga quem é ---------- */
function opina(){V();api.digita("O que você achou? O que mudaria?",500,async s=>{let o={};try{o=await pede("POST","opiniao",{texto:s,versao:VER,idioma:window.MopaluLang?.get()})}catch{}toast(o.st===200?"Obrigado! A sua opinião chegou.":"Não deu agora. Tente mais tarde.",4500)})}
const ajuda=()=>S().ajuda!==0,conta1=e=>{uso[e]=(uso[e]||0)+1};let nF=0;
function falha(e){if(!ha||!ajuda()||nF++>3)return;pede("POST","falha",{texto:`${e?.message||e}\n${String(e?.stack||"").replace(/https?:\/\/[^/\s]+/g,"").slice(0,1500)}`,versao:VER}).catch(()=>{})}
function mandaUso(){const u=uso;if(!ha||!ajuda()||!Object.keys(u).length)return;uso={};pede("POST","uso",u).catch(()=>{})}
setInterval(mandaUso,3e5);
/* ---------- o dia a dia ---------- */
function tick(d){for(const p of gente.values())X.move(p,d);if(st==="off"){if(Z().net&&volta&&X.t>volta){volta=0;liga()}return}if(!on())return;
 const x=X.my.x,y=X.my.y,m=modo();if(x!==ult[0]||y!==ult[1]||m!==ult[2]){ult=[x,y,m];manda("anda",x,y,m)}const c=!!X.scene;if(c!==cena){cena=c;manda("cena",c?1:0)}
 if(X.t>tEu){tEu=X.t+2;const f=ficha(),s=JSON.stringify(f);if(s!==JSON.stringify(eu)){eu=f;manda("eu",f)}mandaJogo()}
 if(sess){if(X.scene!==sess.scene)fimSess();else if(X.t>tCasa){tCasa=X.t+.15;const q=sess.scene.me,s=[Math.round(q.x),Math.round(q.y),q.f?1:0];if(s.join()!==ultCasa){ultCasa=s.join();manda("casa",...s)}}}else ultCasa="";
 if(ped.length&&!X.menu){const p=ped.shift();if(p.u>X.t)p.t==="visita"?recebe(p):p.t==="casar"?noivado(p):casaNova(p.d)}}
const fora=()=>[...gente.values()].filter(p=>!p.cena&&!(sess&&sess.scene.gs.some(q=>q.r.id==="@"+p.id)));
const perto=()=>{const l=fora().filter(p=>X.near(p,X.my)<1.7).sort((a,b)=>X.near(a,X.my)-X.near(b,X.my))[0];return l?[l.eu.n,()=>perfil(l.id)]:null};
function rotulos(){for(const p of fora()){const x=(p.px*Q-X.cam.x+8)*4,y=(p.py*Q-X.cam.y)*4+70;if(x<-20||x>660||y<0||y>HP)continue;h.font=F(22,600);const w=h.measureText(p.eu.n).width+14;h.fillStyle=am(p.id)?.ok?"#d8344acc":"#1a1f3acc";h.fillRect(x-w/2,y,w,26);h.fillStyle="#fff";h.textAlign="center";h.textBaseline="middle";h.fillText(p.eu.n,x,y+14)}}
conta1("abriu");setTimeout(()=>tem().then(mandaUso),4000);
return{nomeLivre,PH,CARTA,menu,opina,tick,liga,fora,perto,rotulos,anda,perfil,falha,conta1,on,tem,get ha(){return ha},get novas(){return cartas.length+doa.filter(d=>!d.minha).length+amigos.filter(a=>!a.ok&&!a.pedi).length},
 livre:()=>!on()||chat,fala(i){if(!on())return;manda("frase",i)},cara(k){if(on())manda("cara",k)},escrita(s){if(on()&&chat)manda("texto",s)},enter(){tenta=0;veioDoBackup();conta1("cidade");tem().then(()=>{if(X.on()&&Z().net)liga()})},leave(){mandaJogo();desliga();mandaUso()},get _(){return{gente,amigos,cartas,doa,st,sala,sess,conta,manda,R}}}};
