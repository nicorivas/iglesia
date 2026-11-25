# Lo que comparten los árboles hechos en Blender (encina.py, chopo.py, almendro.py, olivo.py, pino.py, sauce.py); el
# olmo (olmo.py) fue la prueba y va aparte, igual que el 23-nov. Cada guion se corre como el olmo:
#   blender -b --factory-startup -P scripts/blender/<especie>.py -- <semilla> <alto> <salida.json>
#
# El estilo es el del olmo: el tronco y las ramas, de un esqueleto de aristas con el modificador Skin (grosor por
# vértice), suavizado una vez y rebajado a pocas caras; la copa, metabolas que se funden en una masa con lóbulos, movidas
# con ruido y rebajadas a caras planas. Cada cara de la copa guarda el tono (manchas de ruido y algo de azar) y la luz
# (la altura en la copa): los colores los pone el motor con la paleta de la especie y la estación (src/serie/arboles.ts).
# Ejes: Blender es Z arriba; se escribe Y arriba (x, z, -y), en metros, con el pie en el origen.
import bpy, bmesh, json, math, random, sys
from mathutils import Vector, noise


def argumentos(alto_tipico):
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    semilla = int(argv[0]) if argv else 1
    alto = float(argv[1]) if len(argv) > 1 else alto_tipico
    salida = argv[2] if len(argv) > 2 else '/tmp/arbol.json'
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return semilla, alto, salida, random.Random(semilla)


def dir_de(az, inc):
    """una dirección: azimut y apertura desde la vertical, en radianes"""
    return Vector((math.sin(inc) * math.cos(az), math.sin(inc) * math.sin(az), math.cos(inc)))


def girar(d, ang, phi):
    """una dirección que se abre `ang` desde d, hacia el lado `phi` alrededor de d"""
    a = Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))
    u = d.cross(a).normalized(); w = d.cross(u)
    return (d * math.cos(ang) + (u * math.cos(phi) + w * math.sin(phi)) * math.sin(ang)).normalized()


class Esqueleto:
    """los vértices y aristas del tronco y las ramas, con el radio de cada vértice"""
    def __init__(self, r0, raiz=(0, 0, 0)):
        self.V, self.E, self.RAD = [Vector(raiz)], [], [r0]

    def nodo(self, p, padre, r):
        self.V.append(Vector(p)); self.E.append((padre, len(self.V) - 1)); self.RAD.append(r)
        return len(self.V) - 1

    def objeto(self, tris, suave=1):
        """la malla con Skin, suavizada y rebajada a unos `tris` triángulos"""
        me = bpy.data.meshes.new('esqueleto'); me.from_pydata([tuple(v) for v in self.V], self.E, [])
        ob = bpy.data.objects.new('tronco', me); bpy.context.scene.collection.objects.link(ob)
        ob.modifiers.new('piel', 'SKIN')
        for i, r in enumerate(self.RAD):
            me.skin_vertices[0].data[i].radius = (r, r)
        me.skin_vertices[0].data[0].use_root = True
        if suave: ob.modifiers.new('suave', 'SUBSURF').levels = suave
        rebajar(ob, tris)
        return ob


def contar(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    m = ob.evaluated_get(dg).to_mesh(); n = sum(len(p.vertices) - 2 for p in m.polygons)
    ob.evaluated_get(dg).to_mesh_clear(); return n


def rebajar(ob, tris):
    n = contar(ob)
    if n > tris: ob.modifiers.new('poco', 'DECIMATE').ratio = tris / n


def ramificar(E, j, p, d, largo, r, nivel, c, R, puntas, ramas=None):
    """una rama desde el nodo j (en p, hacia d), con sus hijas hasta el último nivel. c, por nivel (listas):
    tramos, hijas, abre (radianes), largo (de la hija respecto de la madre), sube (cuánto la tira el sol: + arriba,
    - cuelga), tuerce (cuánto se desvía en cada tramo); 'fino', el radio de la hija respecto de la madre; y 'dentro',
    si va, la forma de la copa (dice si un punto está adentro): la rama que se sale termina ahí, sin hijas."""
    n = c['tramos'][nivel]; q = Vector(p); pts = []
    for s in range(n):
        d = (d + Vector((R.random() - 0.5, R.random() - 0.5, R.random() - 0.5)) * c['tuerce'][nivel]
             + Vector((0, 0, c['sube'][nivel]))).normalized()
        q = q + d * (largo / n)
        rr = r * (1 - 0.45 * (s + 1) / n)
        j = E.nodo(q, j, rr); pts.append((j, q.copy(), d.copy(), rr))
        if c.get('dentro') and not c['dentro'](q): break   # se salió de la forma de la copa: ahí termina
    if ramas is not None: ramas.append((nivel, pts))
    if nivel + 1 >= len(c['tramos']) or len(pts) < n:
        puntas.append((q.copy(), d.copy())); return
    h = c['hijas'][nivel]; h = R.randint(h[0], h[1]) if isinstance(h, (list, tuple)) else h
    phi0 = R.random() * 6.283
    for k in range(h):
        jj, qq, dd, rr = pts[min(len(pts) - 1, int((0.35 + 0.65 * (k + 0.5) / h) * n))]
        dh = girar(dd, c['abre'][nivel] * (0.75 + 0.5 * R.random()), phi0 + k * 2.4 + (R.random() - 0.5) * 0.8)
        ramificar(E, jj, qq, dh, largo * c['largo'][nivel] * (0.8 + 0.4 * R.random()), rr * c['fino'], nivel + 1, c, R, puntas, ramas)
    puntas.append((q.copy(), d.copy()))


class Copa:
    """metabolas que se funden en una masa; elipsoides si llevan escala"""
    def __init__(self, resolucion, umbral):
        self.mb = bpy.data.metaballs.new('copa')
        self.mb.resolution = resolucion; self.mb.render_resolution = resolucion; self.mb.threshold = umbral

    def bola(self, co, radio, escala=None):
        e = self.mb.elements.new(); e.co = Vector(co); e.radius = radio
        if escala:
            e.type = 'ELLIPSOID'; e.size_x, e.size_y, e.size_z = escala
        return e

    def objeto(self, tris, ruido_tam, ruido_fuerza, aplasta=None):
        ob = bpy.data.objects.new('copa_mb', self.mb); bpy.context.scene.collection.objects.link(ob)
        dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); bpy.data.objects.remove(ob)
        if aplasta is not None:                  # nada por debajo de esta altura: el fondo de la copa, plano
            for v in me.vertices:
                if v.co.z < aplasta: v.co.z = aplasta + (v.co.z - aplasta) * 0.15
        copa = bpy.data.objects.new('copa', me); bpy.context.scene.collection.objects.link(copa)
        if ruido_fuerza:
            tex = bpy.data.textures.new('ruido', type='CLOUDS'); tex.noise_scale = ruido_tam
            dsp = copa.modifiers.new('mueve', 'DISPLACE'); dsp.texture = tex; dsp.strength = ruido_fuerza; dsp.mid_level = 0.5
        rebajar(copa, tris)
        return copa


def volcar(obj, tono=None, escala=1.0):
    """triángulos en Y arriba; con tono, cada cara lleva su tono y su luz"""
    dg = bpy.context.evaluated_depsgraph_get()
    m = bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
    bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for x in bm.verts: x.co *= escala
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.004)
    bm.verts.index_update(); bm.verts.ensure_lookup_table()
    v = []
    for x in bm.verts: v += [round(x.co.x, 2), round(x.co.z, 2), round(-x.co.y, 2)]
    f, extra = [], []
    zs = [x.co.z for x in bm.verts] or [0]; z0, z1 = min(zs), max(zs)
    for c in bm.faces:
        if len(c.verts) != 3: continue
        f += [x.index for x in c.verts]
        if tono:
            ctr = sum((x.co for x in c.verts), Vector()) / 3
            extra += [round(min(0.99, max(0, tono(ctr))), 2), round((ctr.z - z0) / max(1e-6, z1 - z0), 2)]
    bm.free()
    return {'v': v, 'f': f, 'tl': extra} if tono else {'v': v, 'f': f}


def manchas(R, tam, azar=0.3):
    """el tono de una cara: manchas grandes de ruido (racimos de un mismo verde) y algo de azar"""
    off = Vector((R.random() * 100, R.random() * 100, R.random() * 100))
    return lambda p: 0.5 + 0.85 * noise.noise(p / tam + off) + (R.random() - 0.5) * azar


def tope(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    m = ob.evaluated_get(dg).to_mesh(); z = max((v.co.z for v in m.vertices), default=0)
    ob.evaluated_get(dg).to_mesh_clear(); return z


def escribir(nombre, salida, alto, semilla, cruz, tronco, copa, tono):
    """el árbol entero se escala para que mida `alto` de verdad (las ramas y el ruido lo hacen crecer un poco)"""
    s = alto / max(tope(tronco), tope(copa))
    cruz = Vector(cruz) * s
    datos = {'alto': alto, 'semilla': semilla, 'cruz': [round(cruz[0], 3), round(cruz[2], 3), round(-cruz[1], 3)],
             'tronco': volcar(tronco, None, s), 'copa': volcar(copa, (lambda p: tono(p / s)) if tono else None, s)}
    with open(salida, 'w') as fh: json.dump(datos, fh, separators=(',', ':'))
    print(nombre, semilla, f'escala {s:.2f} · tronco', len(datos['tronco']['f']) // 3, 'triángulos · copa', len(datos['copa']['f']) // 3,
          'triángulos ->', salida)
