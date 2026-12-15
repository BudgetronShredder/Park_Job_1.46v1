# Park Job: Hoss's poses, on top of hoss_build.py. The Husky rig has no leg solver in glTF: each paw
# hangs off its own root bone (IKFrontLeg.* / IKBackLeg.*), so after posing a leg by hand the paw bone
# is moved to the end of it (stick_paw).
# Run as a test: blender --background --factory-startup --python hoss_poses.py -- <Husky.gltf> <out_dir>
import math
import os
import runpy
import sys

import bpy
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
H = runpy.run_path(os.path.join(HERE, "hoss_build.py"), run_name="hoss_lib")
scene, arm, pb, aim, lab_shape, M = H["scene"], H["arm"], H["pb"], H["aim"], H["lab_shape"], H["M"]
W = arm.matrix_world
UP = Vector((0, 0, 1))


def wpos(name, end="head"):
    m = W @ pb[name].matrix
    return m.translation.copy() if end == "head" else (W @ (pb[name].matrix @ Matrix.Translation((0, pb[name].bone.length, 0)))).translation.copy()


def reset():
    arm.animation_data.action = None
    for b in pb:
        b.rotation_mode = "QUATERNION"
        b.rotation_quaternion = (1, 0, 0, 0)
        b.location = (0, 0, 0)
        b.scale = (1, 1, 1)
    bpy.context.view_layer.update()


def play(action, u):
    """Pose from one of the Husky's own animations, u = 0..1 through it, then drop the action so
    hand posing (ears, head) is not overwritten when Blender re-evaluates."""
    reset()
    ac = bpy.data.actions[action]
    arm.animation_data.action = ac
    a, b = ac.frame_range
    scene.frame_set(int(round(a + (b - a) * u)))
    bpy.context.view_layer.update()
    keep = {p.name: p.matrix_basis.copy() for p in pb}
    arm.animation_data.action = None
    for n, m in keep.items():
        pb[n].matrix_basis = m
    bpy.context.view_layer.update()


PAW = {"IKFrontLeg.L": "FrontLowerLeg.L", "IKFrontLeg.R": "FrontLowerLeg.R",
       "IKBackLeg.L": "BackLowerLeg.L", "IKBackLeg.R": "BackLowerLeg.R"}


def follow_paws():
    """Each paw hangs off its own root bone (the glTF lost the leg solver): carry it rigidly with
    its lower leg, as it sits in the rest pose."""
    for paw, leg in PAW.items():
        rl, rp = arm.data.bones[leg].matrix_local, arm.data.bones[paw].matrix_local
        pb[paw].matrix = M(leg) @ rl.inverted() @ rp
    bpy.context.view_layer.update()


def tilt_body(deg, pivot, drop):
    """Pitch the whole spine about `pivot` (nose up for negative deg) and lower it by `drop`."""
    m = M("Body")
    p = W.inverted() @ pivot
    r = Matrix.Rotation(math.radians(deg), 4, "X")
    pb["Body"].matrix = Matrix.Translation(p - Vector((0, 0, drop))) @ r @ Matrix.Translation(-p) @ m
    bpy.context.view_layer.update()


def head_level(down=0.0):
    aim("Neck1", (0, -0.45, 1)); aim("Neck2", (0, -0.8, 0.6)); aim("Neck3", (0, -1, 0.25 - down))
    aim("Head", (0, -1, -0.35 - down))


def turn_neck(deg):
    m = M("Neck2")
    h = m.translation.copy()
    pb["Neck2"].matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, "Z") @ Matrix.Translation(-h) @ m
    bpy.context.view_layer.update()


def sit(turn_head=0.0, look_up=0.0, wag=0.0):
    """Sitting upright: rump on the ground, front legs straight, hind legs folded flat under."""
    reset()
    hip = wpos("BackLeg.L")
    tilt_body(-42, hip, hip.z - 0.55)
    for s, x in (("L", 1), ("R", -1)):
        aim(f"FrontUpperLeg.{s}", (0.04 * x, -0.06, -1))
        aim(f"FrontLowerLeg.{s}", (0.02 * x, -0.04, -1))
        aim(f"BackLeg.{s}", (0.12 * x, -1, -0.3))
        aim(f"BackUpperLeg.{s}", (0.05 * x, 1, -0.28))
        aim(f"BackLowerLeg.{s}", (0.03 * x, -1, -0.32))
    follow_paws()
    head_level(-look_up)
    if turn_head:
        turn_neck(turn_head)
    lab_shape()
    for i in range(1, 7):  # tail lying on the ground behind
        aim(f"Tail{i}", ((0.1 + wag) * i, 1, -0.6 + 0.12 * i))


def sniff(u):
    """Walking with the nose down to the ground."""
    play("Walk", u)
    aim("Neck1", (0, -1, -0.2)); aim("Neck2", (0, -1, -0.6)); aim("Neck3", (0, -0.6, -1)); aim("Head", (0, -0.3, -1))
    lab_shape()


def gallop(u):
    play("Gallop", u)
    lab_shape()


def stand(u=0.0):
    play("Idle", u)
    lab_shape()


if __name__ == "__main__":
    import ink_common
    OUT = sys.argv[sys.argv.index("--") + 2]
    ink_common.setup_render(scene, size=(570, 510))
    os.makedirs(OUT, exist_ok=True)
    tests = [("sit", lambda: sit()), ("gallop", lambda: gallop(0.3)), ("sniff", lambda: sniff(0.25)), ("stand", lambda: stand())]
    for view in ("side", "back", "front"):
        H["camera"](view if view != "front" else "side", scale=4.8)
        if view == "front":
            c = scene.camera
            look = Vector((0, -0.3, 1.3))
            c.location = look + Vector((0, -10, 2.0))
            c.rotation_euler = (look - c.location).to_track_quat("-Z", "Y").to_euler()
        for name, f in tests:
            if view != "side" and name != "sit":
                continue
            f()
            scene.render.filepath = os.path.join(OUT, f"{name}_{view}.png")
            bpy.ops.render.render(write_still=True)
            print("RENDERED", name, view)
