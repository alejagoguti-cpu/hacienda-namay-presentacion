import bpy, sys
f = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=f)
obs=[o for o in bpy.data.objects if o.type=='MESH']
print('UV', sum(1 for o in obs if o.data.uv_layers), 'of', len(obs), 'slots', sum(len(o.material_slots) for o in obs))
