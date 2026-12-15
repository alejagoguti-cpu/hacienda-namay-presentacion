# Render de prueba Cycles del .blend del hotel (vista aérea igual a la de la web)
# uso: blender -b <hotel.blend> -P render_prueba.py -- <salida.png> [muestras] [ancho]
import bpy, sys, math
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
OUT = args[0]; MUESTRAS = int(args[1]) if len(args) > 1 else 64; ANCHO = int(args[2]) if len(args) > 2 else 1600
sc = bpy.context.scene
try: sc.render.engine = 'CYCLES'
except TypeError as e: print(e)
prefs = bpy.context.preferences.addons['cycles'].preferences
for tipo in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = tipo; prefs.get_devices()
        for d in prefs.devices: d.use = d.type != 'CPU'
        sc.cycles.device = 'GPU'; print('GPU', tipo); break
    except Exception as e: print('sin', tipo, e)
sc.cycles.samples = MUESTRAS; sc.cycles.use_denoising = True
sc.render.resolution_x = ANCHO; sc.render.resolution_y = int(ANCHO * 9 / 16); sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except TypeError: pass
# cámara: az/el/d como W.ir de la web → coordenadas Blender (x, -z_web, y_web)
def cam_web(az, el, d, tx=0, tz=0, ty=0, lente=35):
    a, e = math.radians(az), math.radians(el)
    xw, yw, zw = tx + math.sin(a) * math.cos(e) * d, ty + math.sin(e) * d, tz + math.cos(a) * math.cos(e) * d
    pos, obj = Vector((xw, -zw, yw)), Vector((tx, -tz, ty))
    cd = bpy.data.cameras.new('Cam'); cd.lens = lente; cd.clip_end = 5000
    c = bpy.data.objects.new('Cam', cd); sc.collection.objects.link(c); c.location = pos
    c.rotation_euler = (obj - pos).to_track_quat('-Z', 'Y').to_euler(); sc.camera = c
cam_web(200, 52, 150, tx=-6, tz=6)
sc.render.filepath = OUT; sc.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
print('render', OUT)
