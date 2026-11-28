# Dijalankan oleh Blender: blender -b --python mesh_to_blend.py -- <src> <dst.blend>
import os
import sys
import bpy

src, dst = sys.argv[sys.argv.index("--") + 1:][:2]
ext = os.path.splitext(src)[1].lower()

bpy.ops.wm.read_factory_settings(use_empty=True)

if ext in (".glb", ".gltf"):
    bpy.ops.import_scene.gltf(filepath=src)
elif ext == ".obj":
    if hasattr(bpy.ops.wm, "obj_import"):   # Blender 3.2+
        bpy.ops.wm.obj_import(filepath=src)
    else:
        bpy.ops.import_scene.obj(filepath=src)
else:
    raise SystemExit(f"Format tidak didukung: {ext}")

try:
    bpy.ops.file.pack_all()                 # sematkan texture ke dalam .blend
except RuntimeError:
    pass

bpy.ops.wm.save_as_mainfile(filepath=dst)
print(f"Tersimpan: {dst}")
