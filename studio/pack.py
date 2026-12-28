# Turn renders into the site's files. Falls back to previews for anything not finished yet.
from lib import load,tone,HERE; import numpy as np,os,glob; from PIL import Image
A=HERE+'/../public/art'; done=lambda p:os.path.exists(p)
def out(img,p,q,w=None):
    os.makedirs(os.path.dirname(p),exist_ok=True); im=Image.fromarray(img) if isinstance(img,np.ndarray) else img
    if w and im.width!=w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(p,quality=q,method=6)
rng=np.random.default_rng(1)
to8=lambda a:np.clip(a*255+rng.uniform(0,1,a.shape),0,255).astype(np.uint8)
def enc(x): x=np.clip(x,0,60); return to8((x/(1+x)/.985).clip(0,1)**(1/2.2))
SETS={'hero':[('0','l'),('1','tl'),('2','tr'),('3','r'),('4','b')],**{n:[('0','l'),('T','t'),('3','r')] for n in('software','erp','websites','mobile','games','solve')}}
STILL={'hero':[.30,.62,.42,.30,.36],None:[.42,.62,.40]}
rep=[]
for n,ls in SETS.items():
    src=[f'{HERE}/out/{n}_{k}.exr' for k,_ in ls]+[f'{HERE}/out/{n}_F.exr']; mark=f'{HERE}/out/{n}.packed'
    if all(map(done,src)):
        if done(mark): continue
        L=[load(p) for p in src]
        for (k,i),a in zip(ls+[('F','f')],L): e=enc(a); out(e,f'{A}/{n}/{i}.webp',88); out(e,f'{A}/{n}/{i}-s.webp',84,1200)
        w=STILL.get(n,STILL[None]); s=sum(a*k for a,k in zip(L,w))+L[-1]*.75; out(to8(tone(s,1.0)),f'{A}/{n}/still.webp',90); open(mark,'w').close(); rep.append(n)
    elif not done(f'{A}/{n}/still.webp'): out(Image.open(f'{HERE}/out/l_{n}.png'),f'{A}/{n}/still.webp',85,1200); rep.append(n+'(preview)')
for n in('seam','ledger','identity','world'):
    f=f'{HERE}/out/w_{n}.png'; fin=done(f'{HERE}/out/w_{n}.done'); out(Image.open(f),f'{A}/studio/{n}.webp',88 if fin else 80,1920); rep.append(n+('' if fin else '(preview)'))
sq=sorted(glob.glob(f'{HERE}/out/seq/[0-9][0-9][0-9].exr'))
for p in sq:
    f=os.path.basename(p)[:3]
    if done(f'{A}/grow/{f}-s.webp') and os.path.getmtime(f'{A}/grow/{f}.webp')>os.path.getmtime(p): continue
    im=to8(tone(load(p))); out(im,f'{A}/grow/{f}.webp',76); out(im,f'{A}/grow/{f}-s.webp',72,900)
if not sq:
    for f in(2,8,16,24,28,34,42,48,54,60,66,71):
        im=Image.open(f'{HERE}/out/st/{f}.png'); out(im,f'{A}/grow/{f:03d}.webp',76,1440); out(im,f'{A}/grow/{f:03d}-s.webp',72,900)
print(rep,len(sq),'frames')
