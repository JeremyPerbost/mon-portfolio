"""Render a front preview without changing the saved Blender source."""

import bpy
from mathutils import Vector

for obj in list(bpy.data.objects):
    if obj.type in {"CAMERA", "LIGHT"}:
        bpy.data.objects.remove(obj, do_unlink=True)

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = 640
scene.render.resolution_y = 760
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = r"D:\PROJETS\mon-portfolio\assets\blender\bouclier-preview.png"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0

camera_data = bpy.data.cameras.new("Preview camera")
camera = bpy.data.objects.new("Preview camera", camera_data)
scene.collection.objects.link(camera)
camera.location = (0, 0, 5)
camera_data.type = "ORTHO"
camera_data.ortho_scale = 3.0
scene.camera = camera

for name, location, energy, color, size in (
    ("Key", (2.5, 3, 4), 80, (1, 0.91, 0.78), 4),
    ("Fill", (-3, 0, 3), 50, (0.44, 0.84, 1), 3),
):
    light_data = bpy.data.lights.new(name, "AREA")
    light_data.energy = energy
    light_data.color = color
    light_data.shape = "DISK"
    light_data.size = size
    light = bpy.data.objects.new(name, light_data)
    scene.collection.objects.link(light)
    light.location = location
    light.rotation_euler = (Vector((0, 0, 0)) - light.location).to_track_quat("-Z", "Y").to_euler()

bpy.ops.render.render(write_still=True)
result = {"preview": scene.render.filepath}
