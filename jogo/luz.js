/* Luz do jogo: cada hora tem uma cor, e abajures, postes e fogueiras abrem poças de luz quente. */
window.LuzMod=function(X){
"use strict";
const{g,VW,VH,mk,clamp,hour,rain,moon,R}=X;
const px=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),mix=(a,b,k)=>{const x=px(a),y=px(b);return"#"+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,"0")).join("")};
const RUA=[[0,"#6970ae"],[4.8,"#6970ae"],[5.8,"#a68fb6"],[6.6,"#f6c6a2"],[8,"#fff0d6"],[11,"#fffaf0"],[15,"#fff1d6"],[16.4,"#ffdca6"],[17.4,"#ffc18e"],[18.2,"#f7ac8c"],[18.9,"#c792a8"],[19.8,"#7a76b0"],[20.8,"#6970ae"],[24,"#6970ae"]],
DENTRO=[[0,"#bd8a6a"],[5.5,"#bd8a6a"],[7.5,"#fff0d8"],[15,"#fff2da"],[17,"#ffdcae"],[18.6,"#dba57e"],[20.5,"#bd8a6a"],[24,"#bd8a6a"]];
const em=(T,q)=>{q=((q%24)+24)%24;let i=1;while(i<T.length-1&&T[i][0]<q)i++;const a=T[i-1],b=T[i],k=clamp((q-a[0])/(b[0]-a[0]||1),0,1);return mix(a[1],b[1],k*k*(3-2*k))};
const fora=()=>{const q=hour();let c=em(RUA,q);if(rain())c=mix(c,q>6.5&&q<18.5?"#b4c1d2":"#4f598f",.5);else if(moon()&&(q>19.5||q<5))c=mix(c,"#8590cc",.4);return c},dentro=()=>{let c=em(DENTRO,hour());return rain()?mix(c,"#cf9d78",.55):c};
const lum=c=>{const[a,b,d]=px(c);return(a*.3+b*.59+d*.11)/255};
const C=mk(VW,VH),d=C.getContext("2d");d.imageSmoothingEnabled=true;let L=[],esc=0;
/* bola de luz macia, guardada por cor */
const bo={};function bola(cor){if(bo[cor])return bo[cor];const c=mk(64,64),x=c.getContext("2d"),q=px(cor).join(),r=x.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,`rgba(${q},1)`);r.addColorStop(.3,`rgba(${q},.82)`);r.addColorStop(.62,`rgba(${q},.34)`);r.addColorStop(1,`rgba(${q},0)`);x.fillStyle=r;x.fillRect(0,0,64,64);return bo[cor]=c}
const ini=(cor=fora())=>{d.globalAlpha=1;d.globalCompositeOperation="source-over";d.fillStyle=cor;d.fillRect(0,0,VW,VH);L=[];esc=clamp((.93-lum(cor))*2.2,0,1);return esc},area=(x,y,w,H,cor)=>{d.globalAlpha=1;d.globalCompositeOperation="source-over";d.fillStyle=cor;d.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(H))};
const pon=(x,y,r,cor="#ffd79a",f=1)=>{if(x<-r||y<-r||x>VW+r||y>VH+r)return;d.globalCompositeOperation="lighten";d.globalAlpha=clamp(f,0,1);d.drawImage(bola(cor),x-r,y-r*.86,r*2,r*1.72);L.push([x,y,r,cor,f])};
const fim=(br=1)=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation="multiply";g.drawImage(C,0,0);g.globalCompositeOperation="screen";g.imageSmoothingEnabled=true;for(const[x,y,r,cor,f]of L){const a=.3*f*br*Math.max(.25,esc);if(a<.03)continue;g.globalAlpha=Math.min(.42,a);g.drawImage(bola(cor),x-r*.62,y-r*.55,r*1.24,r*1.1)}g.imageSmoothingEnabled=false;g.restore()};
/* cantos mais escuros e quentes */
const V=mk(VW,VH);{const x=V.getContext("2d"),r=x.createRadialGradient(VW/2,VH/2,58,VW/2,VH/2,122);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(1,"rgba(196,160,140,1)");x.fillStyle=r;x.fillRect(0,0,VW,VH)}
const vinheta=()=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation="multiply";g.drawImage(V,0,0);g.restore()};
const ouro=()=>{const q=hour();return rain()?0:q>15.8&&q<19?Math.sin(clamp((q-15.8)/3.2,0,1)*Math.PI):q>5.6&&q<8?Math.sin(clamp((q-5.6)/2.4,0,1)*Math.PI)*.6:0};
/* raios e poeirinha dourada no fim da tarde */
function dourado(){const k=ouro();if(k<.05)return;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation="screen";for(let i=0;i<3;i++){const x=20+i*62+Math.sin(X.t*.12+i)*10,r=g.createLinearGradient(x+50,0,x-40,VH);r.addColorStop(0,`rgba(255,190,110,${(.26*k).toFixed(3)})`);r.addColorStop(1,"rgba(255,190,110,0)");g.fillStyle=r;g.beginPath();g.moveTo(x+44,0);g.lineTo(x+72,0);g.lineTo(x-14,VH);g.lineTo(x-62,VH);g.fill()}g.globalCompositeOperation="source-over";for(let i=0;i<16;i++){const a=.35+.5*Math.sin(X.t*1.3+i*2);if(a>0)R((i*47+X.t*4+Math.sin(X.t*.6+i)*8)%VW,(i*31+Math.cos(X.t*.5+i)*9+VH-X.t*2%VH)%VH,1,1,`rgba(255,232,170,${(a*k).toFixed(2)})`)}g.restore()}
/* névoa fina de dia de chuva */
function nevoa(){g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=true;for(let i=0;i<4;i++){g.globalAlpha=.13;const x=((i*70+X.t*5)%(VW+120))-60;g.drawImage(bola("#e6edf4"),x-60,30+i*38,120,44)}g.restore()}
/* sol que entra pela janela e desce no chão */
function feixe(x,w,y0,y1){const q=hour();if(rain()||q<7||q>18.8)return;const k=ouro(),s=clamp((13-q)*9,-46,46),cor=k>.2?"255,176,96":"255,232,180",a=k>.2?.2+.2*k:.17;g.save();g.globalCompositeOperation="screen";const r=g.createLinearGradient(0,y0,0,y1);r.addColorStop(0,`rgba(${cor},${a.toFixed(3)})`);r.addColorStop(.75,`rgba(${cor},${(a*.7).toFixed(3)})`);r.addColorStop(1,`rgba(${cor},0)`);g.fillStyle=r;for(const[a0,a1]of[[0,.46],[.54,1]]){g.beginPath();g.moveTo(x+w*a0,y0);g.lineTo(x+w*a1,y0);g.lineTo(x+w*a1-s+10,y1);g.lineTo(x+w*a0-s-6,y1);g.fill()}g.globalCompositeOperation="source-over";for(let i=0;i<7;i++){const u=(X.t*.05+i/7)%1;R(x+w/2-s*u+Math.sin(X.t*.7+i*2)*w*.35,y0+(y1-y0)*u,1,1,`rgba(255,240,200,${(.6*Math.sin(u*Math.PI)).toFixed(2)})`)}g.restore()}
const trem=(i=0)=>1+Math.sin(X.t*9+i*3)*.035+Math.sin(X.t*5.3+i)*.03;
return{mix,fora,dentro,ini,area,pon,fim,vinheta,ouro,dourado,nevoa,feixe,trem,get esc(){return esc}}};
