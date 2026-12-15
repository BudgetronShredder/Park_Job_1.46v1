# Park Job: ink-style trees and bushes for the parkland courses (v1.43, Step 2).
# Renders one sheet, sprites-ink/foliage.webp: six 200x340 cells in a row, each a plant standing on the bottom edge
# (base 4 px up), the same frame the game's hand-drawn trees use, so they drop straight in:
#   0 pine A   1 pine B   2 maple A   3 maple B   4 tall fir   5 bush
# The game makes the two hazier distance levels itself. Run:
#   blender --background --factory-startup --python make_foliage.py -- <out_dir>
import math
import os
import random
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
UPP = 10 / 330  # Blender units per sprite pixel: a 330 px tall plant is 10 units

M = {k: toon("fol_" + k, v) for k, v in {
    "dark": "#3b5444", "mid": "#587559", "light": "#8fa27c", "trunk": "#6b4a34", "bark": "#8f6a4a",
    "mdark": "#4f6b4c", "mmid": "#6f8a5c", "mlight": "#93a77a", "bush": "#5d7a52", "bush2": "#7f9668", "berry": "#c66147"}.items()}


def clear():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)


def add(fn, mat, **kw):
    fn(**kw)
    o = bpy.context.active_object
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def jag_ring(o, rnd, depth=0.12, droop=0.10):
    """Make the bottom rim of a cone ragged: alternate verts pulled in and dropped, like fir boughs."""
    zs = [v.co.z for v in o.data.vertices]
    zmin = min(zs)
    ring = [v for v in o.data.vertices if abs(v.co.z - zmin) < 1e-4 and (v.co.x or v.co.y)]
    ring.sort(key=lambda v: math.atan2(v.co.y, v.co.x))
    for i, v in enumerate(ring):
        k = 1 - depth if i % 2 else 1 + depth * 0.3
        v.co.x *= k * (1 + (rnd.random() - .5) * .12)
        v.co.y *= k * (1 + (rnd.random() - .5) * .12)
        v.co.z += (droop if i % 2 else -droop * .4) * (0.7 + rnd.random() * .6)


def conifer(seed, top_px, crown_low_px, max_w_px, tiers, trunk_px):
    """A tiered conifer. Pixel measures are from the top of the 340 px cell, like the game's inkFir()."""
    rnd = random.Random(seed)
    top = (CH - BASE - top_px) * UPP      # height of the tip above the ground
    low = (CH - BASE - crown_low_px) * UPP  # height of the lowest tier
    add(bpy.ops.mesh.primitive_cylinder_add, M["trunk"], vertices=8, radius=trunk_px * UPP, depth=top * .8, location=(0, 0, top * .4))
    for i in range(tiers):
        u = i / (tiers - 1)                       # 0 at the tip, 1 at the bottom tier
        y = top - (top - low) * u
        r = (6 + max_w_px * u ** .85) * UPP
        h = (26 + 24 * u) * UPP
        mat = M["dark"] if i % 3 == 0 else M["mid"] if i % 3 == 1 else M["dark"]
        o = add(bpy.ops.mesh.primitive_cone_add, mat, vertices=14, radius1=r, radius2=0, depth=h, end_fill_type="NOTHING",
                location=((rnd.random() - .5) * .08, (rnd.random() - .5) * .08, y - h * .35))
        o.rotation_euler = ((rnd.random() - .5) * .08, (rnd.random() - .5) * .08, rnd.random() * 6.28)
        jag_ring(o, rnd)
        if u > .15:  # a lighter inner layer on the sunny side
            o2 = add(bpy.ops.mesh.primitive_cone_add, M["light"] if i % 2 else M["mid"], vertices=10, radius1=r * .62, radius2=0, end_fill_type="NOTHING",
                     depth=h * .8, location=(-r * .3, -r * .25, y - h * .25))
            o2.rotation_euler = (0, 0, rnd.random() * 6.28)
            jag_ring(o2, rnd, .16, .06)


def maple(seed, lean):
    rnd = random.Random(seed)
    th = (CH - BASE - 170) * UPP
    t = add(bpy.ops.mesh.primitive_cylinder_add, M["trunk"], vertices=8, radius=6 * UPP, depth=th + 1, location=(0, 0, (th + 1) / 2))
    t.rotation_euler = (0, lean * .05, 0)
    for a, b, c in ((-1.0, 1.5, .8), (1.0, 1.3, -.4), (-.2, 1.9, .2)):  # main limbs
        L = add(bpy.ops.mesh.primitive_cylinder_add, M["trunk"], vertices=6, radius=3 * UPP, depth=1.6,
                location=(a * .45, c * .3, th + .6))
        L.rotation_euler = (c * .5, a * .7, 0)
    cy = (CH - BASE - 128) * UPP
    mats = [M["mdark"], M["mmid"], M["mmid"], M["mlight"]]
    for i in range(36):
        ang, r = rnd.random() * 6.28, math.sqrt(rnd.random())
        x, z = math.cos(ang) * r * 66 * UPP + lean * .25, math.sin(ang) * r * 70 * UPP
        y = (rnd.random() - .5) * 1.2
        rad = (31 - 9 * r) * UPP
        add(bpy.ops.mesh.primitive_ico_sphere_add, mats[(i + (1 if x < 0 else 0)) % 4] if z > -.6 else M["mdark"],
            subdivisions=3, radius=rad, location=(x, y, cy + z))


def bush(seed):
    rnd = random.Random(seed)
    for i in range(14):
        ang = rnd.random() * 6.28
        x, y = math.cos(ang) * rnd.random() * 2.1, math.sin(ang) * rnd.random() * .9
        rad = .55 + rnd.random() * .45
        add(bpy.ops.mesh.primitive_ico_sphere_add, M["bush"] if i % 3 else M["bush2"], subdivisions=2, radius=rad,
            location=(x, y, .35 + rad * .8 + rnd.random() * .5 * (1 - abs(x) / 2.4)))
    for i in range(9):  # a few berries on the sunny side
        add(bpy.ops.mesh.primitive_ico_sphere_add, M["berry"], subdivisions=1, radius=.09,
            location=(-1.4 + rnd.random() * 2.4, -1.15, .7 + rnd.random() * 1.4))


PLANTS = [
    lambda: conifer(1, 6, 262, 70, 12, 7),
    lambda: conifer(7, 14, 268, 62, 11, 7),
    lambda: maple(3, 0),
    lambda: maple(11, 1),
    lambda: conifer(5, 20, 206, 44, 11, 9),
    lambda: bush(4),
]

scene = bpy.context.scene
ink_common.setup_render(scene, size=(CW * SS, CH * SS))
scene.render.film_transparent = True
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
scene.collection.objects.link(cam)
scene.camera = cam
cam.data.type = "ORTHO"
cam.data.ortho_scale = CH * UPP
# straight on, from a little above, like the game's eye line; the frame's bottom sits BASE px under the ground
tilt = math.radians(8)
cz = (CH / 2 - BASE) * UPP
cam.location = Vector((0, -40 * math.cos(tilt), cz + 40 * math.sin(tilt)))
cam.rotation_euler = (math.pi / 2 - tilt, 0, 0)
cam.data.clip_end = 200
CAMD = cam.data
TMP = os.path.join(OUT, "_fol.png")
os.makedirs(OUT, exist_ok=True)
sheet = np.zeros((CH, CW * len(PLANTS), 4), np.float32)
for i, make in enumerate(PLANTS):
    clear()
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(-35))
    scene.collection.objects.link(sun)
    cam = bpy.data.objects.new("cam", CAMD)
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam.location = Vector((0, -40 * math.cos(tilt), cz + 40 * math.sin(tilt)))
    cam.rotation_euler = (math.pi / 2 - tilt, 0, 0)
    make()
    scene.render.filepath = TMP
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(TMP)
    a = np.empty(CW * CH * SS * SS * 4, dtype=np.float32)
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    sheet[:, i * CW:(i + 1) * CW] = ink_common.shrink(a.reshape(CH * SS, CW * SS, 4))
    print("PLANT", i)
os.remove(TMP)
for name, fmt in (("foliage.webp", "WEBP"), ("foliage_preview.png", "PNG")):
    im = bpy.data.images.new(name, sheet.shape[1], sheet.shape[0], alpha=True)
    im.pixels.foreach_set(np.ascontiguousarray(sheet).ravel())
    im.filepath_raw = os.path.join(OUT, name)
    im.file_format = fmt
    im.save()
    bpy.data.images.remove(im)
print("SHEET foliage")
