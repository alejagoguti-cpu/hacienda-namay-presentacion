# hotel_pbr.blend → GLB para la web: decimado suave solo en piezas muy densas, sin suelo ni luces
# uso: blender -b hotel_pbr.blend -P exportar_web.py -- <salida.glb> [tope_tris_por_objeto]
import bpy, sys
a = sys.argv[sys.argv.index('--') + 1:]
OUT = a[0]; TOPE = int(a[1]) if len(a) > 1 else 60000
for n in ('Suelo', 'Sol'):
    if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
for c in [o for o in bpy.data.objects if o.type == 'CAMERA']: bpy.data.objects.remove(c)
antes = despues = 0
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    t = len(o.data.polygons); antes += t
    if t > TOPE:
        r = max(0.18, TOPE / t)              # nunca por debajo del 18 %: evita mallas rotas
        m = o.modifiers.new('dec', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.ratio = r; m.use_collapse_triangulate = True
        bpy.context.view_layer.objects.active = o
        with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.modifier_apply(modifier='dec')
    despues += len(o.data.polygons)
    o.hide_render = False; o.hide_set(False)
print('triangulos', antes, '->', despues)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_cameras=False, export_lights=False,
                          export_image_format='JPEG', export_normals=True, export_texcoords=True, export_materials='EXPORT')
print('exportado', OUT)
