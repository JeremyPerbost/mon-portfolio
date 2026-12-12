"""Run with blender -b --factory-startup -P scripts/create_cytech.py."""
from pathlib import Path
import bpy
import math

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0


def material(name, rgb, metal):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Roughness"].default_value = .29
    shader.inputs["Metallic"].default_value = metal
    return mat


blue = material("Ultramarine", (.025, .115, .42), .27)
azure = material("Azure", (.11, .26, .76), .28)
ice = material("Ice blue", (.39, .59, .87), .25)
white = material("Porcelain", (.98, .99, 1), .08)
steel = material("Graphite", (.095, .115, .145), .45)


# Coordinates traced against the portfolio's 681 px wide CY Tech artwork.
def relief(name, mat, bottom, top, path, bevel=1.5):
    points = []
    for command in path:
        if len(command) == 2:
            points.append(command)
        else:
            a = points[-1]
            for i in range(1, 21):
                t = i / 20
                u = 1 - t
                points.append(tuple(u**3*a[j] + 3*u*u*t*command[j] +
                                    3*u*t*t*command[j+2] + t**3*command[j+4]
                                    for j in (0, 1)))
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "2D"
    curve.fill_mode = "BOTH"
    curve.extrude = (top-bottom)/200
    curve.bevel_depth = bevel/100
    curve.bevel_resolution = 3
    spline = curve.splines.new("POLY")
    spline.points.add(len(points)-1)
    for vertex, (x, y) in zip(spline.points, points):
        vertex.co = ((x-346)/100, (183-y)/100, 0, 1)
    spline.use_cyclic_u = True
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.rotation_euler.x = math.pi / 2
    obj.location.y = -(top+bottom)/200
    curve.materials.append(mat)


relief("Outer sweep", azure, -17, 7, [(294,26),(225,-14,152,8,94,69),
    (10,114,-12,193,38,256),(110,350,193,408,294,305)])
relief("Sky", ice, 7, 10, [(94,69),(148,11,220,-16,294,26),(294,105),
    (243,48,158,37,94,69)], .8)
relief("Deep blue", blue, 7, 14, [(94,69),(157,36,246,43,294,103),
    (294,275),(205,337,65,283,64,168),(61,128,73,91,94,69)], 1)
relief("C", white, 14, 23, [(171,109),(182,143),(137,143),
    (83,143,83,224,137,224),(180,224),(155,258),(136,258),
    (119,258,101,252,90,242),(75,221,66,194,64,168),
    (69,135,100,109,137,109)], .8)
relief("Y", white, 14, 23, [(195,109),(230,109),(250,169),(294,109),
    (294,165),(225,258),(184,258),(217,213),(222,206,224,197,221,188)], .8)
relief("Separator", steel, -5, 6, [(295,7),(297,7),(297,359),(295,359)], .35)
relief("T", steel, -10, 14, [(332,135),(408,135),(408,144),(375,144),(375,232),(365,232),(365,144),(332,144)], 1)
relief("E", steel, -10, 14, [(422,135),(492,135),(492,144),(432,144),(432,178),(485,178),
    (485,188),(432,188),(432,223),(493,223),(493,232),(422,232)], 1)
relief("C tech", steel, -10, 14, [(590,148),(557,116,503,137,503,184),
    (503,230,556,251,591,217),(584,210),(556,238,513,222,513,184),
    (513,145,555,129,583,156)], 1)
relief("H", steel, -10, 14, [(603,135),(613,135),(613,178),(670,178),(670,135),(680,135),
    (680,232),(670,232),(670,188),(613,188),(613,232),(603,232)], 1)
bpy.ops.wm.save_as_mainfile(filepath=str(root/"assets/blender/cytech.blend"))
bpy.ops.export_scene.gltf(filepath=str(root/"public/ressources/models/cytech.glb"),
                          export_format="GLB", export_apply=True, export_yup=True)
