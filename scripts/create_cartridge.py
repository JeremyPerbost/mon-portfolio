"""Run in Blender MCP, or with blender -b -P scripts/create_cartridge.py."""
import bpy
import bmesh
from pathlib import Path

root = Path(__file__).resolve().parents[1] if "__file__" in globals() and Path(__file__).name == "create_cartridge.py" else Path.home() / "mon-portfolio"
scene = bpy.data.scenes.new("JP cartridge studio")
materials = {}
def mat(name, color, metal=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    shader = next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = .36
    materials[name] = m

def box(name, pos, size, material, radius=.025):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        for i in range(3):
            v.co[i] *= size[i]
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(radius,min(size)*.46), segments=4, affect='EDGES')
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    obj.location = pos
    obj.data.materials.append(materials[material])
    obj.parent = group
    return obj

try:
    mat("Shell", (.065,.061,.092))
    mat("Rim", (.15,.145,.20))
    mat("Inset", (.012,.011,.022))
    mat("Ivory", (.83,.72,.57))
    mat("Sand", (.43,.35,.29))
    mat("Accent", (1,.155,.035))
    mat("Contact", (.94,.55,.12), .7)
    group = bpy.data.objects.new("Cartridge",None)
    scene.collection.objects.link(group)
    box("Case",(0,0,0),(3.3,.54,2.95),"Shell",.14)
    box("Grip",(0,0,1.31),(3.39,.59,.36),"Rim",.085)
    box("Title band",(0,-.30,1.32),(2.32,.025,.14),"Inset")
    for x in [-1,1]:
        for i in range(4):
            box("Grip cut",(x*1.41,-.30,1.21+i*.068),(.33,.03,.033),"Shell")
        for i in range(6):
            box("Flute",(x*1.51,-.27,.64-i*.18),(.17,.04,.085),"Rim")
        box("Screw",(x*1.44,-.28,-1.23),(.13,.04,.13),"Inset",.03)
        box("Slot",(x*1.44,-.305,-1.23),(.08,.01,.018),"Rim")
    box("Label surround",(0,-.275,.12),(2.78,.075,1.97),"Inset",.04)
    box("Trim",(0,-.318,1.025),(2.55,.015,.04),"Accent")
    box("PCB",(0,0,-1.55),(2.71,.19,.28),"Inset")
    for i in range(27):
        box("Pin",(-1.22+i*.094,-.102,-1.55),(.058,.018,.23),"Contact")
    group = bpy.data.objects.new("Dock",None)
    scene.collection.objects.link(group)
    box("Foot",(0,0,-1.95),(4.65,2.1,.35),"Inset",.14)
    box("Lower",(0,0,-1.73),(4.91,2.34,.51),"Sand",.15)
    box("Seam",(0,0,-1.50),(4.9,2.31,.1),"Shell")
    box("Deck",(0,0,-1.22),(5,2.4,.53),"Ivory",.14)
    box("Port",(0,0,-.96),(3.98,1.07,.15),"Shell",.07)
    box("Socket",(0,0,-.88),(3.61,.71,.04),"Inset")
    box("Power",(-1.84,-.81,-.92),(.49,.39,.14),"Accent",.055)
    box("Lamp",(-1.86,-1.2,-1.23),(.28,.04,.085),"Accent")
    for i in range(12):
        box("Vent",(.42+i*.14,-1.2,-1.23),(.075,.035,.23),"Inset")
    for i in range(2):
        box("Controller",(-1.22+i*.94,-1.17,-1.73),(.73,.09,.19),"Shell")
    scene.view_layers[0].update()
    with bpy.context.temp_override(scene=scene, view_layer=scene.view_layers[0]):
        bpy.ops.export_scene.gltf(filepath=str(root/"public/ressources/models/cartridge.glb"),export_format='GLB',use_active_scene=True,export_yup=True)
    bpy.data.libraries.write(str(root/"assets/blender/cartridge.blend"), {scene}, compress=True)
finally:
    objects = list(scene.objects)
    meshes = [o.data for o in objects if o.type=="MESH"]
    bpy.data.scenes.remove(scene)
    for obj in objects:
        if not obj.users:
            bpy.data.objects.remove(obj)
    for mesh in meshes:
        if not mesh.users:
            bpy.data.meshes.remove(mesh)
    for m in materials.values():
        if not m.users:
            bpy.data.materials.remove(m)
