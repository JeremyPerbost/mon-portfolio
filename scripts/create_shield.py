"""Build and export the portfolio shield in the active Blender MCP session."""

import bpy
import math
from pathlib import Path
from mathutils import Vector

ROOT = Path(r"D:\PROJETS\mon-portfolio")
MODEL = ROOT / "public/ressources/models/bouclier.glb"
SOURCE = ROOT / "assets/blender/bouclier.blend"

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for material in list(bpy.data.materials):
    bpy.data.materials.remove(material)


def material(name, color, metallic=0, roughness=0.35, emission=None):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    mat.node_tree.nodes.clear()
    bsdf = mat.node_tree.nodes.new("ShaderNodeBsdfPrincipled")
    output = mat.node_tree.nodes.new("ShaderNodeOutputMaterial")
    mat.node_tree.links.new(bsdf.outputs["BSDF"], output.inputs["Surface"])
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*color, 1)
        bsdf.inputs["Emission Strength"].default_value = emission
    return mat


graphite = material("01 | titanium graphite", (0.025, 0.041, 0.067), 0.8, 0.25)
edge = material("02 | brushed copper edge", (0.63, 0.31, 0.15), 0.86, 0.23)
shadow = material("03 | inset shadow", (0.008, 0.015, 0.028), 0.3, 0.5)
face = material("04 | midnight enamel", (0.018, 0.055, 0.08), 0.48, 0.29)
accent = material("05 | cyan luminous inlay", (0.04, 0.72, 0.8), 0.28, 0.2, 0.45)
bright = material("06 | polished titanium", (0.64, 0.79, 0.84), 0.9, 0.19)

# A nine-sided, angular silhouette deliberately differs from the old medieval shield.
outline = [
    (-0.72, 1.08), (0.72, 1.08), (0.98, 0.81),
    (0.94, -0.22), (0.66, -0.76), (0, -1.23),
    (-0.66, -0.76), (-0.94, -0.22), (-0.98, 0.81),
]


def scaled(points, factor):
    return [(x * factor, y * factor) for x, y in points]


def surface(name, contour, z, mat):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(x, y, z) for x, y in contour], [], [tuple(range(len(contour)))])
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def band(name, outer, inner, z, mat):
    count = len(outer)
    verts = [(x, y, z) for x, y in outer + inner]
    faces = [(i, (i + 1) % count, (i + 1) % count + count, i + count)
             for i in range(count)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def sidewall(name, outer, low, high, mat):
    count = len(outer)
    verts = [(x, y, z) for z in (low, high) for x, y in outer]
    faces = [(i, (i + 1) % count, (i + 1) % count + count, i + count)
             for i in range(count)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


surface("back plate", outline, -0.16, graphite)
sidewall("solid shield body", outline, -0.16, 0.06, graphite)
surface("body front", outline, 0.06, graphite)
band("copper perimeter", scaled(outline, 0.97), scaled(outline, 0.87), 0.075, edge)
band("dark separation", scaled(outline, 0.86), scaled(outline, 0.82), 0.082, shadow)
band("inner titanium glint", scaled(outline, 0.82), scaled(outline, 0.805), 0.09, bright)
surface("deep enamel face", scaled(outline, 0.8), 0.092, face)


def line(name, points, radius, mat):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 1
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for point, xyz in zip(spline.points, points):
        point.co = (*xyz, 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


# Restrained circuit traces lead the eye toward a floating central diamond.
for sign in (-1, 1):
    line(f"upper circuit {sign}", [
        (sign * 0.67, 0.57, 0.115),
        (sign * 0.43, 0.57, 0.115),
        (sign * 0.23, 0.32, 0.115),
    ], 0.012, accent)
    line(f"lower circuit {sign}", [
        (sign * 0.61, -0.3, 0.115),
        (sign * 0.39, -0.3, 0.115),
        (sign * 0.17, -0.55, 0.115),
    ], 0.012, accent)
    for y, x in ((0.57, 0.67), (-0.3, 0.61)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8,
                                             radius=0.027,
                                             location=(sign * x, y, 0.12))
        bpy.context.object.name = f"circuit node {sign} {y}"
        bpy.context.object.data.materials.append(bright)

diamond = [(0, 0.55), (0.39, 0.05), (0, -0.56), (-0.39, 0.05)]
surface("central dark diamond", diamond, 0.13, shadow)
band("central copper frame", diamond, scaled(diamond, 0.8), 0.14, edge)
band("central light seam", scaled(diamond, 0.75), scaled(diamond, 0.68), 0.15, accent)
surface("central graphite core", scaled(diamond, 0.65), 0.155, graphite)

# An abstract shield/circuit mark, legible at the site's 150-230 px display size.
line("emblem spine", [(0, 0.29, 0.18), (0, -0.28, 0.18)], 0.025, bright)
line("emblem left wing", [(-0.2, 0.14, 0.18), (0, -0.01, 0.18)], 0.024, bright)
line("emblem right wing", [(0.2, 0.14, 0.18), (0, -0.01, 0.18)], 0.024, bright)

# Convert curves so glTF has only standard meshes and materials.
bpy.ops.object.select_all(action="SELECT")
bpy.context.view_layer.objects.active = bpy.context.selected_objects[0]
bpy.ops.object.convert(target="MESH")

SOURCE.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE))
bpy.ops.export_scene.gltf(filepath=str(MODEL), export_format="GLB",
                          export_apply=True, export_materials="EXPORT")
result = {"source": str(SOURCE), "model": str(MODEL),
          "objects": len(bpy.data.objects), "bytes": MODEL.stat().st_size}
