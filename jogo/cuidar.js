/* Cuidar dele na cidade: as mesmas regras do aparelho, com outros jeitos de brincar. */
window.CuidarMod=function(X,C){
"use strict";
const{api,S,Z,R,h,F,clamp,open,shut,toast,emote,icon,iconC,Q,O,D,at,near}=X,g=X.g,tr=s=>X.tr(s),K=api.cuida,V=()=>X.menuOff(),P=()=>S().P,AG="agora!";
let vem=0,pu=0,sl=null,po=0,pl=[],ac=0,lx=null,ly=0;
const mostra=(s=3.4)=>{pu=X.t+s};
/* brincadeira de verdade: alegria sobe e o peso desce, como nos jogos do aparelho */
function jogo(w=1){if(!P()||P().sleep)return false;if(!K.jogou(w)){if(P().sick||P().tooth)setTimeout(()=>toast("Doente, ele não se diverte. Dê remédio."),1500);return false}mostra();return true}
/* ---------- avisos ---------- */
function alerta(){if(S().fam)return S().fam.sick?"O bebê adoeceu. Aperte Select.":null;const p=P(),c=p.call||{},k=Object.keys(c).filter(q=>q!=="light").sort((a,b)=>c[a]-c[b])[0];if(p.sick)return"Ficou doente. Aperte Select e dê o remédio.";if(p.tooth)return"Está com cárie. Aperte Select e dê o remédio.";return{hu:"Está com fome. Aperte Select e dê comida.",ha:"Está triste. Que tal brincar?",scold:"Chamou sem motivo. Cabe uma bronca.",praise:"Quer um elogio! Aperte Select."}[k]||null}
function sinal(n){const p=P();if(!p)return false;if(p.sleep&&!Z().lar&&!K.bebe())return false;if(n==="yawn")toast("Está com sono. Já já ele dorme.",5000);else if(n==="rest")toast(X.scene?.own||X.scene?.alu?"Quer ir ao banheiro!":"Banheiro, rápido! Há um na praça e em casa.",6000);else if(n==="call"&&!p.sleep){const a=X.scene&&!X.scene.room&&!X.scene.inn?"Ele precisa de cuidado. Termine logo aqui!":alerta();if(a)toast(a,6000);mostra(6)}return true}
/* ---------- sono ---------- */
function luz(){const p=P(),e=K.luz();api.tune(api.SOM.key);toast(p.light?"Luz acesa.":e?"Luz apagada. Boa noite!":"Luz apagada.",2600)}
function sono(){const p=P();if(!p)return;if(p.sleep&&sl!==1){sl=1;if(!Z().lar||K.bebe()&&!X.scene?.own)return;V();if(!X.scene?.own&&!X.scene?.alu)X.LAR.quantico(0,()=>toast("Hora de dormir. Ele foi para a cama.",5000));else toast("Ele foi dormir.",3500)}else if(!p.sleep&&sl===1){sl=0;if(!K.bebe())toast("Bom dia! Dormiu bem.",4500);api.tune(api.SOM.good);mostra()}else if(sl==null)sl=p.sleep?1:0}
/* ---------- sujeira ---------- */
function limpa(){const n=K.limpa();pl=[];po=0;if(n){api.tune(api.SOM.good);emote(X.my,"sun",3);toast("Tudo limpo!");mostra()}}
const emCasa=()=>Math.max(0,(P()?.poop||0)-pl.length);
/* ---------- remédio, elogio e bronca ---------- */
function remedio(){const r=K.remedio();V();if(!r)return toast("Ele está bem, não precisa de remédio.");api.tune(r>1?api.SOM.good:api.SOM.bad);toast(r>1?"Curado! Que alívio.":"Tomou. Falta mais uma dose.",3500);if(r>1)emote(X.my,"heart",4);mostra()}
function fala(k){const ok=K.disciplina(k);V();api.tune(ok&&k?api.SOM.good:k?api.SOM.key:api.SOM.bad);toast(k?ok?"Ele adorou o elogio!":"Ele gostou de ouvir.":ok?"Entendeu a bronca. Mais educado!":"Bronca sem motivo. Ele ficou triste.",3500);emote(X.my,k?"heart":"cloud",3);mostra()}
function banheiro(){const p=P();if(p.pre<=0)return toast("Agora ele não precisa.");V();if(X.scene?.own||X.scene?.inn||X.scene?.room||K.bebe()){if(api.wc()){toast("Que alívio!");emote(X.my,"sun",3);mostra()}return}X.LAR.guia(X.reg()?[25,X.MT+49]:[11,31])}
/* ---------- brincar ---------- */
const IR=[["Pescar",[14,9],1],["Volta de bicicleta",[36,27],3],["Corrida dos quatro",[36,27],2],["Conversar com alguém",[22,24],0],["Vôlei",[15,56],2],["Surfe",[25,60],3],["Mergulho",[31,74],2],["Karaokê",[32,20],1],["Dançar no terraço",[32,20],1],["Jogos clássicos",[36,27],1],["Esquiar",[7,X.MT+17],3],["Escalar",[34,X.MT+13],2],["Pescar no gelo",[13,X.MT+31],1]],BB=new Set(["Conversar com alguém","Dançar no terraço"]);
function brincar(){open("Brincar",["Toda brincadeira alegra e gasta peso."],[...(Object.keys(S().items).some(K.serve)?[["Brinquedos",brinquedos]]:[]),...IR.filter(q=>!K.bebe()||BB.has(q[0])).map(([n,p,w])=>[n,()=>X.LAR.guia(p),0,w?`-${w} lb`:"alegria"]),["Voltar",menu]])}
function brinquedos(){const l=Object.keys(S().items).filter(K.serve);open("Brinquedos",[],[...l.map(i=>[api.PT[i]||i,()=>{const r=K.brinca(i);V();if(!r)return toast("Agora ele não quer.");X.my.dance=X.t+4;if(X.scene?.me)X.scene.me.dn=X.t+4;api.tune(["radio","gramo","music","trumpet","drum","record"].includes(i)?api.SOM.song:api.SOM.good);toast("Que divertido!");mostra()}]),["Voltar",brincar]])}
/* ---------- painel ---------- */
const cor=(n,x,y,s)=>{for(let i=0;i<4;i++)h.drawImage(icon(i<n?"heart":"hollow",i<n?"#d8344a":"#a08c6c"),x+i*(s+4),y,s,s)};
function menu(){if(!X.menu)vem=0;else if(X.menu.title==="Menu")vem=1;if(S().fam)return X.VIDA.menuBebe();const p=P(),c=p.call||{},l=[["Comer",()=>C.eat(menu),0,c.hu!=null?AG:"","bread"],["Banheiro",banheiro,0,p.pre>0?AG:"","soap"],["Brincar",brincar,0,c.ha!=null?AG:"","ball"]];if(p.sick||p.tooth)l.unshift(["Dar remédio",remedio,0,AG,"potion"]);if(p.poop)l.unshift(["Limpar a sujeira",()=>{V();limpa()},0,"x"+p.poop,"brush"]);if(p.sleep)l.splice(0,l.length,[p.light?"Apagar a luz":"Acender a luz",()=>{V();luz()},0,p.light?AG:"","lamp"]);else{l.push(["Elogiar",()=>fala(1),0,c.praise!=null?AG:"","star"],["Dar bronca",()=>fala(0),0,c.scold!=null?AG:"","anger"]);if(K.sono())l.push(["Dormir mais cedo",()=>{V();if(!Z().lar)return toast("Primeiro arranje uma casa.");if(!X.scene?.own)X.LAR.visit();luz()},0,"","zed"])}
 open("Cuidar dele",[],[...l,["Ficha dele",()=>X.PAINEL.ficha(),0,"","book"],["Voltar",()=>vem&&!X.scene?X.principal():V(),0,"","shell"]],{grade:1,cuida:1,art:X.PAINEL.resumo,ah:130});const i=l.findIndex(q=>q[3]);if(i>0)X.menu.cur=i}
/* ---------- laço ---------- */
function tick(d){const p=P();if(!p)return;sono();if(p.poop>po){if(po!=null&&!X.scene&&pl.length<8)pl.push([X.my.x,X.my.y]);toast("Fez sujeira! Chegue perto e aperte A.",5000)}else if(p.poop<po&&!p.poop)pl=[];po=p.poop;
 const m=X.my;if(!X.scene&&!X.auto&&lx!=null){const v=Math.hypot(m.px-lx,m.py-ly);if(v>0&&v<2){ac+=v*(m.bike?1:at(m.x,m.y)===10?1.6:X.running?.8:0);if(ac>=90){ac=0;if(jogo(1))toast(m.bike?"Pedalou bastante! Isso conta como jogo.":"Que exercício! Isso conta como jogo.",4000)}}}lx=m.px;ly=m.py}
/* o coração fixo no canto: quanto está cheio, como ele está; amarelo e piscando, ele precisa de algo */
const CO=["0110110","1111111","1111111","0111110","0011100","0001000"];
function coracao(){const s=X.scene,p=P();if(X.menu||!p||S().fam||s&&(!s.walking||s.trava)||X.TEMPO.st&&!s||!s&&X.LAR.indo())return;const a=!p.sleep&&(p.sick||p.tooth||p.pre>0||alerta()),x=566,y=52,pi=a&&Math.floor(X.t*2)%2,n=Math.min(4,p.hu)+Math.min(4,p.ha);h.fillStyle=D;h.fillRect(x-4,y-4,74,62);h.fillStyle=a?pi?"#ffd45c":"#ffb23c":"#1a1f3a";h.fillRect(x,y,66,54);const b=a&&pi?4:0;CO.forEach((l,j)=>[...l].forEach((v,i)=>{if(v==="1"){h.fillStyle=j<6-n*.75?a?"#fff3cf":"#4a5078":a?"#d8344a":n>5?"#ff6b81":"#f0962e";h.fillRect(x+8+i*7,y+7+j*7-b,7,7)}}))}
const precisa=()=>{const p=P();if(!p||p.sleep||S().fam)return null;const c=p.call||{};return p.sick||p.tooth?"Dar remédio":c.hu!=null?"Dar comida":p.pre>0?"Banheiro":c.ha!=null||c.scold!=null||c.praise!=null?"Cuidar dele":null};
function painel(){coracao();if(pu<X.t||X.menu||!P()||X.scene&&(!X.scene.walking||X.scene.trava))return;const p=P();h.imageSmoothingEnabled=false;h.fillStyle="#1a1f3ae6";h.fillRect(130,560,380,44);cor(Math.min(4,p.ha),144,567,30);h.font=F(26);h.textAlign="right";h.textBaseline="middle";h.fillStyle="#fff";h.fillText(`${p.wt} lb`,500,583);h.drawImage(iconC("bread"),290,567,30,30);h.textAlign="left";h.fillText(`${Math.min(4,p.hu)}/4`,326,583)}
const alvo=()=>pl.find(([x,y])=>Math.abs(x-X.my.x)+Math.abs(y-X.my.y)<=1);
return{menu,get vem(){return vem},precisa,jogo,luz,limpa,remedio,sinal,mostra,painel,tick,emCasa,brincar,alerta,
 enter(){sl=null;po=P()?.poop||0;pl=[];lx=null;ac=0},reach:()=>alvo()?["Limpar",limpa]:null,
 things(c,L){for(const[x,y]of pl)L.push([(y+1)*Q-2,()=>g.drawImage(iconC("poop"),x*Q-c.x+1,y*Q-c.y+1,14,14)])}}};
