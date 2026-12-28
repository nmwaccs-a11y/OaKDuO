from cams import *; import sys
from PIL import Image
def box(name,size,loc,mat,bev=.01,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=5; o.data.materials.append(mat); o.name=name
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def plank():
    # long grain: the end-grain texture stretched along the board
    m=oak(); mp=[n for n in m.node_tree.nodes if n.type=='MAPPING'][0]; mp.inputs['Scale'].default_value=(.05,.9,1); mp.inputs['Rotation'].default_value=(math.radians(90),0,0); mp.inputs['Location'].default_value=(.45,.30,0); return m
def ledger():
    g=lacquer('#0f3127'); full=sg.Point(0,0).buffer(1,quad_segs=64)
    bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,-.6)); bpy.context.object.data.materials.append(g)
    for r in range(104,560,30): solid(f'w{r}',half(r,20),6,1.6,g,z=-53,step=2)
    box('shelf',(9,.09,1.5),(0,-.685,.1),plank(),.02)
    m,b,t=principled('metal',Metallic=1.,Roughness=.32,Base_Color=(.09,.10,.095,1))
    grp=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(grp)
    W,H=1.92,1.20
    p=RR(-W*50-3,-H*50-3,W*100+6,H*100+6,7); body=solid('body',p,4,1.0,m,z=0); rim=solid('rim',p.buffer(.9).difference(p.buffer(-.1)),3.0,.45,brass(.2),z=-.4)
    s=RR(-W*50,-H*50,W*100,H*100,4.5); me=solid('scr',s,.4,.1,m,z=.25)
    sm,sb,st=principled('screen',Roughness=.12,Base_Color=(0,0,0,1)); im=st.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(f'{HERE}/ledger.png'); im.extension='EXTEND'
    co=st.nodes.new('ShaderNodeTexCoord'); mp=st.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/W,1/H,1); mp.inputs['Location'].default_value=(.5,.5,0); st.links.new(co.outputs['Object'],mp.inputs[0]); st.links.new(mp.outputs[0],im.inputs[0]); st.links.new(im.outputs[0],sb.inputs['Emission Color']); sb.inputs['Emission Strength'].default_value=.62; sb.inputs['Specular IOR Level'].default_value=.0
    me.data.materials.clear(); me.data.materials.append(sm)
    for o in(body,rim,me): o.parent=grp
    grp.rotation_euler=(math.radians(-7),math.radians(-13),0); grp.location=(.05,-.005,.22)
    camera((-1.25,.62,5.6),(.0,-.05,.1),lens=62,fstop=5.6,focus=5.4)
    area('k',(-3.2,2.2,2.8),(0,0,0),1.6,190,(1,.88,.74)); area('r',(3.4,1.6,1.2),(0,0,-.3),1.2,60,(.93,.97,1)); area('t',(-.3,3.4,1.4),(0,-.6,0),1.4,80,(1,.93,.85))
def identity():
    base=lacquer('#0c2a22',.5); bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,-.012)); bpy.context.object.data.materials.append(base)
    # oak slab with its rings, half under the cards
    solid('slab',sg.Point(0,0).buffer(119,quad_segs=96),10,2,oak(),z=6,step=1.2).location=(-.95,-.2,0)
    paper=lambda c:lacquer(c,.78,.35,240); br=principled('foil',Metallic=1.,Roughness=.2,Base_Color=(.80,.60,.235,1))[0]
    def card(loc,rot,col,kind,z):
        grp=bpy.data.objects.new('c',None); bpy.context.collection.objects.link(grp); W,H=170,100
        obs=[solid('p',RR(-W/2,-H/2,W,H,2.2),1.1,.3,paper(col),z=0,step=1)]
        from shapely.affinity import scale,translate
        if kind=='mark':
            for d in('RINGS','LEAF'): obs.append(solid(d,scale(region(const(d),.5),.34,.34,origin=(0,0)),.3,.1,br,z=.07,step=.35))
        else:
            ink=lacquer('#0e2a22',.45,.0) ; f=lambda p,s,x,y:translate(scale(p,s,s,origin=(0,0)),x,y)
            obs+= [solid('R',f(region(const('RINGS'),.5),.19,-46,0),.3,.08,ink,z=.1,step=.25),solid('Lf',f(region(const('LEAF'),.5),.19,-46,0),.3,.08,ink,z=.1,step=.25),solid('W',f(region(const('WORD'),.6),.135,-23,1.4),.3,.08,ink,z=.1,step=.25),solid('T',f(region(const('TECHNOLOGIES'),.6),.135,-23,12.2),.3,.05,ink,z=.08,step=.2)]
        for o in obs:o.parent=grp
        grp.location=(*loc,z*U); grp.rotation_euler=(0,0,math.radians(rot))
    card((-.55,.18),14,'#0e3127','mark',9.6); card((-.52,.16),11.5,'#0e3127','mark',8.3); card((.60,-.52),14,'#efece0','logo',7.0)
    camera((-.5,-2.5,4.6),(.02,-.10,0),lens=60,fstop=4,focus=5.1)
    area('k',(-3.2,2.0,2.2),(0,0,0),1.3,150,(1,.88,.74)); area('r',(3.0,2.2,1.8),(0,0,0),1.2,90,(.95,.98,1)); area('f',(0,3.4,4.5),(0,0,0),3,60,(1,.95,.88))
def seam():
    # the gap of the logo, close enough to touch
    build(); camera((-.92,-1.02,1.55),(.02,.30,.18),lens=58,fstop=1.4,focus=1.86)
    area('k',(-2.6,1.6,1.3),(0,.2,.1),.9,70,(1,.86,.70)); area('r',(2.4,1.7,1.5),(0,.2,.1),1.2,38,(1,.96,.90)); area('f',(-.6,2.8,3.2),(0,0,0),2.6,34,(1,.95,.88))
GREEN=['#1b4d3b','#143f31','#0e3026','#0a241c']
def world(hop=0.,sq=0.):
    # layered relief valley; the moon is the logo's rings
    sky=lacquer('#11382c',.6); bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,-1.2)); bpy.context.object.data.materials.append(sky)
    m,b,t=principled('moon',Roughness=.6,Base_Color=srgb('#f1e7b4')); b.inputs['Emission Color'].default_value=srgb('#f3e2a0'); b.inputs['Emission Strength'].default_value=.9
    C=(55,-30)
    solid('moon',sg.Point(*C).buffer(52,quad_segs=96),4,1.4,m,z=-100,step=1.5)
    for r in(68,90,112,134,156,178): solid('mr',sg.Point(*C).buffer(r+7,quad_segs=96).difference(sg.Point(*C).buffer(r-7,quad_segs=96)),4,1.4,lacquer('#1a4a38',.5),z=-108,step=2)
    hills=[(-78,34,[(-260,20),(-160,-6),(-70,22),(20,34),(110,4),(200,18),(280,-4)]),(-48,48,[(-260,44),(-170,30),(-80,50),(10,56),(90,34),(180,40),(280,20)]),(-14,66,[(-260,58),(-150,72),(-50,58),(40,70),(130,58),(280,64)])]
    from scipy.interpolate import CubicSpline
    for i,(z,_,pts) in enumerate(hills):
        x=np.linspace(-260,280,160); y=CubicSpline(*zip(*pts))(x); solid(f'h{i}',sg.Polygon([*zip(x,y),(280,220),(-260,220)]),14,2.4,lacquer(GREEN[i],.55),z=z,step=2.5)
    from shapely.affinity import scale,translate
    crown=region('M-46 -52a24 24 0 0 1 8 -44a32 32 0 0 1 50 -22a28 28 0 0 1 42 20a25 25 0 0 1 2 48a20 20 0 0 1 -34 8a24 24 0 0 1 -38 0a20 20 0 0 1 -30 -10z'); trunk=region('M-8 4C-4 -20 -6 -34 -14 -56L-6 -58L2 -42L14 -62L21 -57C10 -38 8 -20 13 4z')
    for (x,y,s,z,c) in((-118,58,.62,-40,'#1d4d38'),(150,62,1.15,-8,'#1c4a36'),(-28,58,.36,-66,'#1a4535')):
        solid('tr',translate(scale(trunk,s,s,origin=(0,0)),x,y),8*s,2*s,oak(scale=1.5),z=z,step=.8); solid('cr',translate(scale(crown,s,s,origin=(0,0)),x,y),16*s,5*s,lacquer(c,.5),dome=7*s,z=z+9*s,step=.8)
    # the acorn, turned from oak, with a brass stem
    grp=bpy.data.objects.new('a',None); bpy.context.collection.objects.link(grp)
    def lathe(prof,mat,name):
        n=64; V=[];F=[]
        for r,y in prof: V+=[(r*math.cos(a)*U,y*U,r*math.sin(a)*U) for a in np.linspace(0,2*math.pi,n,endpoint=False)]
        for i in range(len(prof)-1): F+=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for j in range(n)]
        me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.polygons.foreach_set('use_smooth',[True]*len(F)); o=bpy.data.objects.new(name,me); me.materials.append(mat); bpy.context.collection.objects.link(o); o.parent=grp
        import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return o
    body=[(.01,-31)]+[(21*math.sin(t)**.8 if t<1.57 else 21,-31+33*(1-math.cos(t))) for t in np.linspace(.06,1.57,26)]+[(20,6)]
    lathe(body,oak(scale=2.6,offset=(.12,.2),dark=1.15),'nut')
    cap=[(20,1),(24.5,1.5),(25.5,4),(24.5,9),(21,15),(15,20),(7,22.6),(.01,23)]; cm=lacquer('#18483a',.5,.9,14); lathe(cap,cm,'cap')
    lathe([(2.4,21),(2.2,27),(2.6,31),(.01,31.6)],brass(.2),'stem')
    ink=principled('ink',Roughness=.15,Base_Color=(.004,.012,.009,1))[0]
    for x in(-7.2,7.2):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.038,location=(x*U,-6*U,19.0*U)); o=bpy.context.object; o.scale.z=.5; o.data.materials.append(ink); o.parent=grp; o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    sm=solid('smile',stroke('M-4.5 13q4.5 5 9 0'.replace('q4.5 5 9 0','C-3 16.5 3 16.5 4.5 13'),1.5),1,.4,ink,z=20.6,step=.3); sm.parent=grp; sm.location=(0,.0,0)
    for x in(-6,6): 
        bpy.ops.mesh.primitive_cylinder_add(radius=.018,depth=.12,location=(x*U,-33*U,2*U),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(brass(.25)); bpy.context.object.parent=grp
    grp.location=(-.30,-.365+hop,.16); grp.scale=(1.12*(1+sq*.6),1.12*(1-sq),1.12*(1+sq*.6))
    camera((-.35,.16,5.2),(.02,-.03,-.35),lens=62,fstop=4,focus=5.1)
    area('k',(-2.8,2.4,2.6),(0,0,0),1.4,150,(1,.90,.76)); area('r',(2.8,1.2,1.4),(0,0,-.4),1.2,70,(.9,.97,1)); area('f',(.5,2.2,4.5),(0,0,0),3,35,(1,.95,.88))
    return grp
if __name__=='__main__':
    n,w,h,spp=sys.argv[1],*map(int,sys.argv[2:5]); reset(); globals()[n](); render(f'{HERE}/out/w_{n}.exr',w,h,spp); save(load(f'{HERE}/out/w_{n}.exr'),f'{HERE}/out/w_{n}.png')
