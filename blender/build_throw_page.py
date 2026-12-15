# Shrink rendered throw frames to JPEG and embed them in ink-drafts/throw/index.html (so it works from file:// too).
# Run: blender --background --factory-startup --python build_throw_page.py -- <throw_dir>
import base64, glob, json, os, re, sys, bpy
d = sys.argv[sys.argv.index("--") + 1]
s = bpy.context.scene; s.render.image_settings.file_format = "JPEG"; s.render.image_settings.quality = 82
s.view_settings.view_transform = "Standard"  # keep the paper colour as rendered
frames = {}
for v in ("side", "back"):
    frames[v] = []
    for p in sorted(glob.glob(os.path.join(d, f"{v}_*.png"))):
        im = bpy.data.images.load(p); im.scale(320, 352)
        tmp = os.path.join(d, "_tmp.jpg"); im.save_render(tmp, scene=s); bpy.data.images.remove(im)
        frames[v].append("data:image/jpeg;base64," + base64.b64encode(open(tmp, "rb").read()).decode()); os.remove(tmp)
page = os.path.join(d, "index.html"); h = open(page, encoding="utf-8").read()
h = re.sub(r"const FRAMES=.*?;\n", lambda m: "const FRAMES=" + json.dumps(frames) + ";\n", h, count=1, flags=re.S)
open(page, "w", encoding="utf-8").write(h); print("EMBEDDED", {k: len(v) for k, v in frames.items()})
