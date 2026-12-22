# Boneka uji jalur Blender ke game: rangka, dua mimik, satu gerak, ekspor GLB. Lihat docs/JALUR-TOKOH.md
# Jalankan: python3 -m venv v && v/bin/pip install bpy && v/bin/python tools/blender/uji/boneka.py
import bpy, math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n,c):
    m=bpy.data.materials.new(n); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1); return m
kulit,baju,mata,mulut=mat('kulit',(.85,.57,.37)),mat('baju',(.33,.32,.43)),mat('mata',(.09,.09,.17)),mat('mulut',(.42,.2,.25))
parts=[]
def bola(loc,sc,m,grp,seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=loc); o=bpy.context.object; o.scale=sc; bpy.ops.object.transform_apply(location=True,scale=True,rotation=False)
    o.data.materials.append(m); g=o.vertex_groups.new(name=grp); g.add(range(len(o.data.vertices)),1,'REPLACE'); bpy.ops.object.shade_smooth(); parts.append(o); return o
bola((0,0,.75),(.26,.2,.42),baju,'badan'); bola((0,0,1.5),(.3,.29,.35),kulit,'kepala')
for s in(-1,1): bola((s*.11,-.27,1.52),(.035,.02,.055),mata,'kepala',16)
for s,n in((-1,'lengan.R'),(1,'lengan.L')): bola((s*.36,0,.85),(.09,.09,.32),baju,n,20)
bola((0,-.275,1.34),(.08,.015,.012),mulut,'kepala',16)
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in parts]; bpy.context.view_layer.objects.active=parts[1]; bpy.ops.object.join(); b=bpy.context.object; b.name='uji'
b.shape_key_add(name='Basis'); k1=b.shape_key_add(name='kedip'); k2=b.shape_key_add(name='senyum')
for i,v in enumerate(b.data.vertices):
    c=v.co
    if c.y<-.24 and abs(c.z-1.52)<.06 and .07<abs(c.x)<.15: k1.data[i].co=Vector((c.x,c.y,1.51+(c.z-1.52)*.12))
    if c.y<-.25 and abs(c.z-1.34)<.02 and abs(c.x)<.085: k2.data[i].co=Vector((c.x*1.3,c.y+.012,c.z+(c.x/.08)**2*.05))
arm=bpy.data.armatures.new('rangka'); a=bpy.data.objects.new('rangka',arm); bpy.context.collection.objects.link(a); bpy.context.view_layer.objects.active=a; bpy.ops.object.mode_set(mode='EDIT')
def tulang(n,h,t,p=None):
    e=arm.edit_bones.new(n); e.head=h; e.tail=t
    if p: e.parent=arm.edit_bones[p]
tulang('badan',(0,0,.35),(0,0,1.15)); tulang('kepala',(0,0,1.15),(0,0,1.8),'badan'); tulang('lengan.L',(.33,0,1.1),(.36,0,.55),'badan'); tulang('lengan.R',(-.33,0,1.1),(-.36,0,.55),'badan')
bpy.ops.object.mode_set(mode='OBJECT'); b.parent=a; b.modifiers.new('r','ARMATURE').object=a
bpy.context.scene.render.fps=12
for f,x in((1,0),(12,2.3),(18,2.0),(24,2.3)):
    p=a.pose.bones['lengan.L']; p.rotation_mode='XYZ'; p.rotation_euler=(0,0,x); p.keyframe_insert('rotation_euler',frame=f)
    h=a.pose.bones['kepala']; h.rotation_mode='XYZ'; h.rotation_euler=(0,0,x*.08); h.keyframe_insert('rotation_euler',frame=f)
bpy.context.scene.frame_end=24
bpy.ops.export_scene.gltf(filepath='uji.glb',export_format='GLB',export_yup=True,export_morph=True,export_skins=True,export_animations=True)
