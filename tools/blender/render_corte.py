# Render con corte horizontal (como W.corteA de la web): borra en memoria las caras por encima de Z_CORTE (no guarda el .blend)
# uso: blender -b hotel_pbr.blend -P render_corte.py -- <salida.png> <z_corte> <cx> <cy> <cz> <dx> <dy> <dz> [muestras] [lente]
import bpy, bmesh, sys
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
OUT, ZC = a[0], float(a[1]); obj = Vector(map(float, a[2:5])); off = Vector(map(float, a[5:8]))
MUESTRAS = int(a[8]) if len(a) > 8 else 96; LENTE = float(a[9]) if len(a) > 9 else 28
sc = bpy.context.scene; sc.cycles.samples = MUESTRAS
for o in bpy.data.objects:
    if o.type != 'MESH' or o.name == 'Suelo': continue
    zs = [v.co.z for v in o.data.vertices]
    if not zs or min(zs) <= ZC <= max(zs) or min(zs) > ZC:
        bm = bmesh.new(); bm.from_mesh(o.data)
        borrar = [f for f in bm.faces if f.calc_center_median().z > ZC]
        if borrar: bmesh.ops.delete(bm, geom=borrar, context='FACES'); bm.to_mesh(o.data)
        bm.free()
for c in [o for o in bpy.data.objects if o.type == 'CAMERA']: bpy.data.objects.remove(c)
cd = bpy.data.cameras.new('Cam'); cd.lens = LENTE; cd.clip_start = 0.05
c = bpy.data.objects.new('Cam', cd); sc.collection.objects.link(c); c.location = obj + off
c.rotation_euler = (obj - c.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = c
sc.render.resolution_x, sc.render.resolution_y = 1600, 900
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True); print('listo', OUT)
