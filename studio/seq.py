# Process: inner ring, outer ring, leaf, then the wall's own rings. One frame per step of scroll.
from mark import *; import sys,time
W,H,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; FR=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else range(72)
s=reset(); inner,outer,leaf=build(); walls=sorted([o for o in bpy.data.objects if o.name.startswith('w') and o.name[1:].isdigit()],key=lambda o:int(o.name[1:]))
camera((-1.65,-.8,6.75),(-.58,-.03,0),lens=60,fstop=2.8,focus=6.8)
for l,sz,p,c in LIGHTS: area('L',l,(0,0,0),sz,p*.32,c)
area('F',(-2.2,3.2,6.5),(0,0,0),4.5,55,(1,.95,.88))
ease=lambda t:1-(1-t)**4; cl=lambda v:min(1,max(0,v))
def pose(f):
    a=1-ease(cl(f/24)); inner.location=(-.5*a,-1.0*a,2.6*a); inner.rotation_euler=(a*1.5,-a*.9,a*1.3)
    a=1-ease(cl((f-18)/26)); outer.location=(-1.6*a,.7*a,2.9*a); outer.rotation_euler=(-a*1.3,-a*1.2,-a*1.6)
    a=1-ease(cl((f-38)/24)); leaf.location=(1.5*a,.35*a,2.8*a); leaf.rotation_euler=(a*.6,a*2.0,a*.5)
    inner.hide_render=False; outer.hide_render=f<18; leaf.hide_render=f<38
    for i,o in enumerate(walls): k=ease(cl((f-50-i*1.5)/11)); o.location.z=-.075*(1-k)
for f in FR:
    p=f'{OUT}/{f:03d}.exr'
    if os.path.exists(p): continue
    pose(f); t=time.time(); render(p+'.tmp.exr',W,H,SPP); os.rename(p+'.tmp.exr',p); print('DONE',f,round(time.time()-t),flush=True)
