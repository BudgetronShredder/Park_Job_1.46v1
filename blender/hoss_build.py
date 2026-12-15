# Park Job: build Hoss, the chocolate-lab caddie, from the Quaternius Husky (CC0), in the ink style.
# Run: blender --background --factory-startup --python hoss_build.py -- <Husky.gltf> <out_dir>
#   Renders a side and a back test picture. Also used as a library (run_name != "__main__").
# Husky frame: faces -Y, up +Z, about 3.1 units tall to the ear tips.
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ink_common  # noqa: E402
from ink_common import toon  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:]
MODEL, OUT_DIR = argv[0], argv[1]

# Colours from the v1.41 Hoss (avatar.js CADS[0]): coat c / c2, collar co, bag pk / p2
COL = {"coat": "#7a4426", "belly": "#8c5232", "nose": "#2a1810", "eye": "#1e1410", "glint": "#f0ece0",
       "collar": "#27b35a", "bag": "#2f6fe0", "pocket": "#ffe04a",
       "discs": ["#ff3040", "#ffe04a", "#22c8c0", "#7be04a"]}

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=MODEL)
scene = bpy.context.scene
arm = next(o for o in scene.objects if o.type == "ARMATURE")
dog = next(o for o in scene.objects if o.type == "MESH")
pb = arm.pose.bones
bones = arm.data.bones
if arm.animation_data:
    arm.animation_data.action = None

# ---------------------------------------------------------------- coat: Husky colours -> chocolate lab, smooth shading
slot_col = {"Material": "coat", "Material.001": "belly", "Material.006": "nose", "Material.002": "eye", "Material.003": "glint"}
MAT = {k: toon(k, v) for k, v in COL.items() if isinstance(v, str)}
for s in dog.material_slots:
    s.material = MAT[slot_col.get(s.material.name, "coat")]
wb = bmesh.new()  # the low-poly mesh has its faces split apart: weld them so ink only outlines the dog
wb.from_mesh(dog.data)
bmesh.ops.remove_doubles(wb, verts=wb.verts, dist=0.002)
wb.to_mesh(dog.data)
wb.free()
for p in dog.data.polygons:
    p.use_smooth = True
sub = dog.modifiers.new("smooth", "SUBSURF")
sub.levels = sub.render_levels = 1


# ---------------------------------------------------------------- posing helpers (same idea as the golfer: world directions)
def M(name):
    return pb[name].matrix.copy()


def aim(name, direction):
    m = M(name)
    cur = m.col[1].xyz.normalized()
    q = cur.rotation_difference(Vector(direction).normalized())
    head = m.translation.copy()
    pb[name].matrix = Matrix.Translation(head) @ q.to_matrix().to_4x4() @ Matrix.Translation(-head) @ m
    bpy.context.view_layer.update()


def lab_shape():
    """Floppy ears and a straight otter tail: the bits that make the Husky read as a lab."""
    for side, x in (("L", 1), ("R", -1)):
        dirs = [(0.55 * x, 0.15, 0.2), (0.45 * x, 0.1, -0.9), (0.2 * x, 0.0, -1), (0.1 * x, 0.0, -1)]
        for i, d in enumerate(dirs, 1):
            aim(f"Ear{i}.{side}", d)
    for i in range(1, 7):
        aim(f"Tail{i}", (0, 1, -0.25 - 0.12 * i))


# ---------------------------------------------------------------- collar and disc bag, tied to bones
def parent_to_bone(o, bone):
    o.parent = arm
    o.parent_type = "BONE"
    o.parent_bone = bone
    o.matrix_parent_inverse = (arm.matrix_world @ Matrix.Translation(bones[bone].tail_local) @ bones[bone].matrix_local.to_3x3().to_4x4()).inverted()


def verts_of(bone_names):
    idx = {g.index for g in dog.vertex_groups if g.name in bone_names}
    out = []
    for v in dog.data.vertices:
        if v.groups:
            best = max(v.groups, key=lambda g: g.weight)
            if best.group in idx:
                out.append(dog.matrix_world @ v.co)
    return out


def add_obj(name, bm, mat, bone, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    o.data.materials.append(mat)
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    bpy.context.view_layer.update()
    parent_to_bone(o, bone)
    return o


# collar: a ring around the neck where it meets the shoulders
neck = verts_of({"Neck1", "Neck2"})
nc = sum(neck, Vector()) / len(neck)
ring_r = max(math.hypot(p.x - nc.x, p.z - nc.z) for p in neck) * 0.92
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=False, segments=24, radius1=ring_r, radius2=ring_r, depth=0.14)
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90 - 35), 3, "X"))
bmesh.ops.translate(bm, verts=bm.verts, vec=nc)
collar = add_obj("collar", bm, MAT["collar"], "Neck1")
collar.modifiers.new("thick", "SOLIDIFY").thickness = 0.05

# disc bag: a pack over the back with a pouch on each side, discs standing up in it
torso = verts_of({"Torso", "Torso2", "Torso3", "Back"})
tc = sum(torso, Vector()) / len(torso)
half_w = max(abs(p.x) for p in torso)
top = max(p.z for p in torso)
for side in (1, -1):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1.0)
    bmesh.ops.scale(bm, vec=(0.13, 0.42, 0.36), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(side * (half_w + 0.06), tc.y + 0.05, top - 0.45), verts=bm.verts)
    add_obj(f"pouch{side}", bm, MAT["bag"], "Torso")
    bm = bmesh.new()  # pale pocket on the pouch, as on the v1.41 bag
    bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=1.0)
    bmesh.ops.scale(bm, vec=(0.05, 0.25, 0.17), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(side * (half_w + 0.17), tc.y + 0.05, top - 0.55), verts=bm.verts)
    add_obj(f"pocket{side}", bm, MAT["pocket"], "Torso")
bm = bmesh.new()  # strap over the back
bmesh.ops.create_cube(bm, size=1.0)
bmesh.ops.scale(bm, vec=(half_w * 2 + 0.2, 0.3, 0.08), verts=bm.verts)
bmesh.ops.translate(bm, vec=(0, tc.y + 0.05, top + 0.02), verts=bm.verts)
add_obj("strap", bm, MAT["bag"], "Torso", smooth=False)
for i, c in enumerate(COL["discs"]):  # disc rims poking up out of the pouch
    m = toon(f"disc{i}", c)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=0.17, radius2=0.17, depth=0.035)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 3, "X"))
    bmesh.ops.translate(bm, vec=(half_w + 0.06, tc.y - 0.12 + i * 0.08, top - 0.22), verts=bm.verts)
    add_obj(f"disc{i}", bm, m, "Torso")


# ---------------------------------------------------------------- test pictures
def camera(view, scale=4.2):
    cam = bpy.data.objects.new("cam_" + view, bpy.data.cameras.new("cam_" + view))
    cam.data.type, cam.data.ortho_scale = "ORTHO", scale
    look = Vector((0, -0.3, 1.45))
    cam.location = look + (Vector((-10, 0, 1.5)) if view == "side" else Vector((0, 10, 2.5)))
    cam.rotation_euler = (look - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(cam)
    scene.camera = cam


if __name__ == "__main__":
    lab_shape()
    ink_common.setup_render(scene, size=(600, 540))
    os.makedirs(OUT_DIR, exist_ok=True)
    for view in ("side", "back"):
        camera(view)
        scene.render.filepath = os.path.join(OUT_DIR, f"hoss_{view}.png")
        bpy.ops.render.render(write_still=True)
        print("RENDERED", view)
