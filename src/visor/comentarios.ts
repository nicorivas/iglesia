// Los comentarios del visor, dentro del Artifact (Nico, 5-dic: «el principal objetivo de diseño es que sea fácil
// entregar feedback»): «Comentar» abre el cuadro de comentario de claude.ai sobre lo que se está mirando, y el
// comentario queda anclado a eso por su nombre (la dirección: pieza-lope, plano-e0-mercado, obra, revision-…), con lo
// demás (el año, la pose, la luz, el segundo del plano, la cámara) en la línea de detalle, que lee Claude. Con «Enviar
// a Claude» llega a la conversación que trabaja la serie. Desde la lista de comentarios de claude.ai, abrir uno lleva
// el visor a lo comentado. En el modo de comentar de claude.ai, un clic sobre la escena comenta ahí.
//
// Fuera del Artifact (con `npm run dev`, o la página del sitio) no hay comentarios: el botón no se ve.
const $ = (id: string) => document.getElementById(id) as HTMLElement;

export interface Lugar { ancla: string; etiqueta: string; detalle: string }
interface Hilo { id: string; anchor: string; resolved: boolean; active: boolean }

export interface Zona { el: HTMLElement; x: number; y: number; w: number; h: number }   // lo que recibe los clics y dónde está, en la ventana
export function armarComentarios(o: { lugar: () => Lugar; ir: (ancla: string) => void; zona: () => Zona }) {
  const boton = $('comentar');
  let ca: any = null, hilos: Hilo[] = [], modo = false;
  // los alfileres de los hilos de lo que se mira, en fila arriba a la izquierda del lugar libre
  function colocar() {
    if (!ca) return;
    const aqui = o.lugar().ancla, r = o.zona(), mapa: Record<string, { x: number; y: number } | null> = {};
    let k = 0;
    for (const h of hilos) mapa[h.id] = h.anchor === aqui || h.anchor.startsWith(aqui + '/') ? { x: r.x + window.scrollX + 28 + 30 * k++, y: r.y + window.scrollY + 28 } : null;
    try { ca.placed(mapa); } catch { /* el visor sigue sin alfileres */ }
  }
  async function componer(at: Element | { x: number; y: number }) {
    if (!ca) return;
    const L = o.lugar();
    try { await ca.compose(L.ancla, at, { label: L.etiqueta.slice(0, 120), detail: L.detalle.slice(0, 500) }); } catch { /* el cuadro no se abrió: no se reintenta */ }
  }
  void (async () => {
    const cl = (window as any).claude;
    const cm = cl && typeof cl.use === 'function' ? await cl.use('comments').catch(() => null) : null;
    if (!cm || typeof cm.customAnchors !== 'function') return;
    try {
      ca = await cm.customAnchors({
        mode: (on: boolean) => { modo = on; if (!on) { hilos = []; colocar(); } },
        threads: (lista: Hilo[]) => { hilos = lista; colocar(); },
        reveal: (id: string) => { const h = hilos.find((x) => x.id === id); if (h) { o.ir(h.anchor.split('/')[0]); window.setTimeout(colocar, 300); } },
      });
    } catch { ca = null; return; }
    boton.hidden = false;
    boton.onclick = () => { const r = o.zona(); void componer({ x: r.x + r.w / 2 + window.scrollX, y: r.y + r.h / 2 + window.scrollY }); };
    // en el modo de comentar, un clic en la escena comenta ahí
    for (const id of ['c', 'doc']) document.getElementById(id)?.addEventListener('click', (ev) => { if (modo) void componer({ x: ev.pageX, y: ev.pageY }); });
    window.addEventListener('resize', colocar);
  })();
  return { colocar };
}
