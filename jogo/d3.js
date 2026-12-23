/* Aparelho em 3D: corpo, tela viva, botões, verso e corrente. Se o WebGL faltar, a página usa o desenho 2D. */
window.makeDuo3D=function(host,icons,on){
"use strict";
if(!window.THREE)return null;
const N=THREE;let R;
try{R=new N.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"})}catch{return null}
R.outputColorSpace=N.SRGBColorSpace;R.setClearColor(0,0);host.append(R.domElement);
const cv=R.domElement;cv.setAttribute("aria-hidden","true");
const scene=new N.Scene(),cam=new N.PerspectiveCamera(26,1,.1,60),dev=new N.Group();scene.add(dev);
/* estúdio de luz: painéis macios que aparecem refletidos no plástico */
{const e=new N.Scene();e.background=new N.Color(0x8fa6a8);
 const pn=(c,i,x,y,z,w,h)=>{const m=new N.Mesh(new N.PlaneGeometry(w,h),new N.MeshBasicMaterial({color:new N.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 pn(0xffffff,7,-5,6,5,5,3);pn(0xfff0d0,3,6,3,4,2,6);pn(0xffd9a0,1.6,0,-6,2,10,5);pn(0xffffff,3.5,3,5,-6,5,3);pn(0xbfe8ff,2,-6,0,-5,3,6);
 const p=new N.PMREMGenerator(R);scene.environment=p.fromScene(e,.03).texture;p.dispose()}
const key=new N.DirectionalLight(0xffffff,1.5);key.position.set(-3,5,6);scene.add(key);
const bk=new N.DirectionalLight(0xffffff,.8);bk.position.set(3,3,-6);scene.add(bk);scene.add(new N.HemisphereLight(0xffffff,0xffe2b0,1.15));
const plastic=(color,o={})=>new N.MeshPhysicalMaterial(Object.assign({color,roughness:.34,clearcoat:.9,clearcoatRoughness:.12,envMapIntensity:.75},o));
/* corpo: seixo arredondado, definido por fórmula, com normal exata */
const A=1.5,B=1.98,C=.7,fn=(x,y,z)=>{const w=A*(1-.03*y/B);return Math.pow(Math.pow(Math.pow(Math.abs(x/w),2.9)+Math.pow(Math.abs(y/B),2.7),3.2/2.8)+Math.pow(Math.abs(z/C),3.2),1/3.2)};
const surf=(x,y)=>{let a=0,b=C;for(let i=0;i<24;i++){const m=(a+b)/2;fn(x,y,m)<1?a=m:b=m}return a};
const body=new N.SphereGeometry(1,128,80);body.rotateX(Math.PI/2);
{const P=body.attributes.position,Q=body.attributes.normal,v=new N.Vector3(),col=[],c1=new N.Color(0xff7a35),c2=new N.Color(0xe85a1c);
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();let a=0,b=4;for(let k=0;k<30;k++){const m=(a+b)/2;fn(v.x*m,v.y*m,v.z*m)<1?a=m:b=m}v.multiplyScalar(a);P.setXYZ(i,v.x,v.y,v.z>.5&&Math.abs(v.x)<1.02&&Math.abs(v.y-.42)<1.05?.45:v.z);
  const h=.004,g=new N.Vector3(fn(v.x+h,v.y,v.z)-fn(v.x-h,v.y,v.z),fn(v.x,v.y+h,v.z)-fn(v.x,v.y-h,v.z),fn(v.x,v.y,v.z+h)-fn(v.x,v.y,v.z-h)).normalize();Q.setXYZ(i,g.x,g.y,g.z);const c=v.z>0?c1:c2;col.push(c.r,c.g,c.b)}
 body.setAttribute("color",new N.Float32BufferAttribute(col,3))}
const shell=new N.Mesh(body,plastic(0xffffff,{vertexColors:true}));dev.add(shell);
/* emenda entre as duas metades */
{const pts=[];for(let i=0;i<120;i++){const t=i/120*Math.PI*2,x=Math.cos(t),y=Math.sin(t);let a=0,b=4;for(let k=0;k<24;k++){const m=(a+b)/2;fn(x*m,y*m,0)<1?a=m:b=m}pts.push(new N.Vector3(x*a,y*a,0))}
 dev.add(new N.Mesh(new N.TubeGeometry(new N.CatmullRomCurve3(pts,true),240,.017,8,true),new N.MeshStandardMaterial({color:0x8f2f0a,roughness:.6})))}
const rr=(w,h,r,bow=0)=>{const s=new N.Shape(),x=w/2,y=h/2,to=(cx,cy,a,b)=>bow?s.quadraticCurveTo(cx,cy,a,b):s.lineTo(a,b);s.moveTo(-x+r,-y);to(0,-y-bow,x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);to(x+bow,0,x,y-r);s.quadraticCurveTo(x,y,x-r,y);to(0,y+bow,-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);to(-x-bow,0,-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s};
const ext=(s,d,b)=>new N.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!b,bevelSize:b,bevelThickness:b,bevelSegments:6,curveSegments:24});
/* moldura amarela com a janela */
const LW=1.78,LH=LW*42/38,CY=.42,WY=-.045,FZ=.79;
{const s=rr(2.24,2.4,.3,.05),h=rr(LW+.06,LH+.06,.09);h.curves.forEach(c=>["v0","v1","v2"].forEach(k=>c[k]&&(c[k].y+=WY)));s.holes.push(h);
 const g=ext(s,.36,.05);g.translate(0,CY,FZ-.05-.36);dev.add(new N.Mesh(g,plastic(0xfff3dc,{envMapIntensity:.6})));
 const fm=new N.MeshStandardMaterial({color:0x23306b,roughness:.7});for(const[x,y,w,h]of[[0,LH/2+.008,LW+.05,.034],[0,-LH/2-.008,LW+.05,.034],[LW/2+.008,0,.034,LH],[-LW/2-.008,0,.034,LH]]){const q=new N.Mesh(new N.BoxGeometry(w,h,.2),fm);q.position.set(x,CY+WY+y,FZ-.14);dev.add(q)}}
/* tela: cartão impresso no fundo e os pontos flutuando na frente, como num visor de verdade */
const TW=760,TH=840,CELL=20,BAND=120,MX=60;
const mk=()=>{const c=document.createElement("canvas");c.width=TW;c.height=TH;return c};
const tex=c=>{const t=new N.CanvasTexture(c);t.colorSpace=N.SRGBColorSpace;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t};
const card=mk(),kx=card.getContext("2d");
kx.fillStyle="#e4ecd6";kx.fillRect(0,0,TW,TH);kx.strokeStyle="#cfe0ea";kx.lineWidth=26;for(let r=70;r<700;r+=84){kx.beginPath();kx.arc(TW/2,TH/2+300,r,0,7);kx.stroke()}
kx.fillStyle="#f8d3c4";kx.fillRect(0,0,TW,BAND-8);kx.fillRect(0,TH-BAND+8,TW,BAND);kx.fillStyle="#fbe3d8";for(let i=0;i<5;i++)for(const y of[56,TH-56]){kx.beginPath();kx.arc(76+i*152,y,46,0,7);kx.fill()}
const dots=mk(),dx=dots.getContext("2d"),dt=tex(dots);
const plane=(m,z)=>{const p=new N.Mesh(new N.PlaneGeometry(LW,LH),m);p.position.set(0,CY+WY,z);dev.add(p);return p};
plane(new N.MeshBasicMaterial({map:tex(card)}),FZ-.2);
const sh=plane(new N.MeshBasicMaterial({map:dt,transparent:true,opacity:.17,depthWrite:false}),FZ-.195);sh.position.x+=.012;sh.position.y-=.016;
plane(new N.MeshBasicMaterial({map:dt,transparent:true,depthWrite:false}),FZ-.15);
/* praça: mesma janela, pontos menores e coloridos */
let pzT=null;const pzM=new N.MeshBasicMaterial({visible:false}),pzP=new N.Mesh(new N.PlaneGeometry(LW,LH),pzM);pzP.position.set(0,CY+WY,FZ-.14);pzP.visible=false;dev.add(pzP);
function photo(c){if(!pzT){pzT=new N.CanvasTexture(c);pzT.colorSpace=N.SRGBColorSpace;pzT.generateMipmaps=false;pzT.minFilter=N.LinearFilter;pzT.magFilter=N.LinearFilter;pzM.map=pzT;pzM.visible=true;pzM.needsUpdate=true}pzT.needsUpdate=true;dirty=2}
/* vidro: só soma o reflexo */
const glass=plane(new N.MeshPhysicalMaterial({color:0,roughness:.06,metalness:0,transparent:true,blending:N.AdditiveBlending,depthWrite:false,envMapIntensity:.7,specularIntensity:.55}),FZ-.045);glass.renderOrder=5;
const paths=icons.map(s=>[...s.matchAll(/<path([^>]*)>|<circle([^>]*)>/g)].map(m=>{const a=m[1]||m[2],g=k=>(a.match(new RegExp('(?:^|\\s)'+k+'="([^"]*)"'))||[])[1];let p;if(m[1])p=new Path2D(g("d"));else{p=new Path2D();p.arc(+g("cx"),+g("cy"),+g("r"),0,7)}return{p,even:g("fill-rule")==="evenodd",line:+g("stroke-width")||0,only:g("fill")==="none"}}));
let sig="";
function screen(buf,ic,bell){
 let s=ic+(bell?"b":"")+"|";for(let i=0;i<960;i+=16){let n=0;for(let j=0;j<16;j++)n=n*2+buf[i+j];s+=n.toString(36)+","}
 if(s===sig)return;sig=s;dx.clearRect(0,0,TW,TH);
 for(let y=0;y<30;y++)for(let x=0;x<32;x++){dx.fillStyle=buf[y*32+x]?"#16232cf2":"#1c2a3308";dx.fillRect(MX+x*CELL+1,BAND+y*CELL+1,CELL-2,CELL-2)}
 paths.forEach((ps,i)=>{const lit=i<9?ic===i+1:bell;dx.save();dx.translate(76+(i%5)*152-39,(i<5?56:TH-56)-39);dx.scale(3.25,3.25);dx.globalAlpha=lit?.93:.09;dx.fillStyle=dx.strokeStyle="#16232c";dx.lineCap="round";for(const q of ps){if(!q.only)dx.fill(q.p,q.even?"evenodd":"nonzero");if(q.line){dx.lineWidth=q.line;dx.stroke(q.p)}}dx.restore()});
 dt.needsUpdate=true;dirty=2}
/* letras impressas */
const decal=(t,h,color,font="800 92px Grandstander, sans-serif")=>{const c=document.createElement("canvas"),x=c.getContext("2d");x.font=font;c.width=Math.ceil(x.measureText(t).width)+24;c.height=128;x.font=font;x.fillStyle=color;x.textAlign="center";x.textBaseline="middle";x.fillText(t,c.width/2,68);
 return new N.Mesh(new N.PlaneGeometry(h*c.width/128,h),new N.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))};
/* botões */
const K={},hits=[];
for(const[k,x,y]of[["A",-.62,-1.24],["B",0,-1.37],["C",.62,-1.24]]){
 const z=surf(x,y),g=new N.Group(),n=new N.Vector3(fn(x+.01,y,z)-fn(x-.01,y,z),fn(x,y+.01,z)-fn(x,y-.01,z),fn(x,y,z+.01)-fn(x,y,z-.01)).normalize().add(new N.Vector3(0,0,1.6)).normalize();
 g.position.set(x,y,z);g.quaternion.setFromUnitVectors(new N.Vector3(0,0,1),n);
 g.add(new N.Mesh(new N.TorusGeometry(.248,.034,16,48),plastic(0xb8430f)));
 const cap=new N.Mesh(new N.SphereGeometry(.225,40,24,0,Math.PI*2,0,Math.PI/2).rotateX(Math.PI/2),plastic(0x2c5be8,{roughness:.42,clearcoat:.55}));cap.scale.z=.62;
 const b=new N.Group();b.add(cap);const side=new N.Mesh(new N.CylinderGeometry(.225,.225,.14,40).rotateX(Math.PI/2),cap.material);side.position.z=-.07;b.add(side);b.position.z=.035;g.add(b);
 const hit=new N.Mesh(new N.SphereGeometry(.34,16,12),new N.MeshBasicMaterial({visible:false}));hit.userData.k=k;g.add(hit);hits.push(hit);dev.add(g);K[k]={b,t:0,v:0,g}}
/* verso: tampa das pilhas, parafusos e reset */
const back=new N.Group();back.rotation.y=Math.PI;dev.add(back);
{const g=ext(rr(1.7,1.25,.16),.1,.03);g.translate(0,-.12,.62);back.add(new N.Mesh(g,plastic(0xf06a28,{roughness:.5,clearcoat:.3})));
 const steel=new N.MeshStandardMaterial({color:0xd5dbe0,metalness:1,roughness:.28}),dark=new N.MeshStandardMaterial({color:0x5a1c04,roughness:.9});
 for(const x of[-.68,.68]){const s=new N.Mesh(new N.CylinderGeometry(.085,.085,.05,32).rotateX(Math.PI/2),steel);s.position.set(x,-.12,.75);back.add(s);for(const r of[.5,2.07]){const c=new N.Mesh(new N.BoxGeometry(.11,.022,.012),dark);c.position.set(x,-.12,.7725);c.rotation.z=r;back.add(c)}}
 for(let i=0;i<4;i++){const c=new N.Mesh(new N.BoxGeometry(.36-.05*i,.022,.012),dark);c.position.set(0,-.46-.055*i,.751);back.add(c)}}
const rh=new N.Group();{const z=surf(.62,1.05);rh.position.set(-.62,1.05,z);const q=new N.Mesh(new N.TorusGeometry(.062,.018,12,32),plastic(0xb8430f));const h=new N.Mesh(new N.CircleGeometry(.058,32),new N.MeshBasicMaterial({color:0x2b0d02}));h.position.z=.012;rh.add(q,h);back.add(rh);
 const hit=new N.Mesh(new N.SphereGeometry(.2,12,8),new N.MeshBasicMaterial({visible:false}));hit.userData.k="R";rh.add(hit);hits.push(hit)}
/* duas orelhas de sinal: acendem ao procurar outro aparelho */
const ear=new N.MeshPhysicalMaterial({color:0x2c5be8,roughness:.25,clearcoat:1,emissive:0x5ad0ff,emissiveIntensity:0,envMapIntensity:.9});
for(const x of[-.82,.82]){const e=new N.Mesh(new N.SphereGeometry(.34,40,28),ear);e.scale.set(1,.95,.8);e.position.set(x,1.78,0);dev.add(e)}
let sig2=false;const signal=v=>{const n=v?.5+.5*Math.sin(performance.now()/160):0;if(v||sig2){ear.emissiveIntensity=n*1.6;dirty=2}sig2=v};
/* alça e corrente de bolinhas */
const an=new N.Vector3(1.6,.5,0);
{const l=new N.Mesh(new N.TorusGeometry(.14,.045,16,40),plastic(0xe85a1c));l.position.copy(an);dev.add(l)}
const NB=14,SEG=.115,ball=new N.InstancedMesh(new N.SphereGeometry(.05,16,12),new N.MeshStandardMaterial({color:0xe3e7ea,metalness:1,roughness:.2}),NB);ball.frustumCulled=false;scene.add(ball);
const cp=[],co=[],m4=new N.Matrix4(),v1=new N.Vector3(),v2=new N.Vector3();let calm=0;
const top=()=>dev.localToWorld(v1.set(an.x+.02,an.y-.13,0));
function hang(){const a=top();for(let i=0;i<NB;i++){cp[i]=new N.Vector3(a.x+i*.004,a.y-i*SEG,a.z);co[i]=cp[i].clone()}}
function chain(n){let mv=0;for(let s=0;s<n;s++){for(let i=1;i<NB;i++){const p=cp[i],o=co[i];v2.copy(p).sub(o).multiplyScalar(.965);o.copy(p);p.add(v2);p.y-=.0045}
  for(let r=0;r<10;r++){cp[0].copy(top());for(let i=1;i<NB;i++){v2.copy(cp[i]).sub(cp[i-1]);const d=v2.length()||1e-4,f=(d-SEG)/d*(i===1?1:.5);cp[i].addScaledVector(v2,-f);if(i>1)cp[i-1].addScaledVector(v2,f)}
   for(let i=2;i<NB;i++){const q=dev.worldToLocal(v2.copy(cp[i])),f=fn(q.x*.965,q.y*.965,q.z*.93);if(f<1){q.multiplyScalar(1/Math.max(f,.4));cp[i].copy(dev.localToWorld(q))}}}}
 for(let i=0;i<NB;i++){mv=Math.max(mv,cp[i].distanceTo(co[i]));ball.setMatrixAt(i,m4.makeTranslation(cp[i].x,cp[i].y,cp[i].z))}ball.instanceMatrix.needsUpdate=true;return mv}
/* sombra no chão */
{const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,"#0006");g.addColorStop(.5,"#0003");g.addColorStop(1,"#0000");x.fillStyle=g;x.fillRect(0,0,128,128);
 const s=new N.Mesh(new N.PlaneGeometry(3.3,.55),new N.MeshBasicMaterial({map:new N.CanvasTexture(c),transparent:true,depthWrite:false}));s.position.set(0,-2.28,-.6);s.renderOrder=-1;scene.add(s)}
function letters(){const l=decal("Bipo Duo",.16,"#23306b");l.position.set(0,CY+1.075,FZ+.004);dev.add(l);
 for(const k in K){const d=decal(k,.17,"#dfe8ff");d.position.z=.146;K[k].b.add(d)}
 const b=decal("Bipo Duo",.3,"#a33c0b");b.position.set(0,.1,.755);back.add(b);const r=decal("reset",.13,"#8f2f0a","700 84px Figtree, sans-serif");r.position.set(-.33,1.05,surf(.33,1.05)+.006);back.add(r);dirty=2}
(document.fonts?.load?Promise.race([Promise.all([document.fonts.load("800 92px Grandstander"),document.fonts.load("700 84px Figtree")]),new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).then(letters,letters);
/* giro */
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
let dirty=2,yaw=still?0:Math.PI*1.75,pit=still?0:.3,vy=0,vp=0,zoom=1,goal={y:0,p:0},drag=null,dist=9,cl=0,clG=0,cd=9,cy=0;const ptr=new Map();
const face=y=>{const k=Math.round((yaw-y)/(Math.PI*2));goal={y:y+k*Math.PI*2,p:0};vy=vp=0;dirty=2};
function size(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(w,h);cam.aspect=w/h;const t=Math.tan(cam.fov*Math.PI/360);dist=Math.max(2.36/t,1.9/(t*cam.aspect))+.6;cd=Math.max(1.12/t,1/(t*cam.aspect))+.75;cy=(h/w>1.12?1.68:1.42)-(cd-.75)*t;cam.updateProjectionMatrix();dirty=2}
const ro=new ResizeObserver(size);ro.observe(host);size();
const ray=new N.Raycaster(),mp=new N.Vector2();
const pick=e=>{const r=cv.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(mp,cam);const h=ray.intersectObjects([...hits,shell],false)[0];return h&&h.object.userData.k};
cv.addEventListener("pointerdown",e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}const k=pick(e);if(k==="R"){on.reset();return}
 if(k){ptr.set(e.pointerId,{k});on.down(k);return}
 ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,m:0,t0:performance.now()});if(!clG)goal=null;vy=vp=0;const f=[...ptr.values()].filter(p=>!p.k);if(f.length===2)drag={d:Math.hypot(f[0].x-f[1].x,f[0].y-f[1].y),z:zoom}});
cv.addEventListener("pointermove",e=>{const p=ptr.get(e.pointerId);if(!p){cv.style.cursor=pick(e)?"pointer":"grab";return}if(p.k)return;const x=e.clientX-p.x,y=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.m+=Math.hypot(x,y);if(clG&&p.m<10)return;goal=null;const f=[...ptr.values()].filter(q=>!q.k);
 if(f.length===2&&drag){zoom=Math.max(.7,Math.min(1.9,drag.z*Math.hypot(f[0].x-f[1].x,f[0].y-f[1].y)/drag.d));dirty=2;return}
 const s=5.2/Math.max(280,Math.min(host.clientWidth,host.clientHeight));vy=x*s;vp=y*s;yaw+=vy;pit=Math.max(-1.35,Math.min(1.35,pit+vp));p.t=performance.now();dirty=2});
const end=e=>{const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);if(p.k)on.up(p.k);else if(clG&&p.m<10){if(e.type==="pointerup"&&performance.now()-p.t0<600){const u=onLcd(e);if(u)on.tap?.(u.x,1-u.y)}}else{if(!p.t||performance.now()-p.t>70)vy=vp=0;if(still)vy=vp=0;const c=v=>Math.max(-.2,Math.min(.2,v));vy=c(vy);vp=c(vp)}if(ptr.size<2)drag=null};
for(const n of["pointerup","pointercancel","lostpointercapture"])cv.addEventListener(n,end);
cv.addEventListener("dblclick",e=>{if(!pick(e)&&!(clG&&onLcd(e)))face(0)});cv.addEventListener("contextmenu",e=>e.preventDefault());
cv.addEventListener("wheel",e=>{if(!e.ctrlKey)return;e.preventDefault();zoom=Math.max(.7,Math.min(1.9,zoom*Math.exp(-e.deltaY*.004)));dirty=2},{passive:false});
cv.addEventListener("webglcontextlost",e=>{e.preventDefault();on.lost()});
let first=true,lt=0;const close=v=>{clG=v?1:0;pzP.visible=!!v;if(v){zoom=1;face(0)}dirty=2;size()};
const onLcd=e=>{const r=cv.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(mp,cam);const q=ray.intersectObjects([pzP,shell],false)[0];return q&&q.object===pzP&&q.uv};
function frame(T){const dtm=Math.min(4,(T-lt)/16.7||1);lt=T;
 if(goal){const a=goal.y-yaw,b=goal.p-pit,q=1-Math.pow(.92,dtm);yaw+=a*q;pit+=b*q;if(Math.abs(a)+Math.abs(b)<.002){yaw=goal.y;pit=goal.p;goal=null}dirty=2}
 else if(![...ptr.values()].some(p=>!p.k)&&Math.abs(vy)+Math.abs(vp)>.0006){yaw+=vy*dtm;pit=Math.max(-1.35,Math.min(1.35,pit+vp*dtm));const q=Math.pow(.94,dtm);vy*=q;vp*=q;dirty=2}
 for(const k in K){const b=K[k],w=b.t?-.085:.035;if(Math.abs(b.b.position.z-w)>.001){b.b.position.z+=(w-b.b.position.z)*Math.min(1,.5*dtm);dirty=2}}
 dev.position.x=-.1*Math.cos(yaw);dev.rotation.set(pit,yaw,0,"XYZ");dev.updateMatrixWorld();if(first){hang();first=false}
 if(dirty||calm<40||cl!==clG){const m=chain(Math.max(1,Math.min(8,Math.round(dtm*2))));calm=m>.0009?0:calm+1;{const b=clG-cl;if(Math.abs(b)>.001){cl=still?clG:cl+b*(1-Math.pow(.9,dtm));dirty=2}else cl=clG}cam.position.set(-.1*cl,cy*cl,(dist+(cd-dist)*cl)/zoom);R.render(scene,cam);if(dirty>0)dirty--}}
const spin=()=>face(Math.abs(((yaw%(Math.PI*2))+Math.PI*3)%(Math.PI*2)-Math.PI)<Math.PI/2?Math.PI:0);
return{frame,photo,close,screen,signal,spin,lcd:(u,v)=>{cam.updateMatrixWorld();const p=pzP.localToWorld(new N.Vector3((u-.5)*LW,(.5-v)*LH,0)).project(cam),r=cv.getBoundingClientRect();return[r.left+(p.x+1)/2*r.width,r.top+(1-p.y)/2*r.height]},front:()=>face(0),press(k,d){K[k].t=d;dirty=2},look(y,p){yaw=y;pit=p;goal=null;vy=vp=0;dirty=2},where:k=>{cam.updateMatrixWorld();const p=(k==="R"?rh:K[k].g).getWorldPosition(new N.Vector3()).project(cam),r=cv.getBoundingClientRect();return[r.left+(p.x+1)/2*r.width,r.top+(1-p.y)/2*r.height]},destroy(){ro.disconnect();cv.remove()}}};
