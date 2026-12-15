# Park Job: the fairway picnic in ink style (v1.43). Renders sprites-ink/picnic.webp, one 200x340 cell in the same frame
# as the trees (the picnic stands on the bottom edge, 4 px up): a checkered blanket seen from a little above, two people
# sitting on it facing each other, a wicker basket between them. The game fades it for distance itself. Run:
#   blender --background --factory-startup --python make_picnic.py -- <out_dir>
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import ink_common  # noqa: E402
from ink_common import SS, toon  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else os.path.join(HERE, "..", "sprites-ink"))
CW, CH, BASE = 200, 340, 4
UPP = 10 / 330
TILT = math.radians(34)

M = {k: toon("pic_" + k, v) for k, v in {
    "cream": "#f1eadb", "check": "#c66147", "orange": "#d07a3a", "sage": "#7f9668", "charcoal": "#3b3a40", "tan": "#b59a74",
    "skin1": "#e0b48c", "skin2": "#8d5a3c", "hair1": "#4d3527", "hair2": "#1f1a18", "straw": "#e2c26a", "wicker": "#a0703c",
    "shoe": "#2b2422", "bottle": "#5f8a4a", "bread": "#d9a85a"}.items()}


def add(fn, mat, rot=None, scale=None, **kw):
    fn(**kw)
    o = bpy.context.active_object
    if rot:
        o.rotation_euler = rot
    if scale:
        o.scale = scale
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def blanket(w=5.0, d=2.6, n=(8, 4)):
    """Checkered blanket on the ground, front edge at y=0."""
    for i in range(n[0]):
        for j in range(n[1]):
            add(bpy.ops.mesh.primitive_plane_add, M["check"] if (i + j) % 2 == 0 else M["cream"], size=1,
                location=(-w / 2 + (i + .5) * w / n[0], (j + .5) * d / n[1], .02), scale=(w / n[0], d / n[1], 1))
    # a thin border so the ink outline traces the whole blanket
    add(bpy.ops.mesh.primitive_cube_add, M["cream"], size=1, location=(0, d / 2, .005), scale=(w + .08, d + .08, .01))


def person(x, face, shirt, pants, skin, hair, hat=False):
    """Sitting on the blanket, legs out toward the middle. face = +1 looks right, -1 looks left."""
    y = 1.4
    add(bpy.ops.mesh.primitive_cube_add, M[pants], size=1, location=(x + face * .55, y, .22), scale=(1.15, .42, .32))  # thighs+shins
    add(bpy.ops.mesh.primitive_cube_add, M["shoe"], size=1, location=(x + face * 1.18, y, .3), scale=(.18, .36, .42))
    t = add(bpy.ops.mesh.primitive_cylinder_add, M[shirt], vertices=10, radius=.36, depth=1.3, location=(x - face * .05, y, 1.0))
    t.rotation_euler = (0, -face * .12, 0)
    for s in (-1, 1):  # arms resting forward
        a = add(bpy.ops.mesh.primitive_cylinder_add, M[shirt], vertices=8, radius=.12, depth=.9, location=(x + face * .22, y + s * .38, .95))
        a.rotation_euler = (0, face * 1.0, 0)
    add(bpy.ops.mesh.primitive_uv_sphere_add, M[skin], segments=16, ring_count=10, radius=.36, location=(x + face * .02, y, 1.95))
    add(bpy.ops.mesh.primitive_uv_sphere_add, M[hair], segments=14, ring_count=8, radius=.37,
        location=(x - face * .08, y + .02, 2.04), scale=(1, 1, .72))
    if hat:
        add(bpy.ops.mesh.primitive_cylinder_add, M["straw"], vertices=20, radius=.62, depth=.06, location=(x, y, 2.22))
        add(bpy.ops.mesh.primitive_cylinder_add, M["straw"], vertices=14, radius=.32, depth=.3, location=(x, y, 2.38))


def basket():
    add(bpy.ops.mesh.primitive_cube_add, M["wicker"], size=1, location=(0, 1.15, .32), scale=(.9, .62, .6))
    h = add(bpy.ops.mesh.primitive_torus_add, M["wicker"], major_radius=.34, minor_radius=.05, location=(0, 1.15, .62))
    h.rotation_euler = (math.pi / 2, 0, 0)
    add(bpy.ops.mesh.primitive_cylinder_add, M["bread"], vertices=10, radius=.13, depth=.7, location=(.18, 1.0, .72),
        rot=(0, math.radians(70), 0))
    add(bpy.ops.mesh.primitive_cylinder_add, M["bottle"], vertices=8, radius=.1, depth=.7, location=(.75, .55, .37))


scene = bpy.context.scene
for o in list(bpy.data.objects):  # the factory scene's cube, light and camera
    bpy.data.objects.remove(o, do_unlink=True)
ink_common.setup_render(scene, size=(CW * SS, CH * SS))
scene.render.film_transparent = True
blanket()
person(-1.75, 1, "orange", "charcoal", "skin1", "hair1")
person(1.75, -1, "sage", "tan", "skin2", "hair2", hat=True)
basket()
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
scene.collection.objects.link(cam)
scene.camera = cam
cam.data.type = "ORTHO"
cam.data.ortho_scale = CH * UPP
cam.data.clip_end = 200
# aim so that the blanket's front edge (y=0, z=0) lands BASE px above the bottom of the frame
centre = Vector((0, math.sin(TILT), math.cos(TILT))) * ((CH / 2 - BASE) * UPP)
d = Vector((0, math.cos(TILT), -math.sin(TILT)))
cam.location = centre - d * 40
cam.rotation_euler = (math.pi / 2 - TILT, 0, 0)
TMP = os.path.join(OUT, "_pic.png")
os.makedirs(OUT, exist_ok=True)
scene.render.filepath = TMP
bpy.ops.render.render(write_still=True)
im = bpy.data.images.load(TMP)
a = np.empty(CW * CH * SS * SS * 4, dtype=np.float32)
im.pixels.foreach_get(a)
bpy.data.images.remove(im)
os.remove(TMP)
cell = ink_common.shrink(a.reshape(CH * SS, CW * SS, 4))
for name, fmt in (("picnic.webp", "WEBP"), ("picnic_preview.png", "PNG")):
    im = bpy.data.images.new(name, CW, CH, alpha=True)
    im.pixels.foreach_set(np.ascontiguousarray(cell).ravel())
    im.filepath_raw = os.path.join(OUT, name)
    im.file_format = fmt
    im.save()
    bpy.data.images.remove(im)
print("SHEET picnic")
