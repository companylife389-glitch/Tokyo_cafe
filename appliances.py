import bpy,math,random
def lin(h): return tuple((((int(h[i:i+2],16)/255)+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def mat(n,h,r=.45,m=0,e=0):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(h);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if e: b.inputs['Emission Color'].default_value=lin(h);b.inputs['Emission Strength'].default_value=e
    return x
for k in range(6):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;random.seed(k)
    O=mat('o','3A4B38',.35,.3);W=mat('w','B87A4B',.4,.15);C=mat('c','F6F2EB',.3,.6);D=mat('d','0c0f0d',.8);L=mat('l','F6F2EB',e=3);G=mat('g','B87A4B',e=2)
    def done(m,bev):
        o=bpy.context.object;o.data.materials.append(m)
        if bev: md=o.modifiers.new('b','BEVEL');md.width=bev;md.segments=4
        return o
    def box(x,z,w,h,m,y=0,d=1,bev=.08,rot=0):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(0,rot,0));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return done(m,bev)
    def cyl(x,z,r,depth,m,y=0,flat=False):
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=depth,location=(x,y,z),vertices=64,rotation=(0,0,0) if flat else (math.pi/2,0,0));return done(m,.04)
    body=[O,O,O,W,W,O][k]
    # interior cavity: x -3..3, z -3..2.4
    box(0,-.3,6.1,5.5,D,y=.7,d=.2,bev=0)
    for x in(-3.3,3.3): box(x,-.3,.6,5.9,body,d=1.2,bev=.18)
    box(0,2.62,7.2,.5,body,d=1.2);box(0,-3.22,7.2,.5,body,d=1.2)
    box(0,2.32,5.8,.07,G if k in(3,4) else L,y=-.1,d=.1,bev=0)
    for z in(-.35,): box(0,z,6,.09,C if k<3 else W,y=.1,d=.9,bev=.02)
    for x in(-2.99,2.99): box(x,-.3,.05,5.3,G if k in(3,4) else L,y=-.45,d=.05,bev=0)
    if k==0:  # cake case: curved glass crown + fluted wood base
        cyl(0,3.5,1.45,1.1,O);cyl(0,3.5,1.25,1.15,W,y=-.03);cyl(0,3.5,1.0,1.2,O,y=-.06)
        box(0,-4.05,7.2,1.2,O,d=1.1)
        for i in range(27): cyl(-3.38+i*.26,-4.05,.11,1.05,W,y=-.6,flat=True)
    if k==1:  # tall juice cooler
        box(0,3.65,7.2,1.6,O,d=1.2,bev=.35);box(0,3.65,5.6,.95,L,y=-.62,d=.08,bev=.15)
        for x in(-3.35,3.35): cyl(x,-.3,.1,3.2,C,y=-.85,flat=True)
        box(0,-4.1,7.2,1.3,O,d=1.2,bev=.2)
        for i in range(9): box(0,-3.65-i*.12,6,.05,D,y=-.63,d=.05,bev=0)
    if k==2:  # gelato cart with scalloped awning
        for i in range(8):
            m=W if i%2 else C;x=-3.5+i*1.0;box(x,3.75,1.0,1.1,m,y=-.3,d=1.3,bev=.03);cyl(x,3.2,.5,.3,m,y=-.9)
        for x in(-3.3,3.3): cyl(x,3,.08,1,C,flat=True)
        box(0,-4.0,7.4,1.0,W,d=1.3,bev=.3)
        for x in(-2.6,2.6): cyl(x,-4.45,.52,.25,D,y=-.75);cyl(x,-4.45,.2,.3,C,y=-.8)
    if k==3:  # brick dome oven with chimney
        box(.0,4.35,1.1,1.3,W,y=.3,d=.8)
        for ring,(rx,rz,n) in enumerate([(3.55,2.0,19),(2.9,1.45,15),(2.2,.95,11)]):
            for i in range(n):
                a=math.pi*(i+.5)/n;box(math.cos(a)*rx,2.55+math.sin(a)*rz,.52,.42,W if (i+ring)%3 else C if ring==2 else O,y=-.2-ring*.05,d=1,bev=.07,rot=-a+math.pi/2)
        box(0,-4.15,7.4,1.3,W,d=1.1)
        box(0,-4.15,3.6,.95,D,y=-.56,d=.05)
        for i in range(12): cyl(-1.5+(i%6)*.6,-4.35+(i//6)*.4,.2,.3,W,y=-.65);cyl(-1.5+(i%6)*.6,-4.35+(i//6)*.4,.11,.34,C,y=-.66)
    if k==4:  # convection oven with control panel
        box(0,3.55,7.2,1.4,W,d=1.2,bev=.2)
        for x in(-2.7,-1.7,2.7): cyl(x,3.55,.36,.3,C,y=-.7);box(x,3.72,.07,.3,D,y=-.88,d=.05,bev=0)
        box(.55,3.55,2.0,.7,D,y=-.62,d=.05)
        cyl(0,0,0.001,.001,C,y=2)
        o=cyl(0,2.62,.13,6,C,y=-.9,flat=True);o.rotation_euler=(0,math.pi/2,0)
        for x in(-2.9,2.9): box(x,-4.0,.45,1.2,D,y=-.1,d=.5)
        box(0,-3.6,7.2,.3,O,d=1.2)
    if k==5:  # espresso bar
        box(0,3.55,4.6,1.35,W,d=1,bev=.4);box(0,3.6,3.2,.5,C,y=-.52,d=.08)
        for x in(-1.4,0,1.4): cyl(x,2.95,.28,.3,C,y=-.65);box(x,2.72,.14,.45,D,y=-.75,d=.14)
        for i in range(6): cyl(-1.75+i*.7,4.4,.22,.32,C,flat=True)
        cyl(2.7,3.35,.3,1,O,flat=True);cyl(-2.7,3.35,.3,1,O,flat=True)
        box(0,-3.55,7.6,.3,W,y=-.2,d=1.5);box(0,-4.3,7.0,1.2,O,d=1.1)
        for i in range(6): box(-2.75+i*1.1,-4.3,.8,.8,W,y=-.57,d=.08,bev=.1)
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=10
    c=bpy.data.objects.new('c',cam);S.collection.objects.link(c);c.location=(0,-12,0);c.rotation_euler=(math.pi/2,0,0);S.camera=c
    for loc,en,size in [((-6,-7,6),900,4),((7,-6,0),250,5),((0,-4,6),200,2)]:
        l=bpy.data.lights.new('l','AREA');l.energy=en;l.size=size;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc
        o.rotation_euler=(-__import__('mathutils').Vector(loc)).to_track_quat('-Z','Y').to_euler()
    W_=bpy.data.worlds.new('w');S.world=W_;W_.use_nodes=True;W_.node_tree.nodes['Background'].inputs[0].default_value=(.18,.16,.14,1)
    r=S.render;r.engine='CYCLES';S.cycles.samples=48;S.cycles.use_denoising=False;r.resolution_x=800;r.resolution_y=1000;r.film_transparent=True
    S.view_settings.view_transform='Standard';r.filepath=f'//../public/ap{k}.png';bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/ap{k}.blend');r.filepath=f'/home/claude/tokyo-cafe/public/ap{k}.png';bpy.ops.render.render(write_still=True)
