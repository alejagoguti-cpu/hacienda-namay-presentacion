# -*- coding: utf-8 -*-
# Exporta la arquitectura a binario para three.js escribiendo en streaming (sin acumular en memoria).
# namay_modelo.bin = por triángulo 10 float32: 9 coords (m; X este proy., Y norte proy., Z arriba) + índice de material
# namay_modelo.json = mats [{color, alpha}], porcat, bbox, norte, niveles
from Autodesk.Revit.DB import *
from System.IO import FileStream, FileMode, BinaryWriter
import json, os
doc = __revit__.ActiveUIDocument.Document
OUT = r"C:\Users\aleja\Documents\namay-presentacion\public\modelo"
if not os.path.isdir(OUT): os.makedirs(OUT)
FT = 0.3048
CATS = ["OST_Walls", "OST_Floors", "OST_Roofs", "OST_Columns", "OST_StructuralColumns", "OST_StructuralFraming", "OST_Stairs",
        "OST_Railings", "OST_Windows", "OST_Doors", "OST_CurtainWallPanels", "OST_CurtainWallMullions",
        "OST_StructuralFoundation", "OST_Fascia", "OST_Gutter", "OST_RoofSoffit", "OST_Ramps"]
opt = Options(); opt.DetailLevel = ViewDetailLevel.Coarse; opt.ComputeReferences = False
fs = FileStream(os.path.join(OUT, "namay_modelo.bin"), FileMode.Create)
bw = BinaryWriter(fs)
mats = []; matidx = {}; matcache = {}
bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
ntri = [0]
def mat(mid):
    k = mid.Value
    if k in matcache: return matcache[k]
    m = doc.GetElement(mid)
    if m is None or not isinstance(m, Material): key = ("#b9b2a6", 1.0)
    else:
        c = m.Color
        key = ("#%02x%02x%02x" % (c.Red, c.Green, c.Blue) if c.IsValid else "#b9b2a6", round(1.0 - m.Transparency / 100.0, 2))
    if key not in matidx: matidx[key] = len(mats); mats.append({"color": key[0], "alpha": key[1]})
    matcache[k] = matidx[key]
    return matcache[k]
def tri(t, mi):
    for j in range(3):
        v = t.get_Vertex(j); x = v.X * FT; y = v.Y * FT; z = v.Z * FT
        bw.Write(float(x)); bw.Write(float(y)); bw.Write(float(z))
        if x < bb[0]: bb[0] = x
        if y < bb[1]: bb[1] = y
        if z < bb[2]: bb[2] = z
        if x > bb[3]: bb[3] = x
        if y > bb[4]: bb[4] = y
        if z > bb[5]: bb[5] = z
    bw.Write(float(mi)); ntri[0] += 1
from System import Single
def tri(t, mi):
    for j in range(3):
        v = t.get_Vertex(j); x = v.X * FT; y = v.Y * FT; z = v.Z * FT
        bw.Write(Single(x)); bw.Write(Single(y)); bw.Write(Single(z))
        if x < bb[0]: bb[0] = x
        if y < bb[1]: bb[1] = y
        if z < bb[2]: bb[2] = z
        if x > bb[3]: bb[3] = x
        if y > bb[4]: bb[4] = y
        if z > bb[5]: bb[5] = z
    bw.Write(Single(mi)); ntri[0] += 1
def geo(g):
    for o in g:
        if isinstance(o, Solid):
            for f in o.Faces:
                try:
                    mi = mat(f.MaterialElementId); ms = f.Triangulate(0.25)
                except: continue
                for i in range(ms.NumTriangles): tri(ms.get_Triangle(i), mi)
        elif isinstance(o, GeometryInstance): geo(o.GetInstanceGeometry())
        elif isinstance(o, Mesh):
            mi = mat(o.MaterialElementId)
            for i in range(o.NumTriangles): tri(o.get_Triangle(i), mi)
porcat = {}
# caja del edificio (muros, pisos, cubiertas) para descartar lo lejano
eb = [1e9, 1e9, -1e9, -1e9]
for cn in ["OST_Walls", "OST_Floors", "OST_Roofs"]:
    for e in FilteredElementCollector(doc).OfCategory(getattr(BuiltInCategory, cn)).WhereElementIsNotElementType():
        b = e.get_BoundingBox(None)
        if b is None: continue
        eb = [min(eb[0], b.Min.X), min(eb[1], b.Min.Y), max(eb[2], b.Max.X), max(eb[3], b.Max.Y)]
fam = {}
def dentro(e):
    b = e.get_BoundingBox(None)
    if b is None: return False
    m = 15 / FT
    return b.Min.X > eb[0] - m and b.Max.X < eb[2] + m and b.Min.Y > eb[1] - m and b.Max.Y < eb[3] + m
try:
    for cn in CATS:
        if not hasattr(BuiltInCategory, cn): continue
        els = FilteredElementCollector(doc).OfCategory(getattr(BuiltInCategory, cn)).WhereElementIsNotElementType().ToElements()
        n0 = ntri[0]
        for e in els:
            try:
                if not dentro(e): continue
                n1 = ntri[0]
                g = e.get_Geometry(opt)
                if g: geo(g)
                if cn == "OST_GenericModel":
                    fn = e.Symbol.FamilyName if hasattr(e, "Symbol") and e.Symbol else e.Name
                    fam[fn] = fam.get(fn, 0) + ntri[0] - n1
            except: pass
        porcat[cn[4:]] = [els.Count, ntri[0] - n0]
finally:
    bw.Close(); fs.Close()
pp = doc.ActiveProjectLocation.GetProjectPosition(XYZ.Zero)
meta = {"mats": mats, "porcat": porcat, "bbox": [bb[:3], bb[3:]], "norte": pp.Angle * 57.29578, "tri": ntri[0], "z0": [l.Elevation * FT for l in FilteredElementCollector(doc).OfClass(Level) if l.Name.startswith("Nivel 0")][0],
        "niveles": sorted([[l.Name, round(l.Elevation * FT, 3)] for l in FilteredElementCollector(doc).OfClass(Level)], key=lambda x: x[1])}
f = open(os.path.join(OUT, "namay_modelo.json"), "w"); f.write(json.dumps(meta)); f.close()
__output__ = {"status": "completed_unverified", "tri": ntri[0], "mats": len(mats), "porcat": porcat, "bbox": meta["bbox"], "norte": meta["norte"], "niveles": meta["niveles"], "fam": sorted(fam.items(), key=lambda x: -x[1])[:15], "mb": round(os.path.getsize(os.path.join(OUT, "namay_modelo.bin")) / 1e6, 1)}
