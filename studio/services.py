from mark import *
RR=lambda x,y,w,h,r:sg.box(x+r,y+r,x+w-r,y+h-r).buffer(r,quad_segs=24)
def halves(body,left=None,right=None,w=7):
    L=sg.box(-50,-50,45,150);Rt=sg.box(51,-50,150,150)
    line=unary_union([body.boundary.buffer(w/2,quad_segs=24)]+([left] if left is not None else [])).intersection(L)
    sol=body.buffer(w/2,quad_segs=24).intersection(Rt)
    if right is not None: sol=sol.difference(right)
    return line,sol
def shapes():
    S={}
    S['software']=(stroke('M34 24 12 48l22 24',8),region('M58 20h10l24 28-24 28H58l18-28z').buffer(2,quad_segs=12))
    S['erp']=(stroke('M45 10 12 26.5 45 43M12 46l33 16.5M12 65l33 16.5',7),region('M53 9 86 25.5 53 42zM53 53 86 36.5V48L53 64.5zM53 74 86 57.5V69L53 85.5z').buffer(1.5,quad_segs=12))
    S['websites']=halves(RR(8,16,80,64,12),stroke('M8 36H88',7,'flat'),unary_union([stroke('M50 36h45',5.5,'flat'),stroke('M58 52h18M58 65h11',6),sg.Point(76,26).buffer(3.4)]))
    S['mobile']=halves(RR(22,6,52,84,12),stroke('M34 76h8',7),stroke('M59 22h6.5M59 35h6.5M59 48h2.5',6))
    g=region('M28 26h40a22 22 0 0 1 21.6 26l-2.6 14a11.5 11.5 0 0 1-20.4 5L60 64H36l-6.6 7A11.5 11.5 0 0 1 9 66L6.4 52A22 22 0 0 1 28 26z')
    S['games']=halves(g,stroke('M27 38v16M19 46h16',7),unary_union([sg.Point(66,52).buffer(4.6),sg.Point(75,41).buffer(4.6)]))
    b=region('M48 8a30 30 0 0 1 18 54c-3 2.5-4 5-4 9H34c0-4-1-6.5-4-9A30 30 0 0 1 48 8z'); foot=stroke('M38 84h20',7)
    l,r=halves(b,None,stroke('M58 26a14 14 0 0 1 6 10',5)); S['solve']=(l.union(foot.intersection(sg.box(0,0,45,99))),r.union(foot.intersection(sg.box(51,0,99,99))))
    from shapely.affinity import translate,scale
    # on the logo's scale, its gap on x = 0, same as the mark
    return {k:tuple(scale(translate(p,-48,-48),1.72,1.72,origin=(0,0)) for p in v) for k,v in S.items()}
WALL=dict(software='#0f3127',erp='#164a3a',websites='#d9d6c4',mobile='#0d2620',games='#54220f',solve='#d3d4bf')
def build_service(name,rings=True):
    line,sol=shapes()[name]; w=WALL[name]; light=name in('websites','solve'); g=lacquer(w,rough=.6 if light else .42,bump=.2 if light else .12)
    a=solid('line',line,20,2.6,oak(offset=(.03,.05),dark=.92 if light else 1),z=20,step=.6); b=solid('solid',sol,20,2.8,brass(),dome=3.2,z=20,step=.6,grid=1.6)
    bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,-.03)); bpy.context.object.data.materials.append(g)
    full=line.union(sol).convex_hull.buffer(-6).buffer(6)
    prev=full.buffer(16,quad_segs=48)
    for i in range(20):
        o=full.buffer(16+i*30+20,quad_segs=48); r=o.difference(full.buffer(16+i*30,quad_segs=48)).intersection(sg.box(-9999,-9999,-5,9999)); solid(f'w{i}',r,6,1.6,g,z=3.2,step=1.5 if i<6 else 3)
    return a,b
