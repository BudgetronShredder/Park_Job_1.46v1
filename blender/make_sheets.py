# Park Job: render one golfer's three sprite sheets (g, s, f) plus their disc-colour masks.
# Run: set PARK_LOOK=oregon, then
#   blender --background --factory-startup --python make_sheets.py -- <model.gltf> <out_dir> <n> [cells]
#   n: the look number in the file names (g<n>.webp, g<n>m.png, ...). cells: optional "g:0,5,16" to render a few for checking.
#
# Sheet layout (200x220 cells, 6 per row), as the game reads it:
#   g (game camera, behind):  0-4 X-step wind-up, 5 release, 6-7 follow-through, 8-11 putt,
#                             12-15 cheer (facing us), 16 face portrait, 17 plant with a short reachback (short pulls).
#   s (side view, basket right): 0 stand, 1-2 pull back, 3 push, 4 release, 5 follow-through, 6-9 walk.
#   f (forehand, game camera):   0-2 reach back, 3 pull, 4 release, 5 follow-through.
# g and f are drawn for a left-hander; the game mirrors them for right-handers. Our golfer throws
# right-handed, so those cells are mirrored here. s is never mirrored.
import os
import runpy
import sys

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index("--") + 1:]
OUT_DIR, N = argv[1], argv[2]
ONLY = None
if len(argv) > 3:  # e.g. "g:0,5,16;s:6"
    ONLY = {k: {int(i) for i in v.split(",")} for k, v in (p.split(":") for p in argv[3].split(";"))}
sys.argv = sys.argv[:sys.argv.index("--") + 1] + [argv[0], OUT_DIR, "back", "100"]  # what throw_anim expects

T = runpy.run_path(os.path.join(HERE, "throw_anim.py"), run_name="throw_lib")
g = T["g"]
scene, arm, pb, disc = T["scene"], T["arm"], T["pb"], T["disc"]
aim, turn, reset_pose, grip, roll_hand, curl = g["aim"], g["turn"], g["reset_pose"], g["grip"], g["roll_hand"], g["curl"]
hang_left = T["hang_left"]
UP, FWD = (0, 0, 1), (1, 0, 0)
GW, GH, FOOT_Y = 200, 220, 180  # cell size; the game puts the feet at (100, 180) in each cell


# ---------------------------------------------------------------- poses not in the throw animation (world directions, +Y = target)
def face_target():  # turn from side-on (facing -X) to facing the basket (+Y)
    turn("pelvis", UP, -90)


def putt_legs(bend):
    for s, x in (("r", 0.13), ("l", -0.13)):
        aim("thigh_" + s, (x, 0.35 * bend, -1))
        aim("calf_" + s, (x * 0.8, -0.3 * bend, -1))
        aim("foot_" + s, (x, 1, -0.35))


def putt(stage):
    """0 hold, 1 small pull, 2 full pull, 3 push, 4 release, 5 follow-through."""
    face_target()
    bend = [0.3, 0.6, 1.0, 0.7, 0.3, 0.1][stage]
    putt_legs(bend)
    turn("spine_01", FWD, -[4, 8, 14, 10, 6, 4][stage])  # lean toward the basket
    up, low = [((0.2, 0.35, -1), (-0.25, 1, 0.25)), ((0.2, 0.05, -1), (-0.15, 1, -0.2)),
               ((0.2, -0.3, -1), (-0.05, 0.6, -0.7)), ((0.18, 0.45, -0.9), (-0.05, 1, -0.05)),
               ((0.1, 1, -0.15), (0.0, 1, 0.1)), ((0.08, 1, 0.5), (0.0, 1, 0.75))][stage]
    aim("upperarm_r", up); aim("lowerarm_r", low); aim("hand_r", low); roll_hand(90)


def walk(stage):
    """Walk cycle toward the basket: 0 right foot forward, 1 passing, 2 left foot forward, 3 passing."""
    face_target()
    sw = [1, 0, -1, 0][stage]
    front, back = ("r", "l") if sw >= 0 else ("l", "r")
    if sw:
        aim("thigh_" + front, (0, 0.45, -1)); aim("calf_" + front, (0, 0.1, -1))
        aim("thigh_" + back, (0, -0.35, -1)); aim("calf_" + back, (0, -0.6, -1))
    else:
        plant, lift = ("l", "r") if stage == 1 else ("r", "l")
        aim("thigh_" + plant, (0, 0.05, -1)); aim("calf_" + plant, (0, 0, -1))
        aim("thigh_" + lift, (0, 0.2, -1)); aim("calf_" + lift, (0, -0.75, -0.65))
    for s in "rl":
        aim("foot_" + s, (0, 1, -0.35))
    aim("upperarm_r", (0.15, -0.3 * sw, -1)); aim("lowerarm_r", (0.1, -0.1 * sw + 0.25, -1))  # disc hand swings
    aim("upperarm_l", (-0.15, 0.3 * sw, -1)); aim("lowerarm_l", (-0.1, 0.1 * sw + 0.25, -1))
    aim("hand_r", (0.1, 0.3, -1))


def cheer(stage):
    """Facing the camera (-X), both arms up."""
    spread, bend, knee = [(0.45, 0.0, 0.0), (0.6, 0.1, 0.25), (0.35, 0.45, 0.1), (0.5, 0.0, 0.45)][stage]
    for s, side in (("r", 1), ("l", -1)):
        aim("upperarm_" + s, (-0.15, side * spread, 1))
        aim("lowerarm_" + s, (-0.15 - bend, side * spread * (1 - bend), 1))
        aim("thigh_" + s, (-0.3 * knee, side * 0.08, -1))
        aim("calf_" + s, (0.3 * knee, side * 0.05, -1))
        aim("foot_" + s, (-1, side * 0.15, -0.35))
    turn("Head", (0, 1, 0), [0, -6, 4, 0][stage])


def stand():
    for s, side in (("r", 1), ("l", -1)):
        aim("thigh_" + s, (0, side * 0.08, -1)); aim("calf_" + s, (0, side * 0.04, -1)); aim("foot_" + s, (-1, side * 0.15, -0.35))
        aim("upperarm_" + s, (0, side * 0.22, -1)); aim("lowerarm_" + s, (-0.15, side * 0.15, -1))


def short_reach(_):
    """The plant (0.60 s) with a shorter reachback: for short, accurate throws (g17). Elbow bent, disc at the back hip."""
    T["p4_launch"]()
    aim("upperarm_r", (-0.55, -0.7, -0.35)); aim("lowerarm_r", (0.05, -1, -0.05)); aim("hand_r", (0.05, -1, -0.05))
    g["roll_hand"](90)


def forehand(stage):
    """0-2 reach back, 3 pull, 4 release, 5 follow-through. Chest mostly toward the target."""
    turn("pelvis", UP, -55 - 10 * max(0, stage - 2))
    turn("spine_02", UP, [10, 18, 25, 5, -15, -30][stage])
    aim("thigh_r", (0.25, 0.3, -1)); aim("calf_r", (0.2, 0.05, -1)); aim("foot_r", (0.3, 1, -0.3))
    aim("thigh_l", (-0.15, -0.3, -1)); aim("calf_l", (-0.1, -0.45, -1)); aim("foot_l", (-0.4, 0.9, -0.2))
    up, low = [((0.7, 0.15, -0.7), (0.6, 0.5, -0.3)), ((0.8, -0.15, -0.55), (0.55, 0.2, -0.3)),
               ((0.8, -0.45, -0.4), (0.5, -0.2, -0.2)), ((0.8, 0.25, -0.35), (0.35, 0.9, -0.1)),
               ((0.35, 1, -0.1), (0.2, 1, -0.05)), ((-0.45, 0.9, 0.05), (-0.7, 0.6, 0.1))][stage]
    aim("upperarm_r", up); aim("lowerarm_r", low); aim("hand_r", low); roll_hand(-90)


# ---------------------------------------------------------------- cell list: (sheet, index, how to pose it, camera, disc shown, mirror)
def throw_at(t):
    return ("anim", t)


CELLS = []
for i, t in enumerate([0.0, 0.15, 0.30, 0.45, 0.60, 0.80, 0.88, 1.0]):
    CELLS.append(("g", i, throw_at(t), "back", t < 0.8, True))
for i, st in enumerate([0, 2, 4, 5]):
    CELLS.append(("g", 8 + i, ("putt", st), "back", st < 4, True))
for i in range(4):
    CELLS.append(("g", 12 + i, ("cheer", i), "front", False, False))
CELLS.append(("g", 16, ("stand", 0), "face", False, False))
CELLS.append(("g", 17, ("short", 0), "back", True, True))
for i in range(6):
    CELLS.append(("s", i, ("putt", i), "side", i < 4, False))
for i in range(4):
    CELLS.append(("s", 6 + i, ("walk", i), "side", True, False))
for i in range(6):
    CELLS.append(("f", i, ("forehand", i), "back", i < 4, True))
if ONLY:
    CELLS = [c for c in CELLS if c[1] in ONLY.get(c[0], ())]

ROWS = {"g": 3, "s": 2, "f": 1}


# ---------------------------------------------------------------- cameras: feet at (100,180) of the 200x220 cell
def camera(kind):
    cam = scene.camera
    d = cam.data
    d.type = "ORTHO"
    d.shift_x = d.shift_y = 0
    if kind == "back":  # the game camera, behind the thrower
        cam.location, look, d.ortho_scale = Vector((0.6, -5.0, 2.6)), Vector((0, 0, 0.95)), 2.45
    elif kind == "side":  # from the golfer's right as he faces the basket: basket on the right
        cam.location, look, d.ortho_scale = Vector((5.0, 0, 1.0)), Vector((0, 0, 1.0)), 2.45
    elif kind == "front":  # facing us, for the cheer
        cam.location, look, d.ortho_scale = Vector((-5.0, 0, 1.2)), Vector((0, 0, 1.0)), 2.45
    else:  # face portrait: head and shoulders, head centred near (100, 80)
        head = arm.matrix_world @ pb["Head"].head
        cam.location, look, d.ortho_scale = head + Vector((-5.0, 0, 0)), head, 0.62
    cam.rotation_euler = (look - cam.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()
    if kind == "face":
        d.shift_y = -0.12
        return
    u, v, _ = world_to_camera_view(scene, cam, arm.matrix_world.translation * Vector((1, 1, 0)))
    d.shift_x = (u - 0.5) * GW / GH
    d.shift_y = v - (1 - FOOT_Y / GH)


# ---------------------------------------------------------------- render one cell, colour and disc mask
mask_black = g["toon"]("mask_black", "#000000", rim=False)
import ink_common  # noqa: E402  (on sys.path via golfer_test)
SS = ink_common.SS
mask_red = bpy.data.materials.new("mask_red")
mask_red.use_nodes = True
mn = mask_red.node_tree.nodes
mn.clear()
em = mn.new("ShaderNodeEmission")
em.inputs[0].default_value = (1, 0, 0, 1)
mask_red.node_tree.links.new(em.outputs[0], mn.new("ShaderNodeOutputMaterial").inputs[0])
meshes = [o for o in scene.objects if o.type in ("MESH", "FONT")]
orig = {o.name: [s.material for s in o.material_slots] for o in meshes}
TMP = os.path.join(OUT_DIR, "_cell.png")


def render_rgba(mask):
    for o in meshes:
        for i, s in enumerate(o.material_slots):
            s.material = (mask_red if o == disc else mask_black) if mask else orig[o.name][i]
    scene.render.use_freestyle = not mask
    scene.render.filepath = TMP
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(TMP)
    a = np.empty(GW * GH * SS * SS * 4, dtype=np.float32)
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    return ink_common.shrink(a.reshape(GH * SS, GW * SS, 4))  # rows bottom-up


g["setup_render"](small=SS == 1, size=(GW * SS, GH * SS))
scene.render.film_transparent = True
scene.camera = g["make_camera"]("back", small=True)
os.makedirs(OUT_DIR, exist_ok=True)

sheets = {k: (np.zeros((ROWS[k] * GH, 6 * GW, 4), np.float32), np.zeros((ROWS[k] * GH, 6 * GW, 4), np.float32)) for k in ROWS}


def load_sheet(path, shape):
    """An existing sheet, so rendering a few cells keeps the rest (rows bottom-up, as Blender stores them)."""
    im = bpy.data.images.load(path)
    a = np.empty(shape[0] * shape[1] * 4, np.float32)
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    return a.reshape(shape[0], shape[1], 4)


if ONLY:
    for k in ONLY:
        col_p, msk_p = os.path.join(OUT_DIR, f"{k}{N}.webp"), os.path.join(OUT_DIR, f"{k}{N}m.png")
        if os.path.exists(col_p) and os.path.exists(msk_p):
            sheets[k] = (load_sheet(col_p, sheets[k][0].shape), load_sheet(msk_p, sheets[k][1].shape))
T["key_all"](100, travel=False)
anim_on = True
for sheet, idx, (kind, arg), cam, show_disc, mirror in CELLS:
    if kind == "anim":
        scene.frame_set(round(arg * 100))
    else:
        if anim_on:  # the throw keys would override hand-set poses
            arm.animation_data_clear()
            anim_on = False
        reset_pose()
        {"putt": putt, "walk": walk, "cheer": cheer, "stand": lambda _: stand(), "forehand": forehand, "short": short_reach}[kind](arg)
        if kind in ("putt", "forehand", "short"):
            hang_left()
        if kind in ("cheer", "stand"):
            curl("r", (10, 12, 8), (3, 3, 3)); curl("l", (10, 12, 8), (3, 3, 3))  # open, relaxed hands
        else:
            grip()
    bpy.context.view_layer.update()
    disc.hide_render = not show_disc
    if show_disc:
        disc.matrix_world = g["disc_in_hand"]()
    camera(cam)
    col, msk = render_rgba(False), render_rgba(True)
    if cam != "face":
        col = ink_common.contact_shadow(col, GW / 2, FOOT_Y, 30, 6.5)
    if mirror:
        col, msk = col[:, ::-1], msk[:, ::-1]
    r, c = divmod(idx, 6)
    y0 = (ROWS[sheet] - 1 - r) * GH  # pixel rows are stored bottom-up
    sheets[sheet][0][y0:y0 + GH, c * GW:(c + 1) * GW] = col
    sheets[sheet][1][y0:y0 + GH, c * GW:(c + 1) * GW] = msk
    print("CELL", sheet, idx)

os.remove(TMP)
for k, (col, msk) in sheets.items():
    if ONLY and k not in ONLY:
        continue
    for arr, name, fmt in ((col, f"{k}{N}.webp", "WEBP"), (msk, f"{k}{N}m.png", "PNG"),
                           (col, f"{k}{N}_preview.png", "PNG")):
        h, w = arr.shape[:2]
        im = bpy.data.images.new(name, w, h, alpha=True)
        im.pixels.foreach_set(np.ascontiguousarray(arr).ravel())
        im.filepath_raw = os.path.join(OUT_DIR, name)
        im.file_format = fmt
        im.save()
        bpy.data.images.remove(im)
    print("SHEET", k, N)
