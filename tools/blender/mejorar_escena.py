# Ajusta luz/cubierta del .blend y renderiza 2 vistas: conjunto y habitación familiar sin cubiertas
# uso: blender -b hotel_pbr.blend -P mejorar_escena.py -- <carpeta_salida> [muestras]
import bpy, sys, math, re, os
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
OUTD = args[0]; MUESTRAS = int(args[1]) if len(args) > 1 else 64
sc = bpy.context.scene
# ---- GPU
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type != 'CPU'
sc.cycles.device = 'GPU'; sc.cycles.samples = MUESTRAS; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except TypeError: pass
sc.view_settings.exposure = -0.35
# ---- mundo: HDRI de cielo (lib del salón VIP) + sol cálido
HDR = 'C:/Users/aleja/Documents/hlf-salon-vip/lib/sky.hdr'
w = sc.world; nt = w.node_tree
for n in list(nt.nodes):
    if n.type == 'TEX_SKY': nt.nodes.remove(n)
bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(HDR)
nt.links.new(env.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.9
sol = bpy.data.objects['Sol']; sol.data.energy = 4.5; sol.data.angle = math.radians(0.8); sol.rotation_euler = (math.radians(55), 0, math.radians(230))
# ---- suelo: tierra/pasto oscuro (en la web lo reemplaza la fotogrametría)
ms = bpy.data.materials['Suelo']; b = next(n for n in ms.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
b.inputs['Base Color'].default_value = (0.045, 0.06, 0.03, 1); b.inputs['Roughness'].default_value = 0.95
# ---- cubierta: lámina metálica roja ondulada (relieve procedural, pintura semimetálica)
for m in bpy.data.materials:
    if re.search(r'l[aá]mina met', m.name, re.I):
        t = m.node_tree; pb = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
        pb.inputs['Metallic'].default_value = 0.55; pb.inputs['Roughness'].default_value = 0.38
        pb.inputs['Base Color'].default_value = (0.42, 0.07, 0.05, 1)
        tc = t.nodes.new('ShaderNodeTexCoord'); wv = t.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'
        wv.inputs['Scale'].default_value = 1.0; wv.inputs['Distortion'].default_value = 0
        mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (13.0, 13.0, 13.0)   # ~7.6 cm entre ondas
        t.links.new(tc.outputs['Object'], mp.inputs['Vector']); t.links.new(mp.outputs['Vector'], wv.inputs['Vector'])
        bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.6; bu.inputs['Distance'].default_value = 0.02
        t.links.new(wv.outputs['Fac'], bu.inputs['Height']); t.links.new(bu.outputs['Normal'], pb.inputs['Normal'])
bpy.ops.wm.save_mainfile()

def camara(pos, obj, lente=32):
    cd = bpy.data.cameras.new('Cam'); cd.lens = lente; cd.clip_start = 0.05; cd.clip_end = 5000
    c = bpy.data.objects.new('Cam', cd); sc.collection.objects.link(c); c.location = Vector(pos)
    c.rotation_euler = (Vector(obj) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = c
sc.render.resolution_x, sc.render.resolution_y = 1600, 900
# 1) conjunto
camara((-55, 95, 70), (-6, -2, 0), 30)
sc.render.filepath = os.path.join(OUTD, 'v2_conjunto.png'); bpy.ops.render.render(write_still=True)
# 2) habitación familiar (hab 05: web (-10.96, 2.94, 14.03) → blender (-10.96, -14.03, 2.94)) sin cubiertas ni cielo raso
TECHO = re.compile(r'l[aá]mina met|cielo raso|fondo techo|techo|cubierta|estructura cubierta', re.I)
for o in bpy.data.objects:
    if o.type == 'MESH' and o.active_material and TECHO.search(o.active_material.name): o.hide_render = True
hab = Vector((-10.96, -14.03, 2.94))
camara(hab + Vector((7, 9, 11)), hab + Vector((0, 0, 0.6)), 28)
sc.render.filepath = os.path.join(OUTD, 'v2_habitacion.png'); bpy.ops.render.render(write_still=True)
print('listo')
