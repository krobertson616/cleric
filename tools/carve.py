"""Build the carved-stone kit. Run Blender 4.3 in background from the repository root.
blender -b -t 2 --factory-startup --python tools/carve.py -- art/carvings.json
"""
import bpy, math, json, sys, pathlib
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
parts={}
def cut(verts,faces,bevel=.015):
    data=bpy.data.meshes.new('Ashlar')
    data.from_pydata(verts,[],faces)
    data.update()
    ob=bpy.data.objects.new('Cut',data)
    bpy.context.collection.objects.link(ob)
    b=ob.modifiers.new('Chisel','BEVEL')
    b.width=bevel
    b.segments=1
    b.limit_method='ANGLE'
    b.angle_limit=.28
    return ob
def column(profile,sides=12,x=0,y=0):
    vs=[];fs=[]
    for z,r in profile:
        for j in range(sides):
            a=2*pi*(j+.5)/sides
            vs.append((x+r*cos(a),y+r*sin(a),z))
    for i in range(len(profile)-1):
        for j in range(sides):
            a=i*sides+j;b=i*sides+(j+1)%sides
            fs.append([a,b,b+sides,a+sides])
    fs.extend([list(reversed(range(sides))),list(range(len(vs)-sides,len(vs)))])
    return cut(vs,fs,.008)
def collect(name):
    deps=bpy.context.evaluated_depsgraph_get()
    deps.update()
    vs=[];idx=[]
    for ob in bpy.context.scene.objects:
        mesh=ob.evaluated_get(deps).data
        mesh.calc_loop_triangles()
        start=len(vs)//3
        for v in mesh.vertices:
            x,y,z=v.co
            vs.extend(round(q*1000) for q in [x,z,-y])
        for t in mesh.loop_triangles:
            idx.extend(start+i for i in t.vertices)
    parts[name]=[vs,idx]
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
# Clustered shafts with layered capitals and plinths.
column([(0,.446),(.104,.446),(.14,.393),(.19,.393),(.221,.337),(.26,.337)],8)
column([(.25,.329),(.294,.34),(.367,.244),(2.63,.226),(2.742,.34),(2.79,.334)])
for i in range(6):
    a=pi*i/3
    column([(.29,.085),(.372,.079),(.41,.058),(2.635,.058),(2.685,.087),(2.75,.086)],7,.248*sin(a),.248*cos(a))
column([(2.72,.345),(2.79,.37),(2.83,.32),(2.9,.445),(3,.445)],8)
collect('shaft')
# Both halves are arcs of a circle centered on the opposite side of the opening.
for side in [-1,1]:
    for j in range(8):
        vs=[];fs=[]
        outline=[(0,-.147),(.035,-.184),(.052,-.158),(.144,-.158),(.17,-.202),(.21,-.202),(.227,-.14),(.227,.14),(0,.14)]
        for k in range(2):
            a=math.acos(.31/1.31)*((j+.012+k*.976)/8)
            for r,y in outline:
                radius=1.31+r
                vs.append((side*(radius*cos(a)-.31)*(1-(j+k==8)*.13),y,radius*sin(a)))
        n=len(outline)
        for q in range(n):
            i=(q+1)%n;fs.append([q,i,i+n,q+n])
        fs.extend([list(reversed(range(n))),list(range(n,2*n))])
        cut(vs,fs,.007)
# Keystone
v=[(x,y,z) for y in [-.234,.175] for x,z in [(-.054,1.19),(.054,1.19),(.124,1.53),(-.124,1.53)]]
cut(v,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],.014)
for o in bpy.context.scene.objects:
    bpy.context.view_layer.objects.active=o
    o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.object.mode_set(mode='OBJECT')
collect('portal')
pathlib.Path(sys.argv[-1]).write_text(json.dumps(parts,separators=(',',':')))
print([(k,len(a)//3,len(b)//3) for k,(a,b) in parts.items()])
