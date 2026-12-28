# Oak end grain, baked once: growth rings about the logo's centre, medullary rays, open pores.
import numpy as np
from scipy.ndimage import gaussian_filter, zoom
from PIL import Image
N=4096; EXT=1.2   # texture covers [-1.2,1.2] m
rng=np.random.default_rng(7)
y,x=np.mgrid[0:N,0:N].astype(np.float32); x=(x/N*2-1)*EXT; y=(1-y/N*2)*EXT
def fbm(freq,oct=4,seed=0):
    out=np.zeros((N,N),np.float32);a=1;tot=0;r=np.random.default_rng(seed)
    for o in range(oct):
        n=int(freq*2**o)+4; g=r.standard_normal((n,n)).astype(np.float32)
        z=zoom(g,N/(n-3),order=3)[:N,:N]; out+=a*z; tot+=a; a*=.5
    return out/tot
def polar(tab_r,tab_a,fr,fa):  # sample a random table in polar space (wraps in angle)
    pass
cx,cy=.012,-.02
r=np.hypot(x-cx,y-cy); a=np.arctan2(y-cy,x-cx)
r2=r+.020*fbm(3,3,1)+.0035*fbm(14,3,2)+.010*np.cos(a*3+1)*r
# uneven ring widths
edges=np.cumsum(rng.uniform(.013,.034,140)); idx=np.searchsorted(edges,r2.ravel()).reshape(r2.shape)
e0=np.concatenate([[0],edges]); lo=e0[idx]; hi=e0[np.minimum(idx+1,len(e0)-1)]; f=np.clip((r2-lo)/(hi-lo+1e-6),0,1)
early=np.exp(-(f/.20)**2)+.55*np.exp(-((1-f)/.05)**2)      # porous, dark start of each year
tone=rng.uniform(-.16,.16,160)[idx]
# rays: random in angle, long in radius
A=16384; ray=np.zeros((A,64),np.float32); ray[:]=rng.standard_normal((A,64)); ray=gaussian_filter(ray,(2.0,1.4),mode='wrap'); ray/=ray.std()
ai=((a/(2*np.pi)+.5)*(A-1)); rj=np.clip(r*30,0,62.9); i0=ai.astype(int)%A; j0=rj.astype(int); fj=rj-j0
rv=ray[i0,j0]*(1-fj)+ray[i0,j0+1]*fj; rays=np.clip((rv-1.0)/1.2,0,1)
pores=gaussian_filter(rng.standard_normal((N,N)).astype(np.float32),1.5); pores/=pores.std(); pores=np.clip((pores-(2.0-1.55*early))/.5,0,1)
fine=fbm(500,2,5)*.5+fbm(120,2,6)*.5
v=.64+tone-.36*early+.10*fine+.12*fbm(4,2,9)+.16*rays-.42*pores
v=np.clip(v,0,1)
stops=np.array([0,.25,.5,.75,1]); cols=np.array([[24,11,5],[82,42,18],[150,84,38],[196,124,64],[226,164,100]],float)/255
img=np.stack([np.interp(v,stops,cols[:,k]) for k in range(3)],-1)
Image.fromarray((img*255).astype(np.uint8)).save('oak.png')
h=np.clip(.62-.18*early-.7*pores+.08*rays+.05*fine,0,1); Image.fromarray((h*65535).astype(np.uint16)).save('oak_h.png')
ro=np.clip(.36+.16*early+.25*pores-.07*rays+.04*fine,0,1); Image.fromarray((ro*255).astype(np.uint8)).save('oak_r.png')
Image.fromarray((img*255).astype(np.uint8)).resize((900,900)).save('oak_s.jpg')
