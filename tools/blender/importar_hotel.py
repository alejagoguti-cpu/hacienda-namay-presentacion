# Blender (headless): raw/glb/hotel_full.bin+json (exportador Revit f32+elem) → escena PBR .blend
# uso: blender -b -P importar_hotel.py -- <base_sin_extension> <salida.blend>
import bpy, sys, os, json, re, math
import numpy as np

args = sys.argv[sys.argv.index('--') + 1:]
BASE, OUT = args[0], args[1]
CENTRO = (551.8547, 52.8132, 41.0)          # mismo centro que la web (hotel.glb / namay_modelo)
J = json.load(open(BASE + '.json', encoding='utf-8'))
raw = np.fromfile(BASE + '.bin', dtype=np.uint8)

# ---------- leer bloques: int32 mat, int32 elem, int32 nv, int32 nt, f32 P[nv*3], f32 N[nv*3], f32 UV[nv*2], int32 I[nt*3]
por_mat = {}
o, n = 0, raw.size
while o < n:
    m, el, nv, nt = np.frombuffer(raw, dtype=np.int32, count=4, offset=o); o += 16
    P = np.frombuffer(raw, dtype=np.float32, count=nv * 3, offset=o); o += nv * 12
    N = np.frombuffer(raw, dtype=np.float32, count=nv * 3, offset=o); o += nv * 12
    U = np.frombuffer(raw, dtype=np.float32, count=nv * 2, offset=o); o += nv * 8
    I = np.frombuffer(raw, dtype=np.int32, count=nt * 3, offset=o); o += nt * 12
    por_mat.setdefault(int(m), []).append((P, N, U, I))
print('bloques leidos, materiales:', len(por_mat))

# ---------- índice de texturas (carpetas de Autodesk + de la usuaria)
RAICES = ['C:/Program Files (x86)/Common Files/Autodesk Shared/Materials/Textures', 'C:/Program Files/Common Files/Autodesk Shared/Materials/Textures',
          'C:/Users/aleja/OneDrive/Imágenes', 'C:/Users/aleja/Documents', 'C:/Users/aleja/Downloads', 'C:/Users/aleja/Desktop']
idx = {}
def indexar():
    for r in RAICES:
        for d, ds, fs in os.walk(r):
            ds[:] = [x for x in ds if not re.search(r'node_modules|\.git|AppData', x)]
            if d.count(os.sep) - r.count(os.sep) > 7: ds[:] = []
            for f in fs:
                if re.search(r'\.(jpe?g|png|bmp|tiff?|webp)$', f, re.I): idx.setdefault(f.lower(), os.path.join(d, f))
def resolver(s):
    if not s: return None
    for t in s.split('|'):
        t = t.strip()
        if not t: continue
        if os.path.exists(t): return t
        for r in RAICES[:2]:
            p = os.path.join(r, t)
            if os.path.exists(p): return p
        if not idx: indexar()
        k = os.path.basename(t.replace('\\', '/')).lower()
        if k in idx: return idx[k]
    return None

def a_pies(v, u):
    if v is None: return None
    u = u or ''
    if 'inch' in u: return v / 12
    if 'millimeter' in u: return v / 304.8
    if 'centimeter' in u: return v / 30.48
    if 'meter' in u: return v / 0.3048
    if 'feet' in u: return v
    return v / 12

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]

# ---------- material PBR según el material de Revit
METAL = re.compile(r'acero|metal|alumin|hierro|oro|dorad|lat[oó]n|bronce|cromo|inox', re.I)
VIDRIO = re.compile(r'vidrio|glass|cristal|espejo', re.I)
TELA = re.compile(r'lino|algod|tela|textil|duvet|s[aá]bana|cojin|coj[ií]n|manta|cortina|tapiz', re.I)
AGUA = re.compile(r'agua|water|piscina', re.I)
def material(mi):
    md = J['mats'][mi] if mi < len(J['mats']) else {}
    nom = (md.get('nombre') or 'mat_%d' % mi)[:60]
    mat = bpy.data.materials.new(nom); mat.use_nodes = True
    nt = mat.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED')
    col = lin(md.get('difuso') or md.get('colorMat') or md.get('color') or '#bbbbbb')
    b.inputs['Base Color'].default_value = col
    brillo = md.get('brillo'); rough = 0.6
    if isinstance(brillo, (int, float)): rough = max(0.08, min(0.95, 1 - (brillo / 100 if brillo > 1 else brillo)))
    b.inputs['Roughness'].default_value = rough
    t = md.get('tex'); ruta = resolver(t.get('path')) if t else None
    if ruta:
        img = bpy.data.images.load(ruta, check_existing=True)
        tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img
        nt.links.new(tx.outputs['Color'], b.inputs['Base Color'])
        bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.18; bump.inputs['Distance'].default_value = 0.004
        nt.links.new(tx.outputs['Color'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    if METAL.search(nom): b.inputs['Metallic'].default_value = 1.0; b.inputs['Roughness'].default_value = 0.28
    if TELA.search(nom):
        b.inputs['Roughness'].default_value = 0.92
        try: b.inputs['Sheen Weight'].default_value = 0.5
        except KeyError: pass
    transp = md.get('transp') or 0
    if VIDRIO.search(nom) or transp > 0.4:
        if 'espejo' in nom.lower(): b.inputs['Metallic'].default_value = 1.0; b.inputs['Roughness'].default_value = 0.02
        else:
            b.inputs['Transmission Weight'].default_value = 1.0; b.inputs['Roughness'].default_value = 0.03; b.inputs['IOR'].default_value = 1.45
    if AGUA.search(nom): b.inputs['Transmission Weight'].default_value = 0.9; b.inputs['Roughness'].default_value = 0.02; b.inputs['Base Color'].default_value = [0.2, 0.55, 0.6, 1]
    return mat, t

# ---------- mallas: un objeto por material
col = bpy.data.collections.new('Hotel'); bpy.context.scene.collection.children.link(col)
tris_total = 0
for mi, L in por_mat.items():
    mat, t = material(mi)
    sx = sy = 1.0; ang = 0.0
    if t:
        sx = a_pies(t.get('texture_RealWorldScaleX'), t.get('texture_RealWorldScaleX_u')) or 1.0
        sy = a_pies(t.get('texture_RealWorldScaleY'), t.get('texture_RealWorldScaleY_u')) or sx
        ang = math.radians(t.get('texture_WAngle') or 0)
    P = np.concatenate([x[0] for x in L]).reshape(-1, 3).astype(np.float64)
    N = np.concatenate([x[1] for x in L]).reshape(-1, 3)
    U = np.concatenate([x[2] for x in L]).reshape(-1, 2).astype(np.float64)
    offs = np.cumsum([0] + [len(x[0]) // 3 for x in L[:-1]])
    I = np.concatenate([x[3] + o for x, o in zip(L, offs)]).reshape(-1, 3)
    P -= np.array(CENTRO)
    if ang:
        cu, su = math.cos(ang), math.sin(ang); u2 = U[:, 0] * cu - U[:, 1] * su; U[:, 1] = U[:, 0] * su + U[:, 1] * cu; U[:, 0] = u2
    U[:, 0] /= sx; U[:, 1] = 1 - U[:, 1] / sy
    me = bpy.data.meshes.new(mat.name)
    me.vertices.add(len(P)); me.vertices.foreach_set('co', P.astype(np.float32).ravel())
    nl = I.size
    me.loops.add(nl); me.loops.foreach_set('vertex_index', I.ravel().astype(np.int32))
    me.polygons.add(len(I)); me.polygons.foreach_set('loop_start', np.arange(0, nl, 3, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(len(I), 3, dtype=np.int32))
    uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', U[I.ravel()].astype(np.float32).ravel())
    me.update(calc_edges=True); me.validate(clean_customdata=False)
    me.polygons.foreach_set('use_smooth', np.ones(len(I), dtype=bool))
    try: me.normals_split_custom_set_from_vertices([tuple(v) for v in N])
    except Exception as e: print('normales', mat.name, e)
    me.materials.append(mat)
    ob = bpy.data.objects.new(mat.name, me); col.objects.link(ob)
    tris_total += len(I)
print('objetos', len(col.objects), 'triangulos', tris_total)

# ---------- luz y mundo: cielo físico + sol de tarde (como la web)
sc = bpy.context.scene
w = sc.world or bpy.data.worlds.new('Mundo'); sc.world = w; w.use_nodes = True
wn = w.node_tree; bg = next(x for x in wn.nodes if x.type == 'BACKGROUND')
sky = wn.nodes.new('ShaderNodeTexSky')
try: sky.sky_type = 'NISHITA'
except TypeError: pass
try: sky.sun_elevation = math.radians(32); sky.sun_rotation = math.radians(235)
except Exception: pass
wn.links.new(sky.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.35
sol = bpy.data.lights.new('Sol', 'SUN'); sol.energy = 3.2; sol.angle = math.radians(1.2); sol.color = (1.0, 0.93, 0.82)
so = bpy.data.objects.new('Sol', sol); so.rotation_euler = (math.radians(58), 0, math.radians(235)); sc.collection.objects.link(so)
suelo = bpy.data.meshes.new('Suelo'); suelo.from_pydata([(-200, -200, -0.05), (200, -200, -0.05), (200, 200, -0.05), (-200, 200, -0.05)], [], [(0, 1, 2, 3)])
ms = bpy.data.materials.new('Suelo'); ms.use_nodes = True; next(x for x in ms.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (0.08, 0.12, 0.05, 1); suelo.materials.append(ms)
sc.collection.objects.link(bpy.data.objects.new('Suelo', suelo))
bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True)
print('guardado', OUT)
