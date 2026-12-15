# Park Job: Hoss's ink sprite sheet, laid out like the v1.41 kC0.webp so the game code stays as it is.
# Run: blender --background --factory-startup --python make_hoss_sheet.py -- <Husky.gltf> <out_dir> [frames e.g. "0,10,20"]
# Writes kC0.webp (1140x850: 6 x 5 cells of 190x170), kC0m.png (disc mask) and kC0_preview.png.
# Cells: 0-5 run, 6-9 sniff, 10-13 sit facing us with a disc in the mouth, 14-19 run with the disc,
#        20-21 sit seen from behind, 22-23 sit side-on, 24-25 stand. Side views face right.
# Feet sit at (95,131) of a cell, (95,128) for the back views, as cadM() in avatar.js expects.
import math
import os
import runpy
import sys

import bmesh
import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index("--") + 1:]
OUT_DIR = argv[1]
ONLY = {int(x) for x in argv[2].split(",")} if len(argv) > 2 else None

P = runpy.run_path(os.path.join(HERE, "hoss_poses.py"), run_name="hoss_sheet")
H = P["H"]
scene, arm, dog, pb = P["scene"], P["arm"], H["dog"], P["pb"]
import ink_common  # noqa: E402  (on sys.path via hoss_build)

CW, CH, COLS, ROWS = 190, 170, 6, 5

# ---------------------------------------------------------------- the disc he carries in his mouth
P["reset"]()
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=28, radius1=0.36, radius2=0.33, depth=0.07)
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(15), 3, "X"))
bmesh.ops.translate(bm, verts=bm.verts, vec=(0, -2.5, 2.33))
disc = H["add_obj"]("mouth_disc", bm, ink_common.toon("disc", "#ff3040"), "Head")

# ---------------------------------------------------------------- the 26 cells: (pose, camera, disc)
P_ = P
CELLS = []
for i in range(6):
    CELLS.append((lambda u=i / 6: P_["gallop"](u), "side", False))
for i in range(4):
    CELLS.append((lambda u=i / 4: P_["sniff"](u), "side", False))
for th, lu in ((0, 0), (0, 0.08), (8, 0.04), (5, 0.1)):
    CELLS.append((lambda th=th, lu=lu: P_["sit"](turn_head=th, look_up=lu), "front", True))
for i in range(6):
    CELLS.append((lambda u=i / 6: P_["gallop"](u), "side", True))
for wag in (0.35, -0.25):
    CELLS.append((lambda w=wag: P_["sit"](wag=w), "back", False))
for lu in (0, 0.12):
    CELLS.append((lambda lu=lu: P_["sit"](look_up=lu), "side", False))
for u in (0.0, 0.5):
    CELLS.append((lambda u=u: P_["stand"](u), "side", False))
assert len(CELLS) == 26


# ---------------------------------------------------------------- cameras
cam = bpy.data.objects.new("sheet_cam", bpy.data.cameras.new("sheet_cam"))
scene.collection.objects.link(cam)
scene.camera = cam
cam.data.type, cam.data.ortho_scale = "ORTHO", 5.6
OFFSET = {"side": Vector((-10, 0, 1.6)), "front": Vector((0, -10, 4.5)), "back": Vector((0, 10, 2.6))}


def dog_verts():
    dg = bpy.context.evaluated_depsgraph_get()
    ev = dog.evaluated_get(dg)
    me = ev.to_mesh()
    vs = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", vs)
    ev.to_mesh_clear()
    return vs.reshape(-1, 3)


def ground_centre():
    """Middle of the dog's footprint, at ground level (evaluated mesh, so it follows the pose)."""
    vs = dog_verts()
    lo, hi = vs.min(0), vs.max(0)
    return dog.matrix_world @ Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, 0))


def lowest_v():
    """Lowest point of the dog on the picture (0 = bottom), for views where depth moves the feet."""
    return min(world_to_camera_view(scene, cam, dog.matrix_world @ Vector(v)).y for v in dog_verts()[::7])


def aim_camera(view, g, sitting=False):
    d = cam.data
    d.shift_x = d.shift_y = 0
    look = Vector((g.x, g.y, 1.4))
    cam.location = look + OFFSET[view]
    cam.rotation_euler = (look - cam.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()
    u, v, _ = world_to_camera_view(scene, cam, g)
    foot = 128 if view == "back" else 131
    d.shift_x = u - 0.5
    if view != "side" or sitting:  # front/back: the paws nearest us sit lowest; sitting: rump and hocks. Put the lowest on the line
        v = lowest_v()
    d.shift_y = (v - (1 - foot / CH)) * CH / CW


# ---------------------------------------------------------------- render colour and disc mask
mask_black = ink_common.toon("mask_black", "#000000", rim=False)
SS = ink_common.SS
mask_red = bpy.data.materials.new("mask_red")
mask_red.use_nodes = True
mn = mask_red.node_tree.nodes
mn.clear()
em = mn.new("ShaderNodeEmission")
em.inputs[0].default_value = (1, 0, 0, 1)
mask_red.node_tree.links.new(em.outputs[0], mn.new("ShaderNodeOutputMaterial").inputs[0])
meshes = [o for o in scene.objects if o.type == "MESH"]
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
    a = np.empty(CW * CH * SS * SS * 4, dtype=np.float32)
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    return ink_common.shrink(a.reshape(CH * SS, CW * SS, 4))  # rows bottom-up


ink_common.setup_render(scene, small=SS == 1, size=(CW * SS, CH * SS))
scene.render.film_transparent = True
os.makedirs(OUT_DIR, exist_ok=True)
col_sheet = np.zeros((ROWS * CH, COLS * CW, 4), np.float32)
msk_sheet = np.zeros_like(col_sheet)
anchor = {}
for idx, (pose, view, with_disc) in enumerate(CELLS):
    if ONLY is not None and idx not in ONLY:
        continue
    pose()
    disc.hide_render = not with_disc
    # one ground point per pose group, so the frames of an animation do not jitter
    group = {0: "run", 6: "sniff", 10: "sitf", 14: "runb", 20: "sitb", 22: "sits", 24: "stand"}
    gname = group[max(k for k in group if k <= idx)]
    if gname not in anchor:
        anchor[gname] = ground_centre()
    aim_camera(view, anchor[gname], gname.startswith("sit"))
    col, msk = render_rgba(False), render_rgba(True)
    col = ink_common.contact_shadow(col, CW / 2, 128 if view == "back" else 131, 44 if view == "side" else 30, 7)
    r, c = divmod(idx, COLS)
    y0 = (ROWS - 1 - r) * CH
    col_sheet[y0:y0 + CH, c * CW:(c + 1) * CW] = col
    msk_sheet[y0:y0 + CH, c * CW:(c + 1) * CW] = msk
    print("CELL", idx)

os.remove(TMP)
red = (msk_sheet[..., 0] > 0.5) & (msk_sheet[..., 3] > 0.5)  # keep only the disc, like the v1.41 mask
msk_sheet[:] = 0
msk_sheet[red] = (1, 0, 0, 1)
for arr, name, fmt in ((col_sheet, "kC0.webp", "WEBP"), (msk_sheet, "kC0m.png", "PNG"), (col_sheet, "kC0_preview.png", "PNG")):
    h, w = arr.shape[:2]
    im = bpy.data.images.new(name, w, h, alpha=True)
    im.pixels.foreach_set(np.ascontiguousarray(arr).ravel())
    im.filepath_raw = os.path.join(OUT_DIR, name)
    im.file_format = fmt
    im.save()
    bpy.data.images.remove(im)
print("SHEET kC0")
