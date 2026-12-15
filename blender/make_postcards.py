# Park Job: one ink-style postcard per course, built from the course's first hole (v1.43).
# The game writes each hole to postcards/data/<id>.json (ground heights and surfaces on an 8 ft grid,
# trees, walls, basket). This builds that hole in 3D and renders it from behind the tee.
# Run: blender --background --factory-startup --python make_postcards.py -- <data_dir> <out_dir> [id,id,...]
# Writes <out_dir>/<id>.webp, 900x600. Units: 1 Blender unit = 10 ft. Game x = right, game z = down the hole.
import json
import math
import os
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import ink_common  # noqa: E402
from ink_common import hexrgb, toon  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:]
DATA, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
ONLY = set(argv[2].split(",")) if len(argv) > 2 else None
F = 0.1  # feet to Blender units
W, H = 900, 600

SURF = {  # grid letters from the game: g rough, f fairway, w water, s sand, r road or path, o out of bounds
    "default": {"g": "#7fb85a", "f": "#9fd06a", "w": "#5fa8d8", "s": "#e8d49a", "r": "#c9b08a", "o": "#5e9a4c"},
    "beach": {"g": "#ecd8a0", "f": "#f2e2b0", "w": "#4fb0d8", "s": "#ecd8a0", "r": "#c9a878", "o": "#3f9fd0"},
    "moon": {"g": "#a9a6b6", "f": "#bdbacb", "w": "#8a8799", "s": "#c6c3d2", "r": "#9895a8", "o": "#7c7990"},
    "ind": {"g": "#8faa70", "f": "#a8bf86", "w": "#5f98c0", "s": "#c9b48a", "r": "#a6a0ae", "o": "#6f8a5a"},
}
SKY = {"default": "#d6e9f2", "beach": "#ffd9b0", "moon": "#1b1d3a", "ind": "#e4e0ea"}


def P(x, z, y):  # game feet to Blender
    return Vector((x * F, z * F, y * F))


def clear():
    for ls in bpy.context.scene.view_layers[0].freestyle_settings.linesets:  # let go of the old noink collection first
        ls.collection = None
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.worlds, bpy.data.linestyles):
        for b in list(coll):
            coll.remove(b)
    for c in list(bpy.data.collections):
        bpy.data.collections.remove(c)


def ground_mat(theme):
    """Flat toon colour taken from the mesh's 'surf' colours, so surfaces blend softly with no grid steps."""
    m = bpy.data.materials.new("ground")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "surf"
    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    s2r = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    cr = ramp.color_ramp
    cr.interpolation = "CONSTANT"
    cr.elements[0].position, cr.elements[0].color = 0.0, (0.8, 0.8, 0.8, 1)
    cr.elements[1].position, cr.elements[1].color = 0.3, (1, 1, 1, 1)
    mul = nt.nodes.new("ShaderNodeMix")
    mul.data_type, mul.blend_type = "RGBA", "MULTIPLY"
    a, b = [i for i in mul.inputs if i.type == "RGBA"][:2]
    mul.inputs[0].default_value = 1.0
    emit = nt.nodes.new("ShaderNodeEmission")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(diff.outputs[0], s2r.inputs[0])
    nt.links.new(s2r.outputs[0], ramp.inputs[0])
    nt.links.new(attr.outputs["Color"], a)
    nt.links.new(ramp.outputs[0], b)
    nt.links.new([o for o in mul.outputs if o.type == "RGBA"][0], emit.inputs[0])
    nt.links.new(emit.outputs[0], out.inputs[0])
    return m


def build_ground(d, theme, noink):
    g = d["grid"]
    nx, nz, st = g["nx"], g["nz"], g["st"]
    verts, faces = [], []
    for j in range(nz):
        for i in range(nx):
            x, z = g["x0"] + i * st, g["z0"] + j * st
            y = g["h"][j * nx + i] - (0.6 if g["t"][j * nx + i] == "w" else 0)  # water sits a touch lower
            verts.append(P(x, z, y))
    for j in range(nz - 1):
        for i in range(nx - 1):
            a = j * nx + i
            faces.append((a, a + 1, a + nx + 1, a + nx))
    me = bpy.data.meshes.new("ground")
    me.from_pydata(verts, [], faces)
    col = me.color_attributes.new("surf", "FLOAT_COLOR", "POINT")
    pal = SURF[theme]
    for k, ch in enumerate(g["t"]):
        col.data[k].color = hexrgb(pal.get(ch, pal["g"]))
    me.materials.append(ground_mat(theme))
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new("ground", me)
    noink.objects.link(ob)
    return ob


# ---------------------------------------------------------------- props (shared meshes, linked copies)
def mesh_from(fn, name):
    fn()
    o = bpy.context.active_object
    me = o.data
    me.name = name
    bpy.data.objects.remove(o, do_unlink=True)
    return me


def joined(name, parts):
    """parts: (add-primitive function, material) pairs. Returns one mesh holding all of them."""
    objs = []
    for fn, mat in parts:
        fn()
        o = bpy.context.active_object
        o.data.materials.append(mat)
        objs.append(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.active_object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me = o.data
    me.name = name
    bpy.data.objects.remove(o, do_unlink=True)
    return me


def props():
    M = {k: toon(k, v) for k, v in {"pine": "#3f7a4e", "pine2": "#4f9058", "leaf": "#5ea84e", "leaf2": "#7cc25a",
                                    "bush": "#6aa856", "trunk": "#7a5634", "palm": "#8a6a44", "frond": "#5cae4e",
                                    "pole": "#c8c4cc", "chain": "#e4e2e8", "tray": "#ffd02a", "band": "#ff3040",
                                    "tee": "#d8d2c4", "blanket": "#e84a4a"}.items()}
    ops = bpy.ops.mesh
    # pine: 3 stacked cones and a trunk, 1 unit = 10 ft tall
    pine = joined("pine", [
        (lambda: ops.primitive_cylinder_add(vertices=8, radius=0.06, depth=0.3, location=(0, 0, 0.15)), M["trunk"]),
        (lambda: ops.primitive_cone_add(vertices=10, radius1=0.42, depth=0.45, location=(0, 0, 0.42)), M["pine"]),
        (lambda: ops.primitive_cone_add(vertices=10, radius1=0.33, depth=0.4, location=(0, 0, 0.65)), M["pine2"]),
        (lambda: ops.primitive_cone_add(vertices=10, radius1=0.22, depth=0.35, location=(0, 0, 0.86)), M["pine"])])
    round_ = joined("round", [
        (lambda: ops.primitive_cylinder_add(vertices=8, radius=0.06, depth=0.45, location=(0, 0, 0.22)), M["trunk"]),
        (lambda: ops.primitive_ico_sphere_add(subdivisions=2, radius=0.3, location=(0, 0, 0.62)), M["leaf"]),
        (lambda: ops.primitive_ico_sphere_add(subdivisions=2, radius=0.22, location=(0.2, 0.05, 0.55)), M["leaf2"]),
        (lambda: ops.primitive_ico_sphere_add(subdivisions=2, radius=0.2, location=(-0.18, -0.05, 0.75)), M["leaf2"])])
    bush = joined("bush", [
        (lambda: ops.primitive_ico_sphere_add(subdivisions=2, radius=0.45, location=(0, 0, 0.3)), M["bush"]),
        (lambda: ops.primitive_ico_sphere_add(subdivisions=2, radius=0.35, location=(0.4, 0.1, 0.25)), M["leaf2"])])
    fr = []
    for k in range(6):
        a = k / 6 * math.tau
        fr.append((lambda a=a: ops.primitive_cone_add(vertices=4, radius1=0.12, depth=0.6, location=(math.cos(a) * 0.28, math.sin(a) * 0.28, 0.92),
                                                       rotation=(math.radians(100), 0, a + math.pi / 2)), M["frond"]))
    palm = joined("palm", [(lambda: ops.primitive_cylinder_add(vertices=8, radius=0.05, depth=0.95, location=(0, 0, 0.47)), M["palm"])] + fr)
    basket = joined("basket", [
        (lambda: ops.primitive_cylinder_add(vertices=10, radius=0.012, depth=0.52, location=(0, 0, 0.26)), M["pole"]),
        (lambda: ops.primitive_cylinder_add(vertices=16, radius=0.11, depth=0.05, location=(0, 0, 0.26)), M["tray"]),
        (lambda: ops.primitive_cone_add(vertices=16, radius1=0.1, radius2=0.03, depth=0.17, location=(0, 0, 0.4)), M["chain"]),
        (lambda: ops.primitive_cylinder_add(vertices=16, radius=0.1, depth=0.03, location=(0, 0, 0.5)), M["band"])])
    tee = joined("tee", [(lambda: ops.primitive_cube_add(size=1, location=(0, 0, 0.01), scale=(0.5, 1.2, 0.03)), M["tee"])])
    blanket = joined("blanket", [(lambda: ops.primitive_cube_add(size=1, location=(0, 0, 0.01), scale=(0.7, 0.5, 0.02)), M["blanket"])])
    return {"pine": pine, "round": round_, "bush": bush, "palm": palm, "basket": basket, "tee": tee, "blanket": blanket}


WALLC = {"ply": "#c89a5a", "cone": "#ff7a1e", "bar": "#2f6fb0", "drift": "#8f7d68", "tower": "#f2ede2", "pier": "#7a5a3e",
         "bank": "#ffd02a", "box": "#c23a30", "wall": "#a9a3b4", "barn": "#b8322a", "fence": "#9a6a3a", "buoy": "#ff5a3a",
         "silo": "#c8c4cc", "rock": "#8a8494", "hay": "#e0c060"}


def place(me, x, z, y, s=1.0, rot=0.0, name="p"):
    o = bpy.data.objects.new(name, me)
    o.location = P(x, z, y)
    o.scale = (s, s, s)
    o.rotation_euler = (0, 0, rot)
    bpy.context.scene.collection.objects.link(o)
    return o


def build(d):
    clear()
    scene = bpy.context.scene
    fl = d["flags"]
    theme = "beach" if fl["beach"] else "moon" if fl["moon"] else "ind" if fl["ind"] else "default"
    noink = bpy.data.collections.new("noink")
    scene.collection.children.link(noink)
    build_ground(d, theme, noink)
    pr = props()
    g = d["grid"]

    def ground_at(x, z):
        i = max(0, min(g["nx"] - 1, round((x - g["x0"]) / g["st"])))
        j = max(0, min(g["nz"] - 1, round((z - g["z0"]) / g["st"])))
        return g["h"][j * g["nx"] + i]

    for x, z, y, s, k, b, f, pic in d["trees"]:
        cx, cz = -d["bx"] * 0.1 - 18, -70 - d["len"] * 0.1
        if math.hypot(x - cx, z - cz) < 75 + d["len"] * 0.12 or z < -15 or (f and z < d["len"] * 0.35 and abs(x) < 90) or (not b and z < 25 and abs(x) < 35):
            continue  # would fill the frame from right beside the camera
        if pic:
            place(pr["blanket"], x, z, y, 1.0, 0.3, "picnic")
        elif b:
            place(pr["bush"], x, z, y, 1.7 * s, x * 0.13, "bush")
        elif f:
            place(pr["pine"], x, z, y, 6.0, x * 0.1, "fir")
        else:
            place(pr["round" if k else "pine"], x, z, y, (3.2 if k else 3.6) * s, (x + z) * 0.17, "tree")
    if fl["beach"]:  # the beach holes have no trees in the game; palms line the sand instead
        for n in range(14):
            side = -1 if n % 2 else 1
            z = -10 + n * (d["len"] + 80) / 14
            x = side * (70 + 35 * ((n * 37) % 5) / 5)
            place(pr["palm"], x, z, ground_at(x, z), 2.6 + (n % 3) * 0.3, n * 0.9, "palm")
    for o in d["walls"]:
        k = o["k"]
        mat = toon("wall_" + k, WALLC.get(k, "#a9a3b4"))
        if k in ("buoy", "silo", "rock", "hay", "cone"):
            bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=max(o["w"], 0.6) * F, depth=o["h"] * F)
        else:
            bpy.ops.mesh.primitive_cube_add(size=2)
            bpy.context.active_object.scale = (o["w"] * F, max(o["d"], 0.4) * F, o["h"] * F / 2)
        w = bpy.context.active_object
        gy = ground_at(o["x"], o["z"])
        w.location = P(o["x"], o["z"], gy + o["b"] + o["h"] / 2)
        w.rotation_euler = (0, 0, o["a"])
        w.data.materials.append(mat)
    place(pr["basket"], d["bx"], d["len"], d["by"], 10.0, 0, "basket")
    place(pr["tee"], 0, 0, ground_at(0, 0), 1.0, 0, "tee")

    ink_common.setup_render(scene, size=(W, H))
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = hexrgb(SKY[theme])
    scene.render.film_transparent = False
    if fl["moon"]:
        scene.render.line_thickness_mode = "ABSOLUTE"
    # camera: raised behind the tee, looking down the hole toward the basket
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam.data.lens = 30
    L = d["len"]
    drop = max(0.0, ground_at(0, 0) - d["by"]) + (25 if sum(t[6] for t in d["trees"]) > 20 else 0)
    eye = P(-d["bx"] * 0.1 - 18, -70 - L * 0.1, ground_at(0, 0) + 55 + L * 0.1 + drop * 2.5)
    look = P(d["bx"] * 0.55, L * 0.62, (ground_at(0, 0) + d["by"]) / 2)
    cam.location = eye
    cam.rotation_euler = (look - eye).to_track_quat("-Z", "Y").to_euler()
    cam.data.clip_end = 500
    out = os.path.join(OUT, d["id"] + ".webp")
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 82
    scene.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print("POSTCARD", d["id"], out)


os.makedirs(OUT, exist_ok=True)
for fn in sorted(os.listdir(DATA)):
    if not fn.endswith(".json"):
        continue
    cid = fn[:-5]
    if ONLY and cid not in ONLY:
        continue
    with open(os.path.join(DATA, fn), encoding="utf-8") as fh:
        build(json.load(fh))
print("DONE")
