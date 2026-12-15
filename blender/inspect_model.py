# Inspect a Quaternius base character: import it, print its bones and size,
# and render a quick ink-line test picture.
# Run: blender --background --factory-startup --python inspect_model.py -- <model.gltf> <out.png>
import sys
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
model, out = argv[0], argv[1]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=model)

arm = next(o for o in bpy.context.scene.objects if o.type == "ARMATURE")
meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.material_slots]
for o in bpy.context.scene.objects:
    if o.type == "MESH" and not o.material_slots:
        o.hide_render = True  # helper sphere shipped in the file
print("ARMATURE", arm.name, "bones", len(arm.data.bones))
print("BONES", [b.name for b in arm.data.bones])
print("MESHES", [(m.name, len(m.data.vertices), [s.material.name for s in m.material_slots if s.material]) for m in meshes])

# Overall size in Blender units (metres)
pts = [m.matrix_world @ Vector(c) for m in meshes for c in m.bound_box]
lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
print("BOUNDS", tuple(round(v, 3) for v in lo), tuple(round(v, 3) for v in hi))

# Flat grey material on everything so only the shape and ink lines show
mat = bpy.data.materials.new("flat")
mat.diffuse_color = (0.8, 0.8, 0.78, 1)
for m in meshes:
    m.data.materials.clear()
    m.data.materials.append(mat)

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x, scene.render.resolution_y = 600, 660
scene.render.film_transparent = False
scene.render.use_freestyle = True
scene.view_settings.view_transform = "Standard"
world = bpy.data.worlds.new("w"); world.color = (0.95, 0.93, 0.87); scene.world = world
fs = scene.view_layers[0].freestyle_settings
ls = fs.linesets[0] if fs.linesets else fs.linesets.new("ink")
if ls.linestyle is None:
    ls.linestyle = bpy.data.linestyles.new("ink")
ls.linestyle.color = (0.1, 0.08, 0.06); ls.linestyle.thickness = 2.0

sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.rotation_euler = (0.8, 0.2, 0.6); scene.collection.objects.link(sun)

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
cam.data.type = "ORTHO"
h = hi.z - lo.z
cam.data.ortho_scale = h * 1.1
cx, cz = (lo.x + hi.x) / 2, (lo.z + hi.z) / 2
cam.location = (cx + 3.0, lo.y - 6.0, cz)   # three-quarter front view
direction = Vector((cx, (lo.y + hi.y) / 2, cz)) - cam.location
cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
scene.collection.objects.link(cam); scene.camera = cam

scene.render.filepath = out
bpy.ops.render.render(write_still=True)
print("RENDERED", out)
