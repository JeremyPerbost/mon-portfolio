"""Create the distributed-systems artifact through the running Blender MCP add-on."""

import bpy
import math
from pathlib import Path
from mathutils import Vector

ROOT = Path(r"D:\PROJETS\mon-portfolio")
SOURCE = ROOT / "assets/blender/signal-core.blend"
MODEL = ROOT / "public/ressources/models/signal-core.glb"

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for material in list(bpy.data.materials):
    bpy.data.materials.remove(material)


def material(name, color, metallic, roughness, emission=0):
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


graphite = material("01 | dark titanium", (0.028, 0.075, 0.095), 0.72, 0.26)
copper = material("02 | copper alloy", (0.58, 0.25, 0.12), 0.82, 0.22)
cyan = material("03 | signal cyan", (0.05, 0.62, 0.58), 0.34, 0.25, 0.38)
silver = material("04 | pale metal", (0.52, 0.77, 0.76), 0.85, 0.18)

bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.63)
core = bpy.context.object
core.name = "Faceted network core"
core.data.materials.append(graphite)

wire = core.copy()
wire.data = core.data.copy()
wire.name = "Core edge lattice"
bpy.context.collection.objects.link(wire)
wire.data.materials.clear()
wire.data.materials.append(cyan)
mod = wire.modifiers.new("Raised edges", "WIREFRAME")
mod.thickness = 0.016
mod.use_replace = True
bpy.context.view_layer.objects.active = wire
bpy.ops.object.modifier_apply(modifier=mod.name)

for name, radius, thickness, rotation, mat in (
    ("Primary orbit", 1.07, 0.022, (0, 0, 0), copper),
    ("Ascending orbit", 1.16, 0.012, (math.radians(63), math.radians(20), 0), silver),
    ("Descending orbit", 1.22, 0.013, (math.radians(-54), math.radians(-27), math.radians(12)), cyan),
):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=64, minor_segments=8,
        location=(0, 0, 0), rotation=rotation,
        major_radius=radius, minor_radius=thickness,
    )
    bpy.context.object.name = name
    bpy.context.object.data.materials.append(mat)

for index, angle in enumerate((25, 85, 150, 210, 275, 330)):
    radians = math.radians(angle)
    point = Vector((1.07 * math.cos(radians), 1.07 * math.sin(radians), 0))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=0.045, location=point)
    bpy.context.object.name = f"Signal node {index + 1}"
    bpy.context.object.data.materials.append(cyan if index % 2 else silver)

    start = Vector((0, 0, 0))
    direction = point - start
    midpoint = (point + start) / 2
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.009,
                                        depth=direction.length, location=midpoint)
    strut = bpy.context.object
    strut.name = f"Connection {index + 1}"
    strut.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    strut.data.materials.append(copper)

bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.22)
bpy.context.object.name = "Inner signal"
bpy.context.object.data.materials.append(copper)

SOURCE.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE))
bpy.ops.export_scene.gltf(filepath=str(MODEL), export_format="GLB",
                          export_apply=True, export_materials="EXPORT")
result = {"source": str(SOURCE), "model": str(MODEL),
          "objects": len(bpy.data.objects), "bytes": MODEL.stat().st_size}
