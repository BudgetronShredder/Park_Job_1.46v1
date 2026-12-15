# Park Job: build one inked golfer from the Quaternius base body and render one test pose.
# Run: blender --background --factory-startup --python golfer_test.py -- <model.gltf> <out.png> [view]
#   view: "back" (game camera, behind the thrower) or "side"
#
# Blender frame used here: the golfer throws toward +Y (the game's +Z), +X is right, +Z is up.
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Quaternion, Vector

argv = sys.argv[sys.argv.index("--") + 1:]
MODEL, OUT = argv[0], argv[1]
VIEW = argv[2] if len(argv) > 2 else "back"

# ---------------------------------------------------------------- palette (from reference_players.webp)
def hexrgb(h):
    h = h.lstrip("#")
    return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (1,)

# Looks: "reference" is the user's picture; the presets keep their v1.41 outfits in the ink style.
# Pick one with the PARK_LOOK environment variable (default "reference").
LOOKS = {
    "reference": dict(col={"skin": "#d6a27c", "polo": "#5b8f80", "shorts": "#6f6c64", "cap": "#4e7d70",
                           "shoe": "#4a4844", "sole": "#e8e4d8", "disc": "#e2743a", "eye": "#3b2a20"},
                      sleeves="short", legs="shorts", glasses=False, text=None),
    "oregon": dict(col={"skin": "#e0b08c", "polo": "#f2c628", "shorts": "#c9b68c", "cap": "#1f7a3e",
                        "shoe": "#f1efe8", "sole": "#f1efe8", "disc": "#ff3040", "eye": "#2a2420",
                        "text": "#1f7a3e"},
                   sleeves="long", legs="pants", glasses=True, text="OREGON"),
    "sk8r": dict(col={"skin": "#d8a684", "polo": "#c23a2c", "shorts": "#c9b68c", "cap": "#2f6fe0",
                      "shoe": "#2f6fe0", "sole": "#f1efe8", "disc": "#ff3040", "eye": "#2a2420",
                      "tee": "#26232a", "beard": "#5a3a24"},
                 sleeves="long", legs="pants", glasses=True, text=None, plaid=True, open_front=True, beard=True),
    # Ace: use the female base model (Superhero_Female_FullBody.gltf)
    "ace": dict(col={"skin": "#b9805a", "polo": "#e0307a", "shorts": "#2a2f62", "cap": "#2ec4b6",
                     "shoe": "#f1efe8", "sole": "#f1efe8", "disc": "#ff3040", "eye": "#2a2420",
                     "hair": "#9a4626"},
                sleeves="long", legs="pants", glasses=False, text=None, head="visor", hair="ponytail"),
}
LOOK = LOOKS[os.environ.get("PARK_LOOK", "reference")]
COL = LOOK["col"]
PAPER = "#f2efe4"
INK = (0.12, 0.09, 0.07)

# ---------------------------------------------------------------- scene and model
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=MODEL)
scene = bpy.context.scene

arm = next(o for o in scene.objects if o.type == "ARMATURE")
body = next(o for o in scene.objects if o.type == "MESH" and o.name.lower().startswith("superhero"))
for o in list(scene.objects):
    if o.type == "MESH" and not o.material_slots:
        bpy.data.objects.remove(o)  # helper sphere shipped in the file

bones = arm.data.bones


def dominant_bone(mesh_obj):
    """For each vertex, the name of the bone that moves it most."""
    names = {g.index: g.name for g in mesh_obj.vertex_groups}
    out = []
    for v in mesh_obj.data.vertices:
        best = max(v.groups, key=lambda g: g.weight, default=None)
        out.append(names.get(best.group) if best else None)
    return out


def rest_pos(bone_name, end="head"):
    b = bones[bone_name]
    return arm.matrix_world @ (b.head_local if end == "head" else b.tail_local)


# ---------------------------------------------------------------- slim the "Superhero" body to an everyday golfer
def slim_body(obj):
    """Pull the chest, back and arms in, blended by skin weights so there are no seams."""
    names = {g.index: g.name for g in obj.vertex_groups}
    chest_y = rest_pos("spine_03").y
    arm_axis = {s: (rest_pos("upperarm_" + s), rest_pos("hand_" + s)) for s in "lr"}
    for v in obj.data.vertices:
        w = {names[g.group]: g.weight for g in v.groups}
        torso = sum(w.get(n, 0) for n in ("spine_02", "spine_03", "clavicle_l", "clavicle_r"))
        lower = w.get("spine_01", 0) + w.get("pelvis", 0) * 0.5
        neck = w.get("neck_01", 0)
        sx = 1 - 0.27 * torso - 0.10 * lower - 0.10 * neck   # narrower lats and chest
        sy = 1 - 0.18 * torso - 0.06 * lower                 # thinner front to back
        co = v.co
        co.x *= sx
        co.y = chest_y + (co.y - chest_y) * sy
        for s in "lr":
            wa = w.get("upperarm_" + s, 0) + w.get("lowerarm_" + s, 0) * 0.6
            if wa:
                a, b = arm_axis[s]
                d = (b - a).normalized()
                p = a + d * (co - a).dot(d)          # nearest point on the arm's line
                co[:] = p + (co - p) * (1 - 0.22 * wa)  # thinner arms


slim_body(body)


# ---------------------------------------------------------------- toon material: flat colour with one shadow step
def toon(name, hexcol, shadow=0.72, plaid=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    s2r = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    emit = nt.nodes.new("ShaderNodeEmission")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    base = hexrgb(hexcol)
    dark = tuple(c * shadow for c in base[:3]) + (1,)
    cr = ramp.color_ramp
    cr.interpolation = "CONSTANT"
    cr.elements[0].position, cr.elements[0].color = 0.0, dark
    cr.elements[1].position, cr.elements[1].color = 0.35, base
    nt.links.new(diff.outputs[0], s2r.inputs[0])
    nt.links.new(s2r.outputs[0], ramp.inputs[0])
    if plaid:  # flannel: dark bands across and down, crossing into a check
        tc = nt.nodes.new("ShaderNodeTexCoord")
        bands = []
        for d in ("X", "Z"):
            w = nt.nodes.new("ShaderNodeTexWave")
            w.wave_type, w.bands_direction = "BANDS", d
            w.inputs["Scale"].default_value = 7.0
            w.inputs["Distortion"].default_value = 0
            nt.links.new(tc.outputs["Object"], w.inputs["Vector"])
            gt = nt.nodes.new("ShaderNodeMath")
            gt.operation, gt.inputs[1].default_value = "GREATER_THAN", 0.6
            nt.links.new(w.outputs["Fac"], gt.inputs[0])
            bands.append(gt)
        add = nt.nodes.new("ShaderNodeMath")
        add.operation = "ADD"
        nt.links.new(bands[0].outputs[0], add.inputs[0])
        nt.links.new(bands[1].outputs[0], add.inputs[1])
        k = nt.nodes.new("ShaderNodeMath")
        k.operation, k.inputs[1].default_value = "MULTIPLY", 0.45
        nt.links.new(add.outputs[0], k.inputs[0])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
        mix.inputs["B"].default_value = (0.15, 0.08, 0.08, 1)
        nt.links.new(k.outputs[0], mix.inputs["Factor"])
        nt.links.new(ramp.outputs[0], mix.inputs["A"])
        nt.links.new(mix.outputs["Result"], emit.inputs[0])
    else:
        nt.links.new(ramp.outputs[0], emit.inputs[0])
    nt.links.new(emit.outputs[0], out.inputs[0])
    m.diffuse_color = base
    return m


MAT = {k: toon(k, v, plaid=(k == "polo" and LOOK.get("plaid", False))) for k, v in COL.items()}

for o in scene.objects:
    if o.type == "MESH":
        o.data.materials.clear()
        o.data.materials.append(MAT["eye"] if o.name in ("Eyes", "Eyebrows") else MAT["skin"])


# ---------------------------------------------------------------- clothes cut from the body by bone weights
def garment(name, keep, mat, push, extra=None):
    """Copy the body, keep only vertices moved by bones in `keep`, push them out and thicken."""
    g = body.copy()
    g.data = body.data.copy()
    g.name = name
    scene.collection.objects.link(g)
    dom = dominant_bone(g)
    bm = bmesh.new()
    bm.from_mesh(g.data)
    bm.verts.ensure_lookup_table()
    drop = [v for v in bm.verts if not (dom[v.index] in keep or (extra and extra(v, dom[v.index])))]
    bmesh.ops.delete(bm, geom=drop, context="VERTS")
    bm.to_mesh(g.data)
    bm.free()
    g.data.materials.clear()
    g.data.materials.append(mat)
    # Displace (rest shape) -> Armature (pose) -> Solidify (cloth thickness)
    mods = [m for m in g.modifiers]
    for m in mods:
        g.modifiers.remove(m)
    d = g.modifiers.new("push", "DISPLACE")
    d.mid_level, d.strength = 0.0, push
    a = g.modifiers.new("Armature", "ARMATURE")
    a.object = arm
    s = g.modifiers.new("thick", "SOLIDIFY")
    s.thickness, s.offset = 0.006, 1.0
    return g


knee_z = rest_pos("calf_l").z
elbow_l = rest_pos("lowerarm_l")
shoulder_l = rest_pos("upperarm_l")
sleeve_x = shoulder_l.x + (elbow_l.x - shoulder_l.x) * 0.55  # sleeves end a bit past mid upper arm
ankle_z = rest_pos("foot_l").z
LONG = LOOK["sleeves"] == "long"

polo = garment(
    "polo",
    {"spine_01", "spine_02", "spine_03", "clavicle_l", "clavicle_r"},
    MAT["polo"], 0.022,
    extra=lambda v, b: (b in ("upperarm_l", "upperarm_r") and (LONG or abs(v.co.x) < sleeve_x))
    or (LONG and b in ("lowerarm_l", "lowerarm_r"))
    or (b == "pelvis" and v.co.z > rest_pos("spine_01").z - 0.06)
    or (b == "neck_01" and v.co.z < rest_pos("neck_01").z + 0.02),
)
garment(
    "shorts",
    {"pelvis"},
    MAT["shorts"], 0.028,
    extra=lambda v, b: (b in ("thigh_l", "thigh_r") and (LOOK["legs"] == "pants" or v.co.z > knee_z + 0.07))
    or (LOOK["legs"] == "pants" and b in ("calf_l", "calf_r") and v.co.z > ankle_z + 0.05),
)
garment("shoes", {"foot_l", "foot_r", "ball_l", "ball_r", "ball_leaf_l", "ball_leaf_r"}, MAT["shoe"], 0.009)

if LOOK.get("open_front"):  # shirt worn open: a strip of T-shirt shows down the chest
    polo.data.materials.append(MAT["tee"])
    for f in polo.data.polygons:
        c = f.center
        if abs(c.x) < 0.065 and c.y < 0 and c.z > rest_pos("pelvis").z - 0.05:
            f.material_index = 1

if LOOK.get("beard"):  # full beard: the lower front of the head, pushed out a little
    hv = [(v.co, b) for v, b in zip(body.data.vertices, dominant_bone(body)) if b == "Head"]
    hz = [c.z for c, _ in hv]
    mid = (min(hz) + max(hz)) / 2
    lo = min(hz)
    garment("beard", set(), MAT["beard"], 0.007,
            extra=lambda v, b: (b == "Head" and v.co.z < lo + (mid - lo) * 0.62 and v.co.y < 0.03)
            or (b == "neck_01" and v.co.y < 0 and v.co.z > rest_pos("neck_01").z + 0.03))

# ---------------------------------------------------------------- cap, built around the head and tied to the Head bone
head_vs = [body.matrix_world @ v.co for v, b in zip(body.data.vertices, dominant_bone(body)) if b == "Head"]
hlo = Vector((min(p.x for p in head_vs), min(p.y for p in head_vs), min(p.z for p in head_vs)))
hhi = Vector((max(p.x for p in head_vs), max(p.y for p in head_vs), max(p.z for p in head_vs)))
hc = (hlo + hhi) / 2
hw, hd = (hhi.x - hlo.x) / 2, (hhi.y - hlo.y) / 2

VISOR = LOOK.get("head") == "visor"
bm = bmesh.new()
bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=1.0)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.05 or (VISOR and v.co.z > 0.32)], context="VERTS")  # visor: band only
bmesh.ops.scale(bm, vec=(hw * 1.12, hd * 1.12, (hhi.z - hc.z) * 0.95), verts=bm.verts)
brim = bmesh.new()
bmesh.ops.create_circle(brim, cap_ends=True, segments=24, radius=1.0)
bmesh.ops.scale(brim, vec=(hw * 1.0, hd * 0.9, 1), verts=brim.verts)
bmesh.ops.translate(brim, vec=(0, -hd * 0.95, 0.0), verts=brim.verts)  # peak sticks out at the face (-Y)
cap_mesh = bpy.data.meshes.new("cap")
bm.to_mesh(cap_mesh)
bm.free()
brim_mesh = bpy.data.meshes.new("brim")
brim.to_mesh(brim_mesh)
brim.free()
cap_z = hc.z + (hhi.z - hc.z) * 0.18
for nm, me, th in (("cap", cap_mesh, 0.01), ("brim", brim_mesh, 0.012)):
    o = bpy.data.objects.new(nm, me)
    scene.collection.objects.link(o)
    o.location = (hc.x, hc.y + (0.01 if nm == "cap" else 0), cap_z)
    if nm == "brim":
        o.rotation_euler = (math.radians(-12), 0, 0)
    o.data.materials.append(MAT["cap"])
    s = o.modifiers.new("thick", "SOLIDIFY")
    s.thickness = th
    o.parent = arm
    o.parent_type = "BONE"
    o.parent_bone = "Head"
    o.matrix_parent_inverse = (arm.matrix_world @ Matrix.Translation(bones["Head"].tail_local) @ bones["Head"].matrix_local.to_3x3().to_4x4()).inverted()

if LOOK.get("hair"):  # hair over the top and back of the head, and a ponytail
    hb = bmesh.new()
    bmesh.ops.create_uvsphere(hb, u_segments=32, v_segments=16, radius=1.0)
    bmesh.ops.delete(hb, geom=[v for v in hb.verts if v.co.z < -0.1 and not (v.co.y > 0.15 and v.co.z > -0.8)], context="VERTS")
    bmesh.ops.scale(hb, vec=(hw * 1.12, hd * 1.12, (hhi.z - hc.z) * 1.05), verts=hb.verts)
    pt = bmesh.new()
    bmesh.ops.create_uvsphere(pt, u_segments=16, v_segments=10, radius=1.0)
    bmesh.ops.scale(pt, vec=(0.055, 0.06, 0.16), verts=pt.verts)
    for nm, me_bm, loc, rot in (("hair", hb, (hc.x, hc.y + 0.005, hc.z + 0.01), (0, 0, 0)),
                                ("ponytail", pt, (hc.x, hhi.y + 0.045, hc.z - 0.08), (math.radians(-25), 0, 0))):
        me = bpy.data.meshes.new(nm)
        me_bm.to_mesh(me)
        me_bm.free()
        o = bpy.data.objects.new(nm, me)
        scene.collection.objects.link(o)
        o.location, o.rotation_euler = loc, rot
        MAT["hair"] = MAT.get("hair") or toon("hair", COL["hair"])
        o.data.materials.append(MAT["hair"])
        for poly in o.data.polygons:
            poly.use_smooth = True
        o.parent = arm
        o.parent_type = "BONE"
        o.parent_bone = "Head"
        o.matrix_parent_inverse = (arm.matrix_world @ Matrix.Translation(bones["Head"].tail_local) @ bones["Head"].matrix_local.to_3x3().to_4x4()).inverted()

# ---------------------------------------------------------------- small details: no ink outline (they would blot at game size)
NOINK = bpy.data.collections.new("noink")
scene.collection.children.link(NOINK)


def parent_to_bone(o, bone):
    o.parent = arm
    o.parent_type = "BONE"
    o.parent_bone = bone
    o.matrix_parent_inverse = (arm.matrix_world @ Matrix.Translation(bones[bone].tail_local) @ bones[bone].matrix_local.to_3x3().to_4x4()).inverted()


if LOOK["glasses"]:  # round frames in front of the eyes
    eyes = next(o for o in scene.objects if o.name == "Eyes")
    ev = [eyes.matrix_world @ v.co for v in eyes.data.vertices]
    for side in (-1, 1):
        pts = [p for p in ev if p.x * side > 0]
        c = sum(pts, Vector()) / len(pts)
        gm = bmesh.new()
        bmesh.ops.create_circle(gm, segments=20, radius=0.021)
        gme = bpy.data.meshes.new("lens")
        gm.to_mesh(gme)
        gm.free()
        ring = bpy.data.objects.new("glasses", gme)
        NOINK.objects.link(ring)
        ring.location = (c.x, min(p.y for p in pts) - 0.012, c.z)
        ring.rotation_euler = (math.radians(90), 0, 0)
        sk = ring.modifiers.new("frame", "SKIN")
        ring.data.materials.append(MAT["eye"])
        for sv in ring.data.skin_vertices[0].data:
            sv.radius = (0.0028, 0.0028)
        bpy.context.view_layer.update()
        parent_to_bone(ring, "Head")

if LOOK["text"]:  # chest lettering, like the v1.41 sprite
    cu = bpy.data.curves.new("chest", "FONT")
    cu.body = LOOK["text"]
    cu.size = 0.062
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    cu.extrude = 0.002
    tx = bpy.data.objects.new("chest", cu)
    NOINK.objects.link(tx)
    tz = rest_pos("spine_03").z + 0.02
    front = min(v.co.y for v in body.data.vertices if abs(v.co.z - tz) < 0.03 and abs(v.co.x) < 0.06)
    tx.location = (0, front - 0.022 - 0.012, tz)
    tx.rotation_euler = (math.radians(90), 0, 0)
    MAT["text"] = MAT.get("text") or toon("text", COL["text"])
    cu.materials.append(MAT["text"])
    bpy.context.view_layer.update()
    parent_to_bone(tx, "spine_03")

# ---------------------------------------------------------------- disc in the right hand
dm = bmesh.new()
bmesh.ops.create_cone(dm, cap_ends=True, segments=32, radius1=0.105, radius2=0.095, depth=0.02)
disc_mesh = bpy.data.meshes.new("disc")
dm.to_mesh(disc_mesh)
dm.free()
disc = bpy.data.objects.new("disc", disc_mesh)
scene.collection.objects.link(disc)
disc.data.materials.append(MAT["disc"])

# ---------------------------------------------------------------- posing helpers (armature space, rest = T-pose facing -Y)
pb = arm.pose.bones


def M(name):
    return pb[name].matrix.copy()


def set_rot(name, q):
    m = M(name)
    head = m.translation.copy()
    pb[name].matrix = Matrix.Translation(head) @ q.to_matrix().to_4x4() @ Matrix.Translation(-head) @ m
    bpy.context.view_layer.update()


def to_arm(v):
    """World direction -> armature space."""
    return arm.matrix_world.to_3x3().normalized().inverted() @ Vector(v)


def aim(name, direction):
    cur = M(name).col[1].xyz.normalized()
    set_rot(name, cur.rotation_difference(to_arm(direction).normalized()))


def turn(name, axis, deg):
    set_rot(name, Quaternion(to_arm(axis).normalized(), math.radians(deg)))


# Stand the golfer side-on: right shoulder toward the target (+Y), facing -X.
arm.matrix_world = Matrix.Rotation(math.radians(-90), 4, "Z") @ arm.matrix_world  # glTF armatures use quaternion rotation
bpy.context.view_layer.update()


def reset_pose():
    for b in pb:
        b.rotation_mode = "QUATERNION"
        b.rotation_quaternion = (1, 0, 0, 0)
        b.location = (0, 0, 0)
        b.scale = (1, 1, 1)
    bpy.context.view_layer.update()


def roll_hand(deg=90):
    """Roll the throwing hand about its own length so the thumb sits on top of the disc."""
    turn("hand_r", (arm.matrix_world.to_3x3() @ pb["hand_r"].matrix.col[1].xyz), deg)


def launch_pose(hand_roll=90):
    """The launch point, end of X-step phase 3: peak reachback as the right foot plants
    (Ultiworld: plant at the peak, hips closed, look back). +Y is toward the target."""
    turn("pelvis", (0, 0, 1), 20)             # hips and shoulders coil away from the target
    turn("spine_01", (0, 0, 1), 15)
    turn("spine_02", (0, 0, 1), 20)
    aim("thigh_r", (0, 0.38, -1))             # right foot stepping toward the target
    aim("calf_r", (0.02, 0.15, -1))
    aim("foot_r", (-1, 0.3, -0.35))
    aim("thigh_l", (0.1, -0.42, -1))          # left foot crossing behind (the X)
    aim("calf_l", (0.15, -0.55, -1))
    aim("foot_l", (-1, -0.3, -0.2))
    aim("upperarm_r", (-0.35, -1, -0.05))     # throwing arm straight back, away from the target
    aim("lowerarm_r", (-0.3, -1, 0.0))
    aim("hand_r", (-0.3, -1, 0.0))
    roll_hand(hand_roll)
    aim("upperarm_l", (-0.45, 0.35, -1))      # balance arm low and forward
    aim("lowerarm_l", (-0.6, 0.75, -0.3))
    turn("spine_01", (1, 0, 0), 6)            # weight mostly on the back (left) leg
    turn("neck_01", (0, 0, 1), 8)             # "look back": head turns slightly away from the target
    turn("Head", (0, 0, 1), 7)


# Grip: fingers curl under the rim, thumb lies on top. Curl axis is each finger bone's own X axis.
CURL = float(argv[3]) if len(argv) > 3 and VIEW == "hand" else 1.0   # +1 or -1, which way the fingers bend


def curl(side, amounts, thumb):
    for f in ("index", "middle", "ring", "pinky"):
        for i, deg in enumerate(amounts, 1):
            n = f"{f}_0{i}_{side}"
            ax = (arm.matrix_world.to_3x3() @ pb[n].matrix.col[0].xyz).normalized()
            turn(n, ax, deg * CURL)
    for i, deg in enumerate(thumb, 1):
        n = f"thumb_0{i}_{side}"
        ax = (arm.matrix_world.to_3x3() @ pb[n].matrix.col[0].xyz).normalized()
        turn(n, ax, deg * CURL)


def grip():
    curl("r", (55, 70, 45), (10, 15, 10))   # power grip on the disc
    curl("l", (25, 30, 20), (5, 5, 5))      # relaxed balance hand
    bpy.context.view_layer.update()


def disc_in_hand():
    """World matrix for the disc held in the right hand: rim in the fingers, disc past the knuckles."""
    hand_w = arm.matrix_world @ pb["hand_r"].matrix
    return Matrix.Translation(hand_w.translation + hand_w.col[1].xyz.normalized() * 0.16 + Vector((0, 0, -0.005)))


# ---------------------------------------------------------------- render: flat colours, ink lines, cream paper
def setup_render(small=False, size=None):
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x, scene.render.resolution_y = size or ((200, 220) if small else (600, 660))
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Standard"
    world = bpy.data.worlds.new("paper")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = hexrgb(PAPER)
    scene.world = world

    scene.render.use_freestyle = True
    scene.render.line_thickness_mode = "ABSOLUTE"
    fs = scene.view_layers[0].freestyle_settings
    fs.crease_angle = math.radians(125)
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new("ink")
    ls.select_by_visibility = True
    ls.select_by_collection = True
    ls.collection = bpy.data.collections.get("noink")
    ls.collection_negation = "EXCLUSIVE"
    ls.select_silhouette = ls.select_border = ls.select_crease = True
    ls.select_external_contour = True
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new("ink")
    st = ls.linestyle
    st.color = INK
    st.thickness = 1.3 if small else 2.6
    st.caps = "ROUND"
    noise = st.geometry_modifiers.new("sketch", "PERLIN_NOISE_1D")
    noise.frequency, noise.amplitude = 12, (0.35 if small else 0.9)
    cal = st.thickness_modifiers.new("pen", "CALLIGRAPHY")
    cal.thickness_min, cal.thickness_max = (0.7, 1.6) if small else (1.2, 3.4)

    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(-35))
    scene.collection.objects.link(sun)


def make_camera(view, small=False, scale=None, look=(0, 0, 0.95)):
    cam = bpy.data.objects.new("cam_" + view, bpy.data.cameras.new("cam_" + view))
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = scale or (2.0 if small else 2.3)
    look = Vector(look)
    cam.location = Vector((0.6, -5.0, 2.6)) if view == "back" else Vector((5.0, 0.4, 1.4))
    if view == "front":  # side-on from the front, so the chest and off arm show
        cam.location = Vector((-5.0, 0.4, 1.4))
    if view == "hand":  # close-up of the throwing hand, for checking the grip
        look = (arm.matrix_world @ pb["hand_r"].matrix).translation.copy()
        cam.location = look + Vector((1.5, -1.2, 1.2))
        cam.data.ortho_scale = 0.45
    cam.rotation_euler = (look - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(cam)
    scene.camera = cam
    return cam


if __name__ == "__main__":
    SMALL = VIEW.endswith("_small")  # game size: one 200x220 sheet cell
    VIEW = VIEW.replace("_small", "")
    launch_pose(float(argv[4]) if len(argv) > 4 else 90)
    grip()
    disc.matrix_world = disc_in_hand()
    setup_render(SMALL)
    make_camera(VIEW, SMALL)
    scene.render.filepath = OUT
    bpy.ops.render.render(write_still=True)
    print("RENDERED", OUT)
