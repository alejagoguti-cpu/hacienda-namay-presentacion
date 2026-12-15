import bpy, sys, os
f = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=f)
obs = [o for o in bpy.data.objects if o.type == 'MESH']
tri = 0; mins = [1e9]*3; maxs = [-1e9]*3
grand = []
for o in obs:
    n = sum(len(p.vertices) - 2 for p in o.data.polygons); tri += n
    grand.append((n, o.name))
    for c in o.bound_box:
        w = o.matrix_world @ __import__('mathutils').Vector(c)
        for i in range(3): mins[i] = min(mins[i], w[i]); maxs[i] = max(maxs[i], w[i])
grand.sort(reverse=True)
print('OBJ', len(obs), 'TRI', tri, 'BBOX', [round(x, 2) for x in mins], [round(x, 2) for x in maxs])
print('PESADOS', grand[:15])
imgs = [(i.name, i.filepath, os.path.exists(bpy.path.abspath(i.filepath))) for i in bpy.data.images]
print('IMGS', len(imgs), 'FALTAN', sum(1 for i in imgs if not i[2]))
for i in imgs[:40]: print('  ', i)
print('MATS', len(bpy.data.materials))
