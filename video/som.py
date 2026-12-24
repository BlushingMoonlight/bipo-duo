import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
S=44100;B=60/132*4;D=66.5;N=int(S*D);t=np.arange(N)/S;r=np.random.default_rng(3)
m=np.fromfile('m.raw','<i2').astype(np.float32)/32768;V0=int(round(16*B*S));rab=m[V0:V0+S];m=m[:V0].copy();c0=m.copy();c0[:S]+=rab;m=np.concatenate([m,c0,c0])[:N]
bp=sosfilt(butter(2,[450,3000],'band',fs=S,output='sos'),m)*1.5
sB=0;dive=3.6;k=np.clip((t-dive+.12)/.12,0,1)
L=np.zeros(N);R=np.zeros(N)
def add(s,at,g=1,pan=0):
    i=int(at*S);n=min(len(s),N-i)
    if n>0:L[i:i+n]+=s[:n]*g*(1-max(0,pan));R[i:i+n]+=s[:n]*g*(1+min(0,pan))
T=lambda d:np.arange(int(S*d))/S
def bip(f,d=.07):x=T(d);return np.sign(np.sin(2*np.pi*f*x))*np.exp(-x*14)*.5
def ton(f,d=.5):x=T(d);return(np.sin(2*np.pi*f*x)+.3*np.sin(4*np.pi*f*x))*np.exp(-x*7)
def sopro(d=.4,up=True,a=500,b=6000):
    x=T(d);n=r.standard_normal(len(x));o=np.zeros(len(x));z=0
    f=a*(b/a)**((x/d) if up else 1-x/d);c=1-np.exp(-2*np.pi*f/S);y=0
    for i in range(len(x)):z+=c[i]*(n[i]-z);o[i]=z
    e=np.sin(np.pi*np.clip(x/d,0,1)**(1.6 if up else .5));o=o*e;return o/np.abs(o).max()
def baque(d=1.2):x=T(d);return np.sin(2*np.pi*(45*x+60*(1-np.exp(-x*18))/18))*np.exp(-x*3.6)+.25*r.standard_normal(len(x))*np.exp(-x*22)
kick=(lambda x:np.sin(2*np.pi*(48*x+110*(1-np.exp(-x*30))/30))*np.exp(-x*13))(T(.3))
hat=(lambda x:np.diff(r.standard_normal(len(x)+1))*np.exp(-x*70))(T(.08))

sA,sB,sC,sD,sE,sF,sG,sH,sI,sJ=0,3.633,9.1,16.367,24.533,31.8,39.067,46.333,53.6,58.133
lp=sosfilt(butter(4,520,'low',fs=S,output='sos'),m)*1.5
# a força da banda em cada trecho: calma nas lendas, tudo no furacão
def env(p,r=.12):
    e=np.zeros(N)
    for a,b,v in p:
        e=np.maximum(e,v*np.clip((t-a)/r,0,1)*np.clip((b-t)/r,0,1))
    return e
cheio=env([(3.6,sF,1),(sG+B,70,1)]);calmo=env([(sF-.1,sG+B+.1,1)])
def bate(a,b,dobro=False):
    global side
    x0=a
    while x0<b-.05:
        for q in range(4 if dobro else 2):
            st=x0+q*B/(4 if dobro else 2);add(kick,st,.5);i=int(st*S);n=min(int(.16*S),N-i);side[i:i+n]*=np.linspace(.62,1,n)
        for q in range(8 if dobro else 4):add(hat,x0+(q+.5)*B/(8 if dobro else 4),.07,.3)
        x0+=B
side=np.ones(N);bate(sC,sF);bate(sG+B,sH,True);bate(sH+1.2*B,sJ+B)
sub=sosfilt(butter(2,170,'low',fs=S,output='sos'),m)
full=(m*.95+sub*.7)*side;dl=int(.013*S);w=np.concatenate([np.zeros(dl),full[:-dl]])
ML=bp*(1-k)*.85+cheio*(full*.85+w*.25)+calmo*lp*.5;MR=bp*(1-k)*.85+cheio*(full*.85-w*.25)+calmo*lp*.5
duck=1-.6*np.exp(-((t-3.45)/.32)**2)-.5*np.exp(-((t-(sG+B-.12))/.2)**2);ML*=duck;MR*=duck
wsh=sopro(.5);wd=sopro(.45,False);ding=lambda a,f=1319,g=.13:add(ton(f,.5),a,g)
def acorde(a,g=.13):
    for i,f in enumerate((784,988,1175,1568)):add(ton(f,.9),a+i*.06,g,(i-1.5)*.3)
# A: o bichinho no visor, e o mergulho
for i,f in enumerate((880,1175,1568)):add(bip(f),.05+i*.09,.18)
for i in range(3):add(bip(1319,.05),1+i*.45,.1)
add(sopro(.95,True,200,9000),2.72,.6);add(baque(2),sB-.02,.85);add(sopro(1.2,False,300,7000),sB,.35);acorde(sB+.6,.1)
# C
for i in range(6):a=sC+.5*i*B;add(wsh[-int(.2*S):],a-.18,.22);add(bip([784,988,1175,880,1047,1319][i]),a+.02,.16);add(bip([1175,1480,1568,1320,1568,1760][i],.12),a+.1,.12)
add(wsh,sC+3*B-.4,.26);acorde(sC+3*B+.05,.11)
# D: o voo
add(sopro(.9,True,300,7000),sD-.8,.35);add(baque(1.4),sD,.5);add(sopro(2.2,False,300,3000),sD+.2,.13);add(sopro(1.6,True,200,5000),sD+4.8,.25);add(baque(1.8),sD+.75*8.167,.6);acorde(sD+.75*8.167+.1,.13)
# E
for i in range(4):add(wsh,sE+i*B-.35,.26,.4*(-1)**i);add(baque(.4),sE+i*B+.04,.25)
for q in(5,14,23):add(ton(988,.1),sE+q/30,.12);add(ton(1319,.35),sE+q/30+.06,.13)
acorde(sE+42/30,.12);add(bip(1175),sE+B+11/30,.14);add(bip(1568),sE+B+21/30,.14)
for i in range(9):add(bip(520+i*70,.04),sE+2*B+.2+i*.12,.09)
acorde(sE+2*B+1.35,.13);add(ton(392,1.6),sE+3*B+.15,.18);add(ton(587,1.6),sE+3*B+.45,.14)
# F: grilos, a baleia e os carimbos
x=T(7.6);gr=np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*28*x)>.2)*(np.sin(2*np.pi*1.1*x)>.35);add(gr*np.clip(x/.4,0,1)*np.clip((7.6-x)/.6,0,1),sF,.022,.4)
x=T(2.1);fr=150+70*np.sin(np.pi*x/2.1)+5*np.sin(2*np.pi*5*x);add(np.sin(2*np.pi*np.cumsum(fr)/S)*np.sin(np.pi*x/2.1)**.7,sF+1.35*B+.1,.19)
for a in(1.35*B+1.2,2.64*B+.42,3.32*B+.42):add(baque(.7),sF+a,.75);add(bip(300,.05),sF+a,.25)
ding(sF+1.35*B+1.3,1568,.16);ding(sF+1.35*B+1.4,2093,.14);add(ton(330,.4),sF+2.64*B+.5,.16);add(ton(262,.5),sF+2.64*B+.65,.16);ding(sF+3.32*B+.5,1568,.15);ding(sF+3.32*B+.6,2093,.13)
for a in(1.35,2.64,3.32):add(wsh,sF+a*B-.35,.2)
# G: vento, chuva, trovão e a corrida
x=T(7.3);v=sosfilt(butter(2,[180,900],'band',fs=S,output='sos'),r.standard_normal(len(x)));v/=np.abs(v).max();chv=sosfilt(butter(2,2500,'high',fs=S,output='sos'),r.standard_normal(len(x)));chv/=np.abs(chv).max();fo=np.interp(x,[0,1.6,1.85,4.6,4.9,7.3],[.12,.4,1,1,.45,.05])
add(v*(.7+.3*np.sin(2*np.pi*.7*x))*fo,sG,.55);add(chv*fo,sG,.2)
for i in range(4):add(bip(620 if i%2 else 880,.16),sG+.35+i*.3,.13)
add(sopro(.9,True,150,6000),sG+B-.85,.5);add(baque(2.4),sG+B,.9)
def trovao(d=1.6):
    x=T(d);n=sosfilt(butter(2,320,'low',fs=S,output='sos'),r.standard_normal(len(x)));n/=np.abs(n).max();return n*np.exp(-x*2.4)
for a in(.35,1.32,2.2):add(trovao(),sG+B+a,.8)
for i in range(18):add(bip(170,.03),sG+B+i*.21/1.35,.09)
for i in range(3):add(bip(880,.06),sG+2.6*B+.15+i*.28,.15)
acorde(sG+2.6*B+1.15,.17)
# H: a casa, um "pop" por peça
add(wsh,sH-.35,.22)
for i in range(13):add(ton(523*2**([0,2,4,7,9,12,14,16,19,21,24,26,28][i]/12),.3),sH+(8+i*6)/30,.15,((i%5)-2)*.25)
acorde(sH+1.3*B,.1)
for i in range(4):a=sH+(2.4+.4*i)*B;add(wsh[-int(.2*S):],a-.18,.26,.4*(-1)**i);add(baque(.35),a+.02,.3);add(bip([988,1175,1319,1568][i]),a+.05,.15)
# I
add(wsh,sI-.35,.26)
for i in range(12):add(bip(700+i*55,.05),sI+.2+i*.05,.07,(i%5-2)*.3)
for a in(.8,1.3,2):ding(sI+a,1568)
# J
add(wsh,sJ-.4,.3);add(sopro(.7),sJ+.1,.2);add(baque(1.8),sJ+1.75,.8)
for i,f in enumerate((523,659,784,1047,1319)):add(ton(f,1.8),sJ+1.75+i*.05,.16,(i-2)*.25)
add(ton(1568,.6),sJ+2.9,.17);add(ton(2093,.9),sJ+3,.15)
o=np.stack([ML+L,MR+R],1);o*=np.clip((D-t)/1.3,0,1)[:,None]**.8
o=np.tanh(o*1.25);o/=np.abs(o).max()/.92;wavfile.write('s.wav',S,(o*32767).astype(np.int16))
for a in range(0,66,6):print(a,round(float(np.sqrt((o[a*S:(a+6)*S]**2).mean())),3),end=' | ')
