# -*- coding: utf-8 -*-
# Exporta una vista 3D de Revit con materiales reales (color + textura + UV) vía CustomExporter.
# Salida: <OUT>/<nombre>.bin  (bloques: int32 mat, int32 nv, int32 nt, nv*3 f32 pos (m, Z arriba), nv*3 f32 normales, nv*2 f32 uv(ft), nt*3 int32)
#         <OUT>/<nombre>.json (materiales con color, transparencia, brillo, textura y escala real)
from Autodesk.Revit.DB import *
from Autodesk.Revit.DB.Visual import *
from System.IO import FileStream, FileMode, BinaryWriter
from System import Single
import json, os
doc = __revit__.ActiveUIDocument.Document
OUT = r"C:\Users\aleja\Documents\namay-presentacion\raw\glb"
if not os.path.isdir(OUT): os.makedirs(OUT)
VISTAS = [(824893, 'hotel_full')]  # «3D - Solo Hotel (Realista)», 2798 elementos
SALTAR = set([int(BuiltInCategory.OST_Topography), int(BuiltInCategory.OST_Planting), int(BuiltInCategory.OST_Entourage), int(BuiltInCategory.OST_Site), int(BuiltInCategory.OST_Cameras), int(BuiltInCategory.OST_Levels), int(BuiltInCategory.OST_Grids)])
try: SALTAR.add(int(BuiltInCategory.OST_Toposolid))
except: pass
FT = 0.3048

def prop_tex(asset, nombre):
    try:
        p = asset.FindByName(nombre)
        if p is None or p.NumberOfConnectedProperties == 0: return None
        a = p.GetSingleConnectedAsset()
        if a is None: return None
        r = {}
        for k in ['unifiedbitmap_Bitmap']:
            q = a.FindByName(k)
            if q is not None: r['path'] = q.Value
        for k in ['texture_RealWorldScaleX', 'texture_RealWorldScaleY', 'texture_RealWorldOffsetX', 'texture_RealWorldOffsetY', 'texture_WAngle', 'texture_UScale', 'texture_VScale', 'texture_UOffset', 'texture_VOffset']:
            q = a.FindByName(k)
            if q is not None:
                try:
                    r[k] = q.Value
                    try: r[k + '_u'] = str(q.GetUnitTypeId().TypeId)
                    except: pass
                except: pass
        return r if 'path' in r else None
    except Exception as e:
        return None

def info_asset(m):
    d = {}
    try:
        ae = doc.GetElement(m.AppearanceAssetId)
        if ae is None: return d
        a = ae.GetRenderingAsset()
        d['clase'] = a.Name
        for nm in ['generic_diffuse', 'opaque_albedo', 'ceramic_color', 'metal_color', 'plasticvinyl_color', 'wallpaint_color', 'hardwood_color', 'masonrycmu_color', 'stone_color', 'concrete_color', 'glazing_transmittance_map', 'water_tint_color', 'mirror_tintcolor', 'solidglass_transmittance_custom_color']:
            t = prop_tex(a, nm)
            if t: d['tex'] = t; d['texprop'] = nm; break
        for nm in ['generic_bump_map', 'ceramic_bump_map', 'hardwood_imperfections_shader', 'stone_bump_map', 'masonrycmu_pattern_map', 'concrete_bump_map']:
            t = prop_tex(a, nm)
            if t: d['bump'] = t; break
        for nm in ['generic_diffuse', 'ceramic_color', 'metal_color', 'opaque_albedo', 'plasticvinyl_color', 'wallpaint_color', 'glazing_transmittance_color', 'solidglass_transmittance_custom_color', 'mirror_tintcolor']:
            q = a.FindByName(nm)
            try:
                if q is not None and hasattr(q, 'GetValueAsColor'):
                    cc = q.GetValueAsColor(); d['difuso'] = '#%02x%02x%02x' % (cc.Red, cc.Green, cc.Blue); d['difprop'] = nm; break
            except: pass
        for nm in ['metal_type', 'ceramic_type', 'generic_glossiness', 'generic_reflectivity_at_0deg', 'generic_is_metal', 'generic_transparency']:
            q = a.FindByName(nm)
            if q is not None:
                try: d[nm] = q.Value
                except: pass
    except Exception as e:
        d['err'] = str(e)
    return d

class Ctx(IExportContext):
    __namespace__ = 'NamayExpGLB'
    def __init__(self, bw):
        self.bw = bw; self.pila = [Transform.Identity]; self.mats = []; self.idx = {}; self.cur = 0; self.nt = 0; self.elem = None; self.cat = {}
    def Start(self): return True
    def Finish(self): pass
    def IsCanceled(self): return False
    def OnViewBegin(self, node): return RenderNodeAction.Proceed
    def OnViewEnd(self, eid): pass
    def OnElementBegin(self, eid):
        self.elem = eid
        try:
            e0 = doc.GetElement(eid)
            if e0 is not None and eid.Value not in self.cat:
                fam = ''
                try: fam = e0.Symbol.Family.Name
                except: pass
                self.cat[eid.Value] = [e0.Category.Name if e0.Category else '', fam, e0.Name]
        except: pass
        try:
            e = doc.GetElement(eid)
            if e is not None and e.Category is not None and e.Category.Id.Value in SALTAR: return RenderNodeAction.Skip
        except: pass
        return RenderNodeAction.Proceed
    def OnElementEnd(self, eid): pass
    def OnInstanceBegin(self, node): self.pila.append(self.pila[-1].Multiply(node.GetTransform())); return RenderNodeAction.Proceed
    def OnInstanceEnd(self, node): self.pila.pop()
    def OnLinkBegin(self, node): self.pila.append(self.pila[-1].Multiply(node.GetTransform())); return RenderNodeAction.Proceed
    def OnLinkEnd(self, node): self.pila.pop()
    def OnFaceBegin(self, node): return RenderNodeAction.Proceed
    def OnFaceEnd(self, node): pass
    def OnLight(self, node): pass
    def OnRPC(self, node): pass
    def OnMaterial(self, node):
        mid = node.MaterialId.Value
        c = node.Color
        key = (mid, c.Red, c.Green, c.Blue, round(node.Transparency, 2))
        if key not in self.idx:
            m = doc.GetElement(node.MaterialId)
            d = {'id': mid, 'nombre': m.Name if m is not None else '', 'color': '#%02x%02x%02x' % (c.Red, c.Green, c.Blue) if c.IsValid else '#bbbbbb',
                 'transp': node.Transparency, 'brillo': node.Glossiness, 'suave': node.Smoothness}
            if m is not None and isinstance(m, Material):
                d.update(info_asset(m))
                try: d['colorMat'] = '#%02x%02x%02x' % (m.Color.Red, m.Color.Green, m.Color.Blue)
                except: pass
            self.idx[key] = len(self.mats); self.mats.append(d)
        self.cur = self.idx[key]
    def OnPolymesh(self, node):
        T = self.pila[-1]; bw = self.bw
        pts = node.GetPoints(); nv = pts.Count; nf = node.NumberOfFacets
        nrm = node.GetNormals(); uvs = node.GetUVs()
        porpunto = node.DistributionOfNormals == DistributionOfNormals.AtEachPoint
        bw.Write(int(self.cur)); bw.Write(int(self.elem.Value if self.elem is not None else -1)); bw.Write(int(nv)); bw.Write(int(nf))
        for p in pts:
            q = T.OfPoint(p); bw.Write(Single(q.X * FT)); bw.Write(Single(q.Y * FT)); bw.Write(Single(q.Z * FT))
        n0 = T.OfVector(nrm[0]) if nrm.Count else XYZ.BasisZ
        for k in range(nv):
            n = T.OfVector(nrm[k]) if (porpunto and k < nrm.Count) else n0
            bw.Write(Single(n.X)); bw.Write(Single(n.Y)); bw.Write(Single(n.Z))
        for k in range(nv):
            if k < uvs.Count: bw.Write(Single(uvs[k].U)); bw.Write(Single(uvs[k].V))
            else: bw.Write(Single(0.0)); bw.Write(Single(0.0))
        for f in node.GetFacets():
            bw.Write(int(f.V1)); bw.Write(int(f.V2)); bw.Write(int(f.V3))
        self.nt += nf

res = {}
for vid, nom in VISTAS:
    v = doc.GetElement(ElementId(vid))
    fs = FileStream(os.path.join(OUT, nom + '.bin'), FileMode.Create); bw = BinaryWriter(fs)
    c = Ctx(bw)
    ex = CustomExporter(doc, c); ex.IncludeGeometricObjects = False
    try:
        ex.Export(v)
    finally:
        bw.Close(); fs.Close()
    with open(os.path.join(OUT, nom + '.json'), 'w') as f:
        json.dump({'vista': vid, 'mats': c.mats, 'tris': c.nt, 'formato': 'f32+elem', 'elementos': dict((str(k), v) for k, v in c.cat.items())}, f, indent=1, default=str)
    res[nom] = {'tris': c.nt, 'mats': len(c.mats), 'contex': sum(1 for m in c.mats if 'tex' in m)}
__output__ = {'status': 'completed_unverified', 'summary': str(res)}
