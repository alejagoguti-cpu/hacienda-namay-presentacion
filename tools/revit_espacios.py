# -*- coding: utf-8 -*-
# Habitaciones/espacios con nombre y centro (m, coordenadas internas del modelo) para etiquetas web
from Autodesk.Revit.DB import *
import json, os
doc = __revit__.ActiveUIDocument.Document
FT = 0.3048
out = []
for r in FilteredElementCollector(doc).OfCategory(BuiltInCategory.OST_Rooms).WhereElementIsNotElementType():
    try:
        if r.Area <= 0 or r.Location is None: continue
        p = r.Location.Point
        nm = r.get_Parameter(BuiltInParameter.ROOM_NAME).AsString() or ""
        out.append({"n": nm, "x": round(p.X * FT, 2), "y": round(p.Y * FT, 2), "z": round(p.Z * FT, 2), "a": round(r.Area * FT * FT, 1), "nivel": r.Level.Name if r.Level else ""})
    except: pass
json.dump(out, open(r"C:\Users\aleja\Documents\namay-presentacion\public\modelo\namay_espacios.json", "w"))
__output__ = {"status": "completed_unverified", "n": len(out), "nombres": sorted(set(o["n"] for o in out))}
