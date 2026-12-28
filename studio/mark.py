from lib import *
def half(r,w):
    ring=sg.Point(0,0).buffer(r+w/2,quad_segs=96).difference(sg.Point(0,0).buffer(r-w/2,quad_segs=96)); return ring.intersection(sg.box(-9999,-9999,-5,9999))
def build(leafmat=None,ringmat=None,wall=True):
    ringmat=ringmat or oak(); leafmat=leafmat or brass(); g=lacquer()
    R=region(const('RINGS'),.5); P=sorted(R.geoms,key=lambda p:p.area)
    inner=solid('inner',P[0],22,2.2,ringmat,z=22,step=.6); outer=solid('outer',P[1],22,2.2,ringmat,z=22,step=.6)
    leaf=solid('leaf',region(const('LEAF'),.5),20,3.2,leafmat,dome=5,z=20,step=.6,grid=1.6)
    if wall:
        bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,-.03)); bpy.context.object.data.materials.append(g)
        for i,r in enumerate(range(104,700,30)): solid(f'w{r}',half(r,20),6,1.6,g,z=3.2,step=1.5 if r<300 else 3)
    return inner,outer,leaf
LIGHTS=[((-3.4,.5,1.5),1.3,150,(1,.86,.70)),((-1.5,2.6,2.0),1.2,120,(1,.92,.82)),((1.5,2.5,1.9),1.2,120,(1,.95,.88)),((3.5,.2,1.5),1.3,150,(.93,.97,1)),((.3,-2.8,1.7),1.2,110,(1,.88,.74))]
