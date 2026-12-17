"""Run after trace_skill_pins.py via Blender MCP. UV faces use the site's original logos at runtime."""
import bpy, json, tempfile, math
from pathlib import Path

root = Path(__file__).resolve().parents[1] if Path(globals().get("__file__", "")).name == "create_skill_pins.py" else Path.home()/"mon-portfolio"
pins = json.loads((Path(tempfile.gettempdir())/"jp-skill-contours/pins.json").read_text(encoding="utf-8"))
scene = bpy.data.scenes.new("JP enamel collection")
mats = []
def material(name,color,metal):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color,1)
    m.metallic = metal
    m.roughness = .28
    mats.append(m)

def build(name,data):
    vertices, faces, indices = [], [], []
    def profile(points,rings,front):
        start = len(vertices)
        count = len(points)
        def face(ids,material):
            faces.append(ids)
            indices.append(material)
        face(list(reversed(range(start,start+count))),0)
        for i,(scale,depth,mat) in enumerate(rings):
            base = len(vertices)
            vertices.extend((x*scale,y*scale,depth) for x,y in points)
            if i:
                for j in range(count):
                    k = (j+1)%count
                    face([base-count+j,base-count+k,base+k,base+j],mat)
        face(list(range(base,base+count)),front)
    profile(data["points"],[(.96,-.105,0),(1,-.078,0),(1,.06,1),(.98,.099,0),
        (.945,.112,0),(.933,.105,1),(.916,.119,2)],2)
    circle = [(math.cos(i*math.pi/16),math.sin(i*math.pi/16)) for i in range(32)]
    profile(circle,[(.19,-.35,0),(.24,-.31,0),(.21,-.24,1),(.31,-.20,0),
        (.32,-.17,0),(.30,-.14,0),(.1,-.13,1),(.1,-.104,1)],0)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    obj = bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    for m in mats: mesh.materials.append(m)
    uv = mesh.uv_layers.new(name="Logo")
    cx,cy = data["center"]
    w,h = data["size"]
    radius = data["radius"]/2
    for polygon,idx in zip(mesh.polygons,indices):
        polygon.material_index = idx
        for loop in polygon.loop_indices:
            x,y,z = vertices[mesh.loops[loop].vertex_index]
            uv.data[loop].uv = ((cx+x*radius)/w,1-(cy-y*radius)/h)
    return obj

try:
    material("PinSilver",(.86,.78,.62),.65)
    material("PinEdge",(.24,.18,.12),.55)
    material("PinEnamel",(1,.99,.95),0)
    objects = [build("Pin_"+Path(name).stem.split(".")[0],data) for name,data in pins.items()]
    scene.view_layers[0].update()
    with bpy.context.temp_override(scene=scene,view_layer=scene.view_layers[0]):
        bpy.ops.export_scene.gltf(filepath=str(root/"public/ressources/models/pins.glb"),
            export_format="GLB",use_active_scene=True,export_yup=True)
    for i,obj in enumerate(objects):
        obj.location = ((i%5)*2.65,-(i//5)*2.65,0)
    bpy.data.libraries.write(str(root/"assets/blender/pins.blend"),{scene},compress=True)
finally:
    objects = list(scene.objects)
    meshes = [o.data for o in objects]
    bpy.data.scenes.remove(scene)
    for obj in objects:
        if not obj.users: bpy.data.objects.remove(obj)
    for mesh in meshes:
        if not mesh.users: bpy.data.meshes.remove(mesh)
    for m in mats:
        if not m.users: bpy.data.materials.remove(m)
