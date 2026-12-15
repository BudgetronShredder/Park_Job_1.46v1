# Park Job: the shared ink look for every Blender render (golfers, Hoss): flat toon colour with
# one shadow step, sketchy ink outlines (Freestyle) and cream paper.
import math

import numpy as np

import bpy

PAPER = "#f2efe4"
INK = (0.12, 0.09, 0.07)


def hexrgb(h):
    h = h.lstrip("#")
    return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (1,)


# v1.43: toon() adds a warm rim light on the sunny edges (rim=False for masks)


def toon(name, hexcol, shadow=0.72, plaid=False, rim=True):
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
        col = mix.outputs["Result"]
    else:
        col = ramp.outputs[0]
    if rim:  # a thin bright edge where the surface turns away from the camera on the lit side
        lw = nt.nodes.new("ShaderNodeLayerWeight")
        lw.inputs["Blend"].default_value = 0.5
        edge = nt.nodes.new("ShaderNodeMath")
        edge.operation, edge.inputs[1].default_value = "GREATER_THAN", 0.64
        nt.links.new(lw.outputs["Facing"], edge.inputs[0])
        bw = nt.nodes.new("ShaderNodeRGBToBW")
        nt.links.new(s2r.outputs[0], bw.inputs[0])
        lit = nt.nodes.new("ShaderNodeMath")
        lit.operation, lit.inputs[1].default_value = "GREATER_THAN", 0.35
        nt.links.new(bw.outputs[0], lit.inputs[0])
        both = nt.nodes.new("ShaderNodeMath")
        both.operation = "MULTIPLY"
        nt.links.new(edge.outputs[0], both.inputs[0])
        nt.links.new(lit.outputs[0], both.inputs[1])
        k = nt.nodes.new("ShaderNodeMath")
        k.operation, k.inputs[1].default_value = "MULTIPLY", 0.85
        nt.links.new(both.outputs[0], k.inputs[0])
        rm = nt.nodes.new("ShaderNodeMix")
        rm.data_type, rm.blend_type = "RGBA", "SCREEN"
        rgba_a, rgba_b = [i for i in rm.inputs if i.type == "RGBA"][:2]  # by type: Mix has float/vector A and B too
        rgba_b.default_value = hexrgb("#fff6dc")
        nt.links.new(k.outputs[0], rm.inputs[0])
        nt.links.new(col, rgba_a)
        col = [o for o in rm.outputs if o.type == "RGBA"][0]
    nt.links.new(col, emit.inputs[0])
    nt.links.new(emit.outputs[0], out.inputs[0])
    m.diffuse_color = base
    return m


def setup_render(scene, small=False, size=None):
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
    ls.collection = bpy.data.collections.get("noink")  # small details drawn without outlines
    ls.select_by_collection = ls.collection is not None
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


# ---------------------------------------------------------------- v1.43: sharper sprites and a baked contact shadow
SS = 2  # cells render at twice the size, then shrink: cleaner edges and ink lines


def shrink(a, ss=SS):
    """Average ss x ss blocks of a straight-alpha RGBA array (rows bottom-up), weighting colour by alpha."""
    if ss == 1:
        return a
    h, w = a.shape[0] // ss, a.shape[1] // ss
    b = a[:h * ss, :w * ss].reshape(h, ss, w, ss, 4)
    al = b[..., 3:4]
    rgb = (b[..., :3] * al).sum((1, 3))
    asum = al.sum((1, 3))
    out = np.zeros((h, w, 4), np.float32)
    out[..., :3] = np.where(asum > 1e-6, rgb / np.maximum(asum, 1e-6), 0)
    out[..., 3] = asum[..., 0] / (ss * ss)
    return out


def contact_shadow(cell, fx, fy, rx, ry, strength=0.42, col=(0.10, 0.07, 0.09)):
    """Put a soft ink shadow under the feet, behind the figure. fx, fy: feet in cell pixels from the top-left."""
    h, w = cell.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    ty = (h - 1 - yy)  # rows are stored bottom-up
    d = ((xx - fx) / rx) ** 2 + ((ty - fy) / ry) ** 2
    core = ((xx - fx) / (rx * 0.55)) ** 2 + ((ty - fy) / (ry * 0.6)) ** 2
    sa = (strength * 0.55 * np.exp(-d * 2.2) + strength * 0.6 * np.exp(-core * 3.0)).clip(0, 0.6).astype(np.float32)
    fa = cell[..., 3]
    oa = fa + sa * (1 - fa)
    out = cell.copy()
    for c in range(3):
        out[..., c] = np.where(oa > 1e-6, (cell[..., c] * fa + col[c] * sa * (1 - fa)) / np.maximum(oa, 1e-6), 0)
    out[..., 3] = oa
    return out
