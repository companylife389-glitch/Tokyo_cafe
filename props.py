import bpy,math,bmesh,mathutils
exec(open('/home/claude/tokyo-cafe/blender/appliances.py').read().split('for k in range(6):')[0])
def put(o,m,bev=0,smooth=False):
    o.data.materials.append(m)
    if bev: md=o.modifiers.new('b','BEVEL');md.width=bev;md.segments=5
    if smooth or bev:
        for p in o.data.polygons:p.use_smooth=True
    return o
def box(p,s,m,bev=.1):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return put(o,m,bev)
def ball(p,r,m,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=p,segments=32,ring_count=16);o=bpy.context.object;o.scale=s;return put(o,m,smooth=True)
def cyl(p,r,h,m,r2=None):
    bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,location=p,vertices=32);return put(bpy.context.object,m,.02)
def star(m):
    b=bmesh.new();v=[b.verts.new(((1.6 if i%2==0 else .68)*math.sin(i*math.pi/5),0,(1.6 if i%2==0 else .68)*math.cos(i*math.pi/5))) for i in range(10)]
    r=bmesh.ops.extrude_face_region(b,geom=[b.faces.new(v)]);bmesh.ops.translate(b,vec=(0,.45,0),verts=[x for x in r['geom'] if isinstance(x,bmesh.types.BMVert)])
    me=bpy.data.meshes.new('s');b.to_mesh(me);b.free();o=bpy.data.objects.new('s',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;return put(o,m,.1)
def shoot(name,w,h,scale,elev,look):
    S=bpy.context.scene;c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=scale;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o
    e=math.radians(elev);o.location=(0,-12*math.cos(e),look+12*math.sin(e));o.rotation_euler=(math.pi/2-e,0,0)
    for loc,en,sz in [((-5,-6,7),800,4),((6,-5,2),250,4)]:
        l=bpy.data.lights.new('l','AREA');l.energy=en;l.size=sz;q=bpy.data.objects.new('l',l);S.collection.objects.link(q);q.location=loc;q.rotation_euler=(-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler()
    W_=bpy.data.worlds.new('w');S.world=W_;W_.use_nodes=True;W_.node_tree.nodes['Background'].inputs[0].default_value=(.2,.18,.15,1)
    r=S.render;r.engine='CYCLES';S.cycles.samples=20;S.cycles.use_denoising=False;r.resolution_x=w;r.resolution_y=h;r.film_transparent=True;S.view_settings.view_transform='Standard';r.filepath=f'/home/claude/tokyo-cafe/public/{name}.png';bpy.ops.render.render(write_still=True)
def new():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return mat('o','3A4B38',.85),mat('w','B87A4B',.4,.2),mat('c','F6F2EB',.7),mat('d','0c0f0d',.6),mat('g','B87A4B',e=2.5)
for k in range(7):
    O,W,C,D,G=new()
    box((0,.05,.55),(3.2,1.3,.5),O,.18);box((0,.62,1.25),(3.2,.34,1.4),O,.17)
    for x in(-1.65,1.65):
        box((x,0,.9),(.42,1.45,.95),O,.2)
        for y in(-.55,.55):cyl((x*.95,y,.14),.07,.3,W,.11)
    for x in(-.71,.71):box((x,-.12,.92),(1.38,1.05,.32),O,.14);box((x,.38,1.45),(1.32,.36,.8),O,.18)
    box((-1.05,.1,1.35),(.62,.26,.6),W,.13).rotation_euler=(-.2,.15,0)
    root=bpy.data.objects.new('r',None);bpy.context.collection.objects.link(root)
    for o in list(bpy.context.scene.objects):
        if o!=root:o.parent=root
    root.rotation_euler=(0,0,math.radians(k*30));shoot(f'sf{k}',360,300,4.5,30,.85)
for k in range(7):
    O,W,C,D,G=new()
    if k==0: # lantern
        cyl((0,0,0),.75,1.7,G)
        for i in range(8):a=i*math.pi/4;box((math.cos(a)*.8,math.sin(a)*.8,0),(.1,.1,1.8),W,.03)
        cyl((0,0,1.15),1.0,.6,O,.2);cyl((0,0,-1.1),.45,.45,O,.95);ball((0,0,1.6),.18,W)
    if k==1: # crescent
        a=cyl((0,0,0),1.6,.5,W);a.rotation_euler=(math.pi/2,0,0);b=cyl((.75,0,.45),1.35,1.5,D);b.rotation_euler=(math.pi/2,0,0)
        m=a.modifiers.new('x','BOOLEAN');m.object=b;m.operation='DIFFERENCE';b.hide_render=True
    if k==2: star(W)
    if k==3: ball((0,0,.35),1.05,O,(1,1,1.2));cyl((0,0,-.95),.18,.2,O,.05);box((0,0,-1.4),(.04,.04,.8),C,0)
    if k==4: # sheep
        for p in[(0,0,0),(-.6,0,.1),(.55,0,.05),(-.3,0,.5),(.3,0,.52),(0,0,-.3),(-.55,0,-.25),(.5,0,-.25)]:ball(p,.6,C)
        ball((1.05,-.4,.45),.45,D,(1,1,1.15));ball((.72,-.3,.72),.18,D,(1.8,1,.6));ball((.9,-.8,.55),.08,C);ball((1.2,-.8,.55),.08,C)
        for x in(-.6,-.2,.3,.65):cyl((x,0,-1),.11,.6,D)
    if k==5: cyl((0,0,.9),.35,.55,O);ball((0,0,0),.75,G);box((0,0,1.6),(.08,.08,.9),D,0)
    if k==6: box((0,0,-.3),(2,1.6,1.6),O,.08);box((0,0,.6),(2.15,1.75,.35),O,.08);box((0,0,.1),(.4,1.8,2),W,.04);ball((-.35,0,.95),.35,W,(1.3,.7,.7));ball((.35,0,.95),.35,W,(1.3,.7,.7))
    shoot(f'dc{k}',240,240,3.9,8,0)
