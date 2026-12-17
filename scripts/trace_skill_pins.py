"""Trace skill logo contours for create_skill_pins.py. Requires opencv-python and resvg-py."""
from pathlib import Path
import tempfile, json, re
import cv2
import numpy as np
from resvg_py import svg_to_bytes

root = Path(__file__).resolve().parents[1]
folder = Path(tempfile.gettempdir()) / "jp-skill-contours"
folder.mkdir(exist_ok=True)
icons = re.findall(r'icones_competences/([^"]+)', (root/"src/pages/Home.js").read_text(encoding="utf-8"))
pins = {}
for filename in icons:
    path = root/"public/ressources/icones_competences"/filename
    if path.suffix == ".svg":
        data = svg_to_bytes(svg_path=str(path), width=512)
        path = folder / (filename + ".png")
        path.write_bytes(data)
    image = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
    h,w = image.shape[:2]
    scale = 360/max(w,h)
    raster = cv2.resize(image, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    mask = np.min(raster[:,:,:3],axis=2)<230
    if raster.shape[2] == 4 and raster[0,0,3]<64:
        mask = raster[:,:,3]>110
    mask = np.pad(mask.astype("uint8")*255,80)
    x,y,bw,bh = cv2.boundingRect(mask)
    radius = max(bw,bh)
    # Close fine gaps in lettering. Disconnected marks share one backing plate.
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(39,39))
    mask = cv2.dilate(mask,k)
    mask = cv2.morphologyEx(mask,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(63,63)))
    contours,_ = cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    contour = max(contours,key=cv2.contourArea)
    if len(contours)>1 or filename.startswith(("java.","cisco","Amazon","docker","CSS","html")):
        contour = cv2.convexHull(np.concatenate(contours))
    contour = cv2.approxPolyDP(contour,1.3,True).reshape(-1,2)
    if cv2.contourArea(contour,oriented=True)>0:
        contour = contour[::-1]
    center = np.array([x+bw/2,y+bh/2])
    points = (contour-center)*[2,-2]/radius
    pins[filename] = dict(points=points.round(5).tolist(),path=str(path),
        center=(center-80).tolist(),size=[w*scale,h*scale],radius=radius)
    print(filename,len(points),bw,bh)
(folder/"pins.json").write_text(json.dumps(pins),encoding="utf-8")
