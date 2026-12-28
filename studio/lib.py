import bpy, re, math, numpy as np, sys, os
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt
import shapely, shapely.geometry as sg
from shapely.ops import unary_union
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(HERE+'/../lib/mark.ts').read()
def const(n): return re.search(r'export const %s =\s*"([^"]+)"'%n,src).group(1)
U=.01  # one logo unit in metres

def arc(p0,rx,ry,phi,large,sweep,p1,step):
    x1,y1=p0;x2,y2=p1
    if rx==0: return [p1]
    dx,dy=(x1-x2)/2,(y1-y2)/2; c,s=math.cos(phi),math.sin(phi)
    xp,yp=c*dx+s*dy,-s*dx+c*dy
    lam=(xp/rx)**2+(yp/ry)**2
    if lam>1: rx*=math.sqrt(lam);ry*=math.sqrt(lam)
    q=max(0,(rx*rx*ry*ry-rx*rx*yp*yp-ry*ry*xp*xp)/(rx*rx*yp*yp+ry*ry*xp*xp)); q=math.sqrt(q)*(-1 if large==sweep else 1)
    cxp,cyp=q*rx*yp/ry,-q*ry*xp/rx; cx,cy=c*cxp-s*cyp+(x1+x2)/2,s*cxp+c*cyp+(y1+y2)/2
    t1=math.atan2((yp-cyp)/ry,(xp-cxp)/rx); t2=math.atan2((-yp-cyp)/ry,(-xp-cxp)/rx); d=t2-t1
    if sweep and d<0:d+=2*math.pi
    if not sweep and d>0:d-=2*math.pi
    n=max(3,int(abs(d)*max(rx,ry)/step)); out=[]
    for i in range(1,n+1):
        t=t1+d*i/n; out.append((c*rx*math.cos(t)-s*ry*math.sin(t)+cx,s*rx*math.cos(t)+c*ry*math.sin(t)+cy))
    return out
ARGN=dict(M=2,L=2,H=1,V=1,C=6,A=7,Q=4,S=4,T=2,Z=0)
def subpaths(d,step=.6):
    tok=re.findall(r'[A-Za-z]|-?(?:\d+\.\d*|\.\d+|\d+)',d); i=0; cur=(0,0);start=cur;subs=[];pts=[];cmd=None
    while i<len(tok):
        if tok[i].isalpha(): cmd=tok[i]; i+=1
        up=cmd.upper(); n=ARGN[up]; rel=cmd.islower()
        if up=='Z':
            subs.append((pts,True)); pts=[start]; cur=start; continue
        a=[float(v) for v in tok[i:i+n]]; i+=n; o=cur if rel else (0,0)
        if up=='M':
            if len(pts)>1: subs.append((pts,False))
            cur=(o[0]+a[0],o[1]+a[1]); start=cur; pts=[cur]; cmd='l' if rel else 'L'
        elif up=='L': cur=(o[0]+a[0],o[1]+a[1]); pts.append(cur)
        elif up=='H': cur=(o[0]+a[0],cur[1]); pts.append(cur)
        elif up=='V': cur=(cur[0],o[1]+a[0]); pts.append(cur)
        elif up=='A': p=(o[0]+a[5],o[1]+a[6]); pts+=arc(cur,a[0],a[1],math.radians(a[2]),a[3]!=0,a[4]!=0,p,step); cur=p
        elif up=='Q':
            p=[cur,(o[0]+a[0],o[1]+a[1]),(o[0]+a[2],o[1]+a[3])]
            for t in np.linspace(0,1,12)[1:]: pts.append(tuple((1-t)**2*p[0][m]+2*t*(1-t)*p[1][m]+t*t*p[2][m] for m in(0,1)))
            cur=p[2]
        elif up=='C':
            p=[cur]+[(o[0]+a[k],o[1]+a[k+1]) for k in(0,2,4)]
            for t in np.linspace(0,1,24)[1:]:
                b=[(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3]; pts.append(tuple(sum(b[k]*p[k][m] for k in range(4)) for m in(0,1)))
            cur=p[3]
    if len(pts)>1: subs.append((pts,False))
    return subs
def region(d,step=.6):
    out=None
    for pts,_ in subpaths(d,step):
        if len(pts)<4: continue
        p=sg.Polygon(pts).buffer(0); out=p if out is None else out.symmetric_difference(p)
    return out
def stroke(d,w,cap='round',step=.6,join='round'):
    return unary_union([(sg.LinearRing(p) if closed else sg.LineString(p)).buffer(w/2,cap_style=cap,join_style=join,quad_segs=24) for p,closed in subpaths(d,step)])

def resample(ring,step):
    L=ring.length; n=max(8,int(L/step)); return [ring.interpolate(L*i/n).coords[0] for i in range(n)]
def solid(name,poly,depth,edge,mat,dome=0,z=0,step=.7,scale=U,flip=True,grid=None):
    """Rounded slab from a 2D region in logo units (y down). Front at +z; returns one object with its spine kept in place."""
    polys=list(poly.geoms) if hasattr(poly,'geoms') else [poly]
    V=[];F=[]
    for P in polys:
        if P.area<.05: continue
        verts=[];edges=[]
        for ring in [P.exterior,*P.interiors]:
            q=resample(ring,step); b=len(verts); verts+=q; edges+=[(b+i,b+(i+1)%len(q)) for i in range(len(q))]
        nb=len(verts)
        ks=[1-math.cos(t) for t in np.linspace(0,math.pi/2,8)[1:]]
        for k in ks:
            inner=P.buffer(-edge*k)
            for g in (inner.geoms if hasattr(inner,'geoms') else [inner]):
                if g.is_empty: continue
                for ring in [g.exterior,*g.interiors]: verts+=resample(ring,step)
        core=P.buffer(-edge*1.15)
        if not core.is_empty and (dome or grid):
            gs=grid or 2.2; x0,y0,x1,y1=core.bounds; X,Y=np.meshgrid(np.arange(x0,x1,gs),np.arange(y0,y1,gs)); X=X+(np.arange(X.shape[0])%2)[:,None]*gs/2
            m=shapely.contains_xy(core,X,Y); verts+=list(zip(X[m],Y[m]))
        cv,ce,cf,ov,_,_=delaunay_2d_cdt([Vector(v) for v in verts],edges,[],1,1e-5)
        cv=np.array([tuple(v) for v in cv]); bd=P.boundary
        d=shapely.distance(shapely.points(cv),bd); d[np.array([any(o<nb for o in s) for s in ov])]=0
        t=np.clip(d/edge,0,1); h=edge*np.sqrt(np.clip(1-(1-t)**2,0,1))
        if dome: h=h+dome*membrane(P)(cv)**.72
        b0=len(V); s=-1 if flip else 1
        V+=[(x*scale,s*y*scale,(z+hh-edge)*scale) for (x,y),hh in zip(cv,h)]
        cen=lambda f:np.mean([cv[i] for i in f],0)
        keep=[f for f in cf if P.contains(sg.Point(*cen(f)))]
        for f in keep:
            a,b,c=[cv[i] for i in f[:3]]; area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]); f=list(f)
            if (area*s)<0:f.reverse()
            F.append([b0+i for i in f])
        cnt={}
        for f in keep:
            for i in range(len(f)):
                e=tuple(sorted((f[i],f[(i+1)%len(f)]))); cnt[e]=cnt.get(e,0)+1
        bot={}
        for (i,j),c in cnt.items():
            if c!=1: continue
            for k in(i,j):
                if k not in bot: bot[k]=len(V); V.append((cv[k][0]*scale,s*cv[k][1]*scale,(z-depth)*scale))
            F.append([b0+i,b0+j,bot[j],bot[i]])
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.validate(); me.update()
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me); me.materials.append(mat); bpy.context.collection.objects.link(o); return o

# materials
def principled(name,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for n,v in k.items(): b.inputs[n.replace('_',' ')].default_value=v
    return m,b,m.node_tree
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in c)+(1,)
def oak(scale=1.,offset=(0,0),dark=1.,rot=0):
    m,b,t=principled('oak'); N=t.nodes;L=t.links
    co=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale/2.4,scale/2.4,1); mp.inputs['Location'].default_value=(.5+offset[0],.5+offset[1],0); mp.inputs['Rotation'].default_value=(0,0,rot)
    L.new(co.outputs['Object'],mp.inputs[0])
    def im(f,cs):
        n=N.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(f'{HERE}/{f}',check_existing=True); n.image.colorspace_settings.name=cs; n.extension='MIRROR'; L.new(mp.outputs[0],n.inputs[0]); return n
    c=im('oak.png','sRGB'); r=im('oak_r.png','Non-Color'); h=im('oak_h.png','Non-Color')
    hs=N.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value=dark; hs.inputs['Saturation'].default_value=1.02; L.new(c.outputs[0],hs.inputs['Color']); L.new(hs.outputs[0],b.inputs['Base Color'])
    L.new(r.outputs[0],b.inputs['Roughness'])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.45; bp.inputs['Distance'].default_value=.003; L.new(h.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value=.25; b.inputs['Coat Roughness'].default_value=.22
    return m
def brass(rough=.24,color=(.80,.60,.235,1),brush=(3,260,3)):
    m,b,t=principled('brass',Metallic=1.,Roughness=rough,Base_Color=color); N=t.nodes;L=t.links
    co=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=brush; L.new(co.outputs['Object'],mp.inputs[0])
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=4; n.inputs['Detail'].default_value=5; L.new(mp.outputs[0],n.inputs[0])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.05; bp.inputs['Distance'].default_value=.002; L.new(n.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=2.2; n2.inputs['Detail'].default_value=6; L.new(co.outputs['Object'],n2.inputs[0])
    mr=N.new('ShaderNodeMapRange'); mr.inputs[3].default_value=rough-.05; mr.inputs[4].default_value=rough+.09; L.new(n2.outputs[0],mr.inputs[0]); L.new(mr.outputs[0],b.inputs['Roughness'])
    return m
def lacquer(color='#0f3127',rough=.42,bump=.12,noise=60):
    m,b,t=principled('lacquer',Roughness=rough,Base_Color=srgb(color)); N=t.nodes;L=t.links
    b.inputs['Specular IOR Level'].default_value=.4
    co=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=noise; n.inputs['Detail'].default_value=6; L.new(co.outputs['Object'],n.inputs[0])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.004; L.new(n.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=0
    return s
def area(name,loc,target,size,power,color=(1,.93,.84),shape='DISK',sy=None):
    l=bpy.data.lights.new(name,'AREA'); l.energy=power; l.size=size; l.color=color; l.shape=shape
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new(name,l); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); return o
def look(loc,target,roll=0):
    from mathutils import Matrix
    f=(Vector(target)-Vector(loc)).normalized(); r=f.cross(Vector((0,1,0))).normalized(); u=r.cross(f)
    m=Matrix((r,u,-f)).transposed(); return (m@Matrix.Rotation(roll,3,'Z')).to_euler()
def membrane(P,res=.6):
    # height of a soap film blown out of the outline: smooth, no ridges
    from scipy.sparse import coo_matrix; from scipy.sparse.linalg import spsolve
    x0,y0,x1,y1=P.bounds; xs=np.arange(x0-res,x1+2*res,res); ys=np.arange(y0-res,y1+2*res,res); X,Y=np.meshgrid(xs,ys); m=shapely.contains_xy(P,X,Y)
    idx=-np.ones(m.shape,int); n=m.sum(); idx[m]=np.arange(n); r=[];c=[]
    for a,b in((0,1),(0,-1),(1,0),(-1,0)):
        j=np.roll(idx,(a,b),(0,1))[m]; k=j>=0; r.append(np.arange(n)[k]); c.append(j[k])
    r=np.concatenate(r);c=np.concatenate(c); A=coo_matrix((np.r_[-np.ones(len(r)),4*np.ones(n)],(np.r_[r,np.arange(n)],np.r_[c,np.arange(n)])),(n,n)).tocsc()
    u=np.zeros(m.shape); u[m]=spsolve(A,np.ones(n)); u/=u.max()
    from scipy.ndimage import map_coordinates
    return lambda p:np.clip(map_coordinates(u,[(p[:,1]-ys[0])/res,(p[:,0]-xs[0])/res],order=1),0,1)
def camera(loc,target,lens=70,fstop=None,focus=None,shift=(0,0),roll=0):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.shift_x,c.shift_y=shift; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=look(loc,target,roll); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=focus or (Vector(target)-Vector(loc)).length
    return o
def render(path,w,h,spp,exr=True,threads=0):
    s=bpy.context.scene; c=s.cycles; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    s.render.use_persistent_data=True; s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100
    if threads: s.render.threads_mode='FIXED'; s.render.threads=threads
    s.view_settings.view_transform='Standard' if exr else s.view_settings.view_transform
    s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='16'; s.render.filepath=path; bpy.ops.render.render(write_still=True)
def load(path):
    im=bpy.data.images.load(path); w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h,w,4)[::-1,:,:3]
def tone(x,e=1.):
    x=np.maximum(x*e,0); a=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); a=np.clip(a,0,1); return np.where(a<=.0031308,a*12.92,1.055*a**(1/2.4)-.055)
def save(a,path,e=1.,q=90):
    from PIL import Image; Image.fromarray((tone(a,e)*255+.5).astype(np.uint8)).save(path,quality=q)
