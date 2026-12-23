/* Arte original: 52 personagens montados por peças, 90 desenhos de 8x8 ampliados para 16x16, letras e ícones. */
window.DuoArt=(()=>{"use strict";
const rows=s=>s.trim().split(/\s+/);
/* topos: 4 linhas x meia largura */
const TOP={
folha:rows(`....##.. ...#..#. ....###. .......#`),
redonda:rows(`..##.... .#..#... .#..#... ..##....`),
ponta:rows(`..#..... ..##.... ..#.#... ..#..#..`),
antena:rows(`...##... ...##... .....#.. ......#.`),
chifre:rows(`.#...... .##..... ..##.... ...##...`),
coroa:rows(`...#...# ...##.## ...##### ...#####`),
chama:rows(`.......# .....#.# ....##.. ....#...`),
cogu:rows(`....#### ..##.##. .#...##. .#######`),
longa:rows(`...##... ..#..#.. ..#..#.. ..#..#..`),
petala:rows(`.....##. ..##...# .#..#..# ..##.##.`),
laco:rows(`....#... ....##.. ....#### ....##..`),
bone:rows(`....#### ...##### ..###### .#######`),
topete:rows(`......## ....##.. ...#..## .....#..`),
nuvem:rows(`.....### ..###... .#...... ..#.....`),
broto:rows(`.......# ....##.# .....### .......#`),
careca:rows(`........ ........ ........ ........`)};
/* rostos: 7 linhas; olho [x,y], boca y */
const FACE={
bola:{r:rows(`.....### ...##... ..#..... ..#..... ..#..... ..#..... ...##...`),e:[5,3],m:5},
larga:{r:rows(`..###### .#...... #....... #....... #....... .#...... ..##....`),e:[4,3],m:5},
quadra:{r:rows(`..###### ..#..... ..#..... ..#..... ..#..... ..#..... ..#.....`),e:[5,3],m:5},
pera:{r:rows(`......## .....#.. ....#... ...#.... ..#..... ..#..... ..##....`),e:[6,3],m:5},
gota:{r:rows(`....#### ...#.... ..#..... .#...... .#...... .#...... ..#.....`),e:[5,3],m:5}};
const BODY={
pe:rows(`....#### ..###... ....#... ....#... ...##...`),
saia:rows(`...##### ..#.#... ....#... ...#.... ..######`),
gordo:rows(`...##### ..#..... .#...... ..#..... ...###..`),
fino:rows(`.....### ...##... .....#.. .....#.. ....##..`),
cauda:rows(`....#### ....#... ....#... .....#.. ......##`),
listra:rows(`...##### ..#..... ..###### ..#..... ..######`)};
/* pequenos: rosto de criança e de bebê */
const KID={
bola:{r:rows(`.....### ....#... ...#.... ..#..... ..#..... ..#..... ...#.... ....#### ....##..`),e:[5,4],m:6},
sino:{r:rows(`......## .....#.. ....#... ...#.... ...#.... ..#..... ..#..... ..###### ....##..`),e:[6,4],m:6},
cubo:{r:rows(`...##### ...#.... ...#.... ...#.... ...#.... ...#.... ...#.... ...##### ...##...`),e:[5,3],m:5}};
const C={},add=(id,n,st,grp,par,v,p)=>C[id]={id,n,st,grp,par,v,p};
add("bbM","Tico","baby","",0,0);add("bbF","Lili","baby","",0,0);
[["k1","Nino","first",0,"careca","bola"],["k2","Lua","goodA",1,"broto","bola"],["k3","Sol","goodA",0,"petala","bola"],["k4","Dino","goodB",1,"ponta","sino"],["k5","Mel","goodB",0,"laco","sino"],["k6","Zeca","badA",1,"chifre","cubo"],["k7","Rai","badA",0,"chama","cubo"],["k8","Bico","badB",1,"topete","sino"],["k9","Toco","badB",0,"antena","cubo"]].forEach(a=>add(a[0],a[1],"kid",a[2],a[3],0,[a[4],a[5]]));
[["t1","Vela","SA",1,"chama","bola"],["t2","Anis","SA",0,"petala","gota"],["t3","Juca","SB",1,"redonda","bola"],["t4","Nora","SB",0,"laco","pera"],["t5","Teca","NA",1,"bone","quadra"],["t6","Beto","NA",0,"antena","larga"],["t7","Rufo","NB",1,"chifre","gota"],["t8","Pipa","NB",0,"topete","quadra"]].forEach(a=>add(a[0],a[1],"teen",a[2],a[3],0,[a[4],a[5],"mini"]));
const G={serio:[["Astro","antena","bola","pe"],["Livia","folha","larga","saia"],["Otto","coroa","bola","listra"],["Selma","petala","bola","saia"],["Hugo","redonda","quadra","pe"],["Iris","broto","gota","fino"]],
normal:[["Bento","redonda","larga","gordo"],["Clara","laco","bola","pe"],["Duda","nuvem","gota","gordo"],["Elis","longa","bola","saia"],["Fred","bone","larga","pe"],["Gil","topete","pera","listra"]],
travesso:[["Kiko","ponta","larga","pe"],["Lola","chama","gota","saia"],["Max","chifre","bola","fino"],["Nina","antena","pera","pe"],["Ruy","longa","quadra","cauda"],["Tati","laco","larga","listra"]],
fragil:[["Alba","broto","pera","cauda"],["Bruma","nuvem","bola","cauda"],["Ciro","careca","gota","fino"],["Dalia","petala","pera","fino"],["Flor","folha","bola","cauda"],["Zefa","cogu","gota","cauda"]],
teimoso:[["Brutus","chifre","quadra","gordo"],["Cora","cogu","larga","pe"],["Drago","ponta","gota","listra"],["Greta","topete","quadra","gordo"],["Jorge","bone","quadra","listra"],["Rocha","careca","larga","gordo"]]};
for(const g in G)G[g].forEach((a,i)=>add(g[0]+(g==="travesso"?"v":g==="teimoso"?"m":"")+(i+1),a[0],"adult",g,i<3?1:0,i%3,a.slice(1)));
add("oM","Seu Nico","elder","",0,0,["nuvem","quadra","saia"]);add("oF","Dona Bela","elder","",0,0,["cogu","bola","saia"]);add("x","Capita","secret","",0,0,["bone","gota","pe"]);
const E=".".repeat(16),mir=r=>r+[...r].reverse().join(""),pad=a=>{while(a.length<16)a.unshift(E);return a.slice(-16)};
const base={};
function shape(id){if(base[id])return base[id];const c=C[id];let a,e,m;
 if(c.st==="baby"){const d=id==="bbM";a=pad(rows(d?"......## ....#### ...##### ...##### ...##### ...##### ....#### .....###":"......## ....##.. ...#.... ...#.... ...#.... ...#.... ....##.. ......##").map(mir));return base[id]={a,e:[6,9,11],m:13,inv:d}}
 if(c.st==="kid"){const f=KID[c.p[1]],t=TOP[c.p[0]].slice();a=pad([...t,...f.r].map(mir));const y=16-f.r.length;return base[id]={a,e:[f.e[0],15-f.e[0],y+f.e[1]],m:y+f.m}}
 const f=FACE[c.p[1]],b=c.p[2]==="mini"?rows(`....#### ....#... ...##...`):BODY[c.p[2]];a=pad([...TOP[c.p[0]],...f.r,...b].map(mir));const y=16-b.length-7;
 return base[id]={a,e:[f.e[0],15-f.e[0],y+f.e[1]],m:y+f.m}}
const pc={};
function pose(id,ex,fr){const k=id+ex+fr;if(pc[k])return pc[k];const s=shape(id);let g=s.a.map(r=>[...r]),d=0;
 if(fr){g=[[...E],...g.slice(0,12),...g.slice(13)];d=1}
 const on=s.inv?".":"#",p=(x,y)=>{if(g[y]&&x>=0&&x<16)g[y][x]=on},[l,r,ey]=s.e,y=ey+d,m=Math.min(15,s.m+d);
 if(ex==="ok"||ex==="open"){p(l,y);p(r,y);if(C[id].st!=="baby"){p(l,y-1);p(r,y-1)}}
 if(ex==="zz"){p(l,y);p(l-1,y);p(r,y);p(r+1,y)}
 if(ex==="joy"){for(const c of[l,r]){p(c,y-1);p(c-1,y);p(c+1,y)}}
 if(ex==="mad"){p(l-1,y-1);p(l,y);p(r+1,y-1);p(r,y)}
 if(ex==="ok"||ex==="zz"){p(7,m);p(8,m)}
 if(ex==="open"||ex==="joy"){for(let i=6;i<10;i++)p(i,m-1);p(7,m);p(8,m)}
 if(ex==="mad"){p(7,m-1);p(8,m-1);p(6,m);p(9,m)}
 if(ex==="back"){}
 return pc[k]=g.map(r=>r.join(""))}
/* desenhos 8x8 em hexadecimal, ampliados com Scale2x */
const H={};`bread 7E8181424242427E|pudding 003C24424281FF00|cereal 142AFF8181423C00|cone 3C4242FF42241818|scone 003C5A81A5817E00|apple 081076818181423C|sushi 003E41FF9999FF00|tart 000814227F557F00
pear 081018242442423C|milk 1824427E425A427E|juice 06087E427E42243C|fries 152A2A7F4141223E|corn 182C342C746A2418|cherry 0C14226296996906|fish 003947A387473900|popcorn 2A557F4949492A3E|cheese 00061A61FF85A1FF|noodles 5A243CFF81423C00|corndog 3844444444381010|donut 3C4299A5A599423C|sausage 02050A142850A040|puff 003C42FF42817E00|cupcake 18244281FF55553E|icebar 3C424242427E1818|soda 3C427E5A5A7E423C|parfait 183C427E2424183C|bananas 0206091123469860|energy 0818307E0C181020|pizza FF8152442A241808|pineapple 2A1C2A556B556B3E|cheesecake 00061A62FE82FE00|applepie 003C5AA5FF423C00|hotdog 007E81BDBD817E00|choco 7E5A7E5A7E5A7E00|cookie 3C42A18591A5423C|sandwich 0018245AA5FF81FF|grapes 081836493614081C|bowl 005A3CFF9981423C|skewer 183C3C183C3C1818|burger 3C4281FF99FF817E|omelet 00003C4299817E00|pasta 00542AFF81423C00|drum1 0E112121423C50A0|melon 083C52A995A9523C|yogurt 003E417F4122223E|cake 2A2A7F417F557F00|turkey 0018245AC381FF3C|steak 003C4299A599423C|heartch 6699818142241800
plant 66995A18083E221C|shovel 181818183C3C3C18|makeup 103828387C44447C|darts 03070E1C38D06020|pencil 0609112244C8D0E0|ball 3C5A99FF99995A3C|chest 007E81FF998181FF|rod 010206121222C444|bow 0000C3A599A5C300|umbrella 083E49FF08082810|record 3C4281999981423C|weights 000066E7FFE76600|tie 1C141C1422221408|cap 001C22417F070000|lamp 00061962827C107C|blocks 1C141C7755770000|shades 0000FF9999660000|car 003C42FF81FF6600|wig 3C7EFFE7C3C38181|wings 81C3E7BDA5C38100|shirt 6699C3424242427E|robot 18187E5A18242466|doll 3C425A423C5A7E24|radio 04087E81A9D5A97E|music 0F09090B3B783000|toycar 00001C22FFFF6600|drum 815A3C427E5A423C|skates 38282C227E005A00|trumpet 000103F5FD030100|shoes 0060504E417F0000|ticket 007E81BD81BD7E00|mirror 3C424A52423C183C|gramo 0E11213E087C447C|throne 5A7E425A5A7E4242|tv 2418FF818181FF42|gel 18183C243C24243C|cat 81C3BD81A599423C|potion 183C182442BD817E|cuckoo 18244299A599427E|owl C3BD99A5FFDB423C|royal 0099DBFF81FF0000|mystery 3C42422418001818|pen 0305091222448CF0
ring 183C184281814 23C|star 10107CFE387C4400|shell 003C4299A5A55A3C|flag 7E427E4040404040|mount 0008142A4181FF00|palm 3C5A99183010187E|bell 10383838387CFE10|statue 183C3C18 7E3C3C7E|fan 3C5A99BDFF181818|tree 1018387C38FE1010|snow 1054387C38541000|gift 247E99FF99999 9FF|pump 083E6B7F6B773E00|bunny 2424247E81A5423C|egg 183C5A81A5DB423C|bag 183C187E8181817E|skull 3C7EDB DB7E242400|tooth 66998181815A5A24|poop 00081824427EC3FF|heart 6CFEFEFE7C381000|hollow 6C92828244281000|note 0C0A0808387830 00|note2 3F213F2121676300|sun 1054387C38541000|cloud 00304A8181 7E0000|zed 7E040810207E0000|anger 24A5420042A52400|ghost 3C42A5817E8181DB|flower 1854EE5418083C18|spark 1010006C00101000|bigpoop 1008182442C381FF|taco 003C5A81A5FF0000|lolly 3C42995A42 3C1010|candy 0081C3BD BDC38100|waffle FF9191FF9191FF00|crepe 00183C66C3FF0000|chicken 003C4A91A542 3C00|passport 7E425A42 5A427E00|key 0E11110E 08180818|map 007E95A9 95A97E00|book 006F9191 91916F00|medal 24241818 3C5A3C18|phone 3C24243C 34343C00|bike 0018084E B9A54200|skis 1212121212123648|surf 1038383838381000|panda 66FF99A581663C00|maracas 6699996618 181800|board 000081FF42660000|balloon 3C42424224180818|teddy 66FFA5815A3C7E66|gold 183C425AA5BD423C|poster 7E42524A66427E00|ribbon 3C423C2466664200|mic 183C3C18 08080808|suit 183C7E8181FF8 17E|trophy 7EBD BD5A18183C00|brush 0E0E0E0E08080808|soap 0014082241 41221C`.split(/[|\n]/).forEach(s=>{const i=s.indexOf(" ");H[s.slice(0,i).trim()]=s.slice(i+1).replace(/\s/g,"")});
const T8={},T16={};
for(const k in H){const a=[];for(let i=0;i<8;i++)a.push(parseInt(H[k].substr(i*2,2)||"0",16).toString(2).padStart(8,"0").replace(/0/g,".").replace(/1/g,"#"));T8[k]=a}
function x2(a){const h=a.length,w=a[0].length,q=(x,y)=>a[y]?.[x]??".",o=[];for(let y=0;y<h;y++){let u="",v="";for(let x=0;x<w;x++){const P=q(x,y),A=q(x,y-1),B=q(x+1,y),C=q(x-1,y),D=q(x,y+1);
 u+=(C===A&&C!==D&&A!==B?A:P)+(A===B&&A!==C&&B!==D?B:P);v+=(D===C&&D!==B&&C!==A?C:P)+(B===D&&B!==A&&D!==C?D:P)}o.push(u,v)}return o}
const t16=k=>T16[k]||(T16[k]=x2(T8[k]||T8.mystery));
const FONT={A:"###|#.#|###|#.#|#.#",B:"##.|#.#|##.|#.#|##.",C:"###|#..|#..|#..|###",D:"##.|#.#|#.#|#.#|##.",E:"###|#..|##.|#..|###",F:"###|#..|##.|#..|#..",G:"###|#..|#.#|#.#|###",H:"#.#|#.#|###|#.#|#.#",I:"#|#|#|#|#",J:"..#|..#|..#|#.#|###",K:"#.#|#.#|##.|#.#|#.#",L:"#..|#..|#..|#..|###",M:"#...#|##.##|#.#.#|#...#|#...#",N:"##.|#.#|#.#|#.#|#.#",O:"###|#.#|#.#|#.#|###",P:"###|#.#|###|#..|#..",Q:"###|#.#|#.#|###|..#",R:"###|#.#|##.|#.#|#.#",S:"###|#..|###|..#|###",T:"###|.#.|.#.|.#.|.#.",U:"#.#|#.#|#.#|#.#|###",V:"#.#|#.#|#.#|#.#|.#.",W:"#...#|#...#|#.#.#|##.##|#...#",X:"#.#|#.#|.#.|#.#|#.#",Y:"#.#|#.#|###|.#.|.#.",Z:"###|..#|.#.|#..|###",0:"###|#.#|#.#|#.#|###",1:".#.|##.|.#.|.#.|###",2:"###|..#|###|#..|###",3:"###|..#|###|..#|###",4:"#.#|#.#|###|..#|..#",5:"###|#..|###|..#|###",6:"###|#..|###|#.#|###",7:"###|..#|..#|..#|..#",8:"###|#.#|###|#.#|###",9:"###|#.#|###|..#|###","!":"#|#|#|.|#","?":"##.|..#|.#.|...|.#.",".":".|.|.|.|#","/":"..#|..#|.#.|#..|#..","+":"...|.#.|###|.#.|...","-":"..|..|##|..|..",":":".|#|.|#|."};
const IC=['<path d="M3 20h4v-7H3ZM10 20h4V8h-4ZM17 20h4V3h-4Z"/>','<path d="M2 11h20c0 6-4 10-7 10H9c-3 0-7-4-7-10Z"/><path d="M8 3c2 2-2 3 0 6M13 3c2 2-2 3 0 6" fill="none" stroke-width="1.9"/>','<path fill-rule="evenodd" d="M8 3h11c3 0 3 8 0 8v10h-9V11c-5 2-6-8-2-8Zm0 2c-2 0-2 5 0 5s2-5 0-5Z"/>','<path fill-rule="evenodd" d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm4 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm4 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/>','<circle cx="5" cy="12" r="3"/><circle cx="19" cy="12" r="3"/><path d="M9 7c2 3 2 7 0 10M12 5v14M15 7c-2 3-2 7 0 10" fill="none" stroke-width="1.9"/>','<path fill-rule="evenodd" d="M2 7h20v5h-6a7 7 0 1 1-14 1Zm7 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/><path d="M17 1v4M21 2l-2 3" stroke-width="1.9"/>','<path fill-rule="evenodd" d="M14 3a5 5 0 0 1 7 7L10 21a5 5 0 0 1-7-7Zm-2 5 4 4 3-3a3 3 0 0 0-4-4Z"/>','<path d="M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2Z"/><circle cx="19" cy="6" r="1.7"/>','<path fill-rule="evenodd" d="M4 2h14a2 2 0 0 1 2 2v18H4Zm3 4v2h9V6Zm0 5v2h9v-2Zm0 5v2h6v-2Z"/>','<path d="M12 2a7 7 0 0 1 7 7v5l2 4H3l2-4V9a7 7 0 0 1 7-7ZM9 19h6a3 3 0 0 1-6 0Z"/>'];
return{C,pose,T8,t16,x2,FONT,IC,mir,rows}})();
