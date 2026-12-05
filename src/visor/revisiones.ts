// «Revisiones» del visor: las rondas en que Nico miró algo y dijo qué cambiar, con lo que se hizo y cómo quedó (antes
// y después). Cada ronda es una página propia en serie/revisiones/<id>/index.html, con sus imágenes adentro, y la lista
// está en serie/revisiones/indice.json; el visor la muestra en un marco, sin tocar su estilo. Solo en el Artifact
// privado: la página pública del sitio no las trae (son conversaciones de trabajo).
const $ = (id: string) => document.getElementById(id) as HTMLElement;

export interface Ronda { id: string; fecha: string; titulo: string; resumen: string }
// dónde están: con `npm run dev`, en la carpeta del repositorio; en el Artifact, publicadas al lado del visor
const BASE = import.meta.env.DEV ? '/serie/revisiones/' : 'revisiones/';

export function armarRevisiones() {
  let rondas: Ronda[] | null = null, actual = '';
  const marco = $('doc-marco') as HTMLIFrameElement;
  async function cargar(): Promise<Ronda[]> {
    if (rondas) return rondas;
    try { const r = await fetch(BASE + 'indice.json'); rondas = r.ok ? await r.json() : []; } catch { rondas = []; }
    return rondas!;
  }
  return {
    cargar,
    get actual() { return actual; },
    // muestra una ronda (o la última, si no se dice cuál)
    async mostrar(id?: string) {
      const L = await cargar();
      const r = L.find((x) => x.id === id) ?? L[0];
      if (!r) { marco.removeAttribute('srcdoc'); $('doc-vacio').hidden = false; return null; }
      $('doc-vacio').hidden = true;
      // (la página se lee con fetch y va al marco como srcdoc, con su carpeta de base para el video: dentro del Artifact,
      // fetch de lo publicado al lado es lo seguro)
      if (r.id !== actual) {
        actual = r.id;
        const dir = new URL(BASE + r.id + '/', location.href).href;
        try { const t = await (await fetch(dir + 'index.html')).text(); marco.srcdoc = t.replace(/<head>/i, `<head><base href="${dir}">`); }
        catch { marco.srcdoc = '<p style="font:15px sans-serif;padding:24px">No se pudo abrir esta revisión.</p>'; }
      }
      return r;
    },
  };
}
