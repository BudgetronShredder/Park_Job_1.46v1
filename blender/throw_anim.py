# Park Job: render the full 6-step RHBH X-step throw (1.00 s) as numbered frames.
# Run: blender --background --factory-startup --python throw_anim.py -- <model.gltf> <out_dir> [views] [fps]
#   views: comma list of "side" and/or "back" (default both), fps default 30.
# Key poses follow the X-step table in PLAN-graphics.md (step 7). +Y is toward the target.
import os
import runpy
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index("--") + 1:]
OUT_DIR = argv[1]
VIEWS = (argv[2] if len(argv) > 2 else "side,back").split(",")
FPS = int(argv[3]) if len(argv) > 3 else 30

g = runpy.run_path(os.path.join(HERE, "golfer_test.py"), run_name="golfer_lib")  # builds the dressed golfer
scene, arm, pb, disc = g["scene"], g["arm"], g["pb"], g["disc"]
aim, turn, roll_hand, grip, reset_pose = g["aim"], g["turn"], g["roll_hand"], g["grip"], g["reset_pose"]
UP = (0, 0, 1)


def legs(r_thigh, r_calf, r_foot, l_thigh, l_calf, l_foot):
    aim("thigh_r", r_thigh); aim("calf_r", r_calf); aim("foot_r", r_foot)
    aim("thigh_l", l_thigh); aim("calf_l", l_calf); aim("foot_l", l_foot)


def arms(r_up, r_low, r_hand, l_up, l_low):
    aim("upperarm_r", r_up); aim("lowerarm_r", r_low); aim("hand_r", r_hand); roll_hand(90)
    aim("upperarm_l", l_up); aim("lowerarm_l", l_low)


def p1_walk_in():        # 0.00 s: left foot steps toward the target, disc at the chest
    turn("pelvis", UP, -40); turn("spine_01", UP, -5)
    legs((0.05, -0.3, -1), (0.05, -0.45, -1), (-0.5, 0.8, -0.6),
         (0, 0.35, -1), (0, 0.1, -1), (-0.5, 1, -0.3))
    arms((-0.5, 0.2, -0.8), (-0.3, 0.9, 0.35), (0.2, 0.5, 0.1),
         (-0.5, 0.3, -0.8), (0.1, 0.6, 0.5))
    turn("neck_01", UP, -20)


def p2_right_step():     # 0.20 s: right foot steps, turning sideways; reachback starts
    legs((0, 0.35, -1), (0, 0.1, -1), (-1, 0.4, -0.3),
         (0, -0.3, -1), (0.05, -0.5, -1), (-1, -0.2, -0.4))
    arms((-0.6, -0.3, -0.4), (-0.4, -0.6, 0), (-0.3, -1, 0),
         (-0.4, 0.2, -1), (-0.5, 0.6, -0.3))
    turn("neck_01", UP, -25)


def p3_cross():          # 0.40 s: left foot crosses behind (the X), right leg swings through
    turn("pelvis", UP, 10); turn("spine_01", UP, 8); turn("spine_02", UP, 10)
    legs((0, 0.55, -0.85), (0, 0.05, -1), (-1, 0.4, -0.3),
         (0.12, -0.05, -1), (0.15, -0.25, -1), (-1, -0.2, -0.3))
    arms((-0.4, -1, -0.1), (-0.3, -1, 0), (-0.3, -1, 0),
         (0.2, 0.6, -0.75), (0.2, 0.95, 0.1))  # off arm out toward the target, a little to the side


def p4_launch():         # 0.60 s: right foot plants at the peak of the reachback
    g["launch_pose"](90)
    aim("upperarm_l", (0.5, 0.75, -0.45)); aim("lowerarm_l", (0.3, 0.95, 0.1))  # off arm out front, balancing the reachback


def p5_pull():           # 0.75 s: pull on a straight line, elbow leads, hips still closed
    turn("pelvis", UP, 12); turn("spine_02", UP, -5); turn("spine_01", (1, 0, 0), -4)
    legs((0, 0.25, -1), (0, 0.05, -1), (-1, 0.3, -0.35),
         (0.1, -0.45, -1), (0.15, -0.6, -1), (-1, -0.3, -0.1))
    arms((-0.45, -0.1, -0.05), (0.25, -1, 0), (0.2, -1, 0),
         (-0.75, 0.1, -0.65), (-0.9, -0.2, 0.2))  # off arm sweeps across in front of the chest
    turn("neck_01", UP, -25); turn("Head", UP, -15)


def p6_hit():            # 0.80 s: the hit; hips open all at once, arm out toward the target
    turn("pelvis", UP, -45); turn("spine_01", UP, -20); turn("spine_02", UP, -20)
    legs((0, 0.2, -1), (0, 0, -1), (-1, 0.5, -0.35),
         (0.15, -0.35, -1), (0.2, -0.6, -0.9), (-1, -0.3, -0.1))
    arms((-0.35, 1, 0), (-0.25, 1, 0), (-0.2, 1, 0),
         (-0.9, -0.25, -0.4), (-0.8, -0.5, 0.0))  # off arm out to the left side as the chest opens
    turn("neck_01", UP, -10)


def p7_follow():         # 1.00 s: full follow-through, left leg swings around in front
    turn("pelvis", UP, -85); turn("spine_01", UP, -25); turn("spine_02", UP, -25)
    legs((0.05, -0.1, -1), (0.1, -0.4, -1), (-0.6, 0.8, -0.4),
         (-0.3, 0.35, -1), (-0.3, 0.2, -1), (0.4, 1, -0.3))
    arms((0.8, 0.6, -0.1), (0.9, 0.1, -0.2), (0.9, -0.1, -0.2),
         (-1, 0, -0.45), (-0.9, -0.3, 0.0))  # off arm out to the left for balance, never behind the back


def hang_left():
    """Off arm hangs relaxed, pointing down toward the left foot, with a slight bend at the elbow."""
    w = lambda n: arm.matrix_world @ pb[n].head
    out = w("upperarm_l") - w("upperarm_r"); out.z = 0; out.normalize()  # sideways, away from the body
    d = ((w("foot_l") - w("upperarm_l")).normalized() + 0.3 * out).normalized()  # clear of the hip
    aim("upperarm_l", d)
    aim("lowerarm_l", (d + Vector((0, 0, 0.12))).normalized())


# (time in s, pose, how far along the run-up the golfer is, in metres along +Y)
KEYS = [(0.00, p1_walk_in, -1.30), (0.20, p2_right_step, -0.85), (0.40, p3_cross, -0.40),
        (0.60, p4_launch, 0.00), (0.75, p5_pull, 0.05), (0.80, p6_hit, 0.10), (1.00, p7_follow, 0.35)]
RELEASE = 0.80


def key_all(fps, travel=True):
    """Keyframe the 7 key poses; Blender fills in the frames between. travel=False keeps him on the spot."""
    scene.render.fps = fps
    scene.frame_start, scene.frame_end = 0, round(fps * KEYS[-1][0])
    base = arm.matrix_world.copy()
    last_q = {}
    for t, pose, y in KEYS:
        f = round(t * fps)
        arm.matrix_world = base
        bpy.context.view_layer.update()
        reset_pose()
        pose()
        hang_left()
        grip()
        for b in pb:
            q = b.rotation_quaternion.copy()
            if b.name in last_q and last_q[b.name].dot(q) < 0:
                q.negate()  # keep the shortest way round between keys
            b.rotation_quaternion = q
            last_q[b.name] = q
            b.keyframe_insert("rotation_quaternion", frame=f)
            b.keyframe_insert("location", frame=f)
        arm.location = base.translation + Vector((0, y if travel else 0, 0))
        arm.keyframe_insert("location", frame=f)


if __name__ == "__main__":  # otherwise used as a library by make_sheets.py
    key_all(FPS)
    setup = g["setup_render"]
    setup(size=(480, 528))
    release_at = None
    os.makedirs(OUT_DIR, exist_ok=True)
    for view in VIEWS:
        cam = g["make_camera"]("front" if view == "side" else view, scale=3.9 if view == "side" else 2.6,
                               look=(0, -0.2, 0.95) if view == "side" else (0, 0, 0.95))
        for f in range(scene.frame_start, scene.frame_end + 1):
            scene.frame_set(f)
            t = f / FPS
            if t <= RELEASE + 1e-6:
                disc.matrix_world = g["disc_in_hand"]()
                release_at = disc.matrix_world.translation.copy()
            else:  # in flight: straight down the line, rising a little
                dt = t - RELEASE
                disc.location = release_at + Vector((0, 4.0 * dt, 0.5 * dt))  # slowed so it stays in frame; the game does the real flight
            scene.render.filepath = os.path.join(OUT_DIR, f"{view}_{f:03d}.png")
            bpy.ops.render.render(write_still=True)
        print("RENDERED", view, scene.frame_end + 1, "frames")
