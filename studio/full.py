from cams import *; import sys,time
jobs=[('hero',2400,1350,30,[0,1,2,3,4])]+[(n,1920,1200,24,[0,'T',3]) for n in('software','erp','websites','mobile','games','solve')]
for n,w,h,spp,ls in jobs:
    s=reset()
    if n=='hero': build(); hero_cam()
    else: build_service(n); svc_cam()
    for k in ls+['F']:
        p=f'{HERE}/out/{n}_{k}.exr'
        if os.path.exists(p): continue
        t=time.time()
        if k=='F': o=area('F',FILL[0],(0,0,0),*FILL[1:])
        elif k=='T': o=area('T',(.2,2.9,2.0),(0,0,0),1.6,190,(1,.94,.86))
        else: l,sz,pw,c=LIGHTS[k]; o=area('L',l,(0,0,0),sz,pw,c)
        render(p+'.tmp.exr',w,h,spp); os.rename(p+'.tmp.exr',p); bpy.data.objects.remove(o); print('DONE',n,k,round(time.time()-t),flush=True)
print('ALLDONE',flush=True)
