// El aspecto de la serie: la luz, la sombra y el contorno que Nico eligió en el panel «Render» del visor y guardó en el
// Artifact el 22-nov-2026 (colección `aspectos`). Lo usan el visor (src/visor/ajustes.ts, como sus valores de partida)
// y el video (src/serie/main.ts). La web no lo usa: sigue con los valores de src/motor/render.ts.
// Cada valor dice lo que cambia respecto de la web; lo que no está aquí queda como en la web.
import * as THREE from 'three';
import { GR, fill, scene, sun } from '../motor/render';
import { U } from '../motor/material';

export type Valor = number | string | boolean;
export const ELEGIDO: Record<string, Valor> = {
  solFuerza: 2.6, solRumbo: 101, solAltura: 58,              // el sol casi desde el sur y más alto (la web: 2,9; 129°; 48°)
  cieloArriba: '#faebeb', cieloSuelo: '#a68c68',            // un cielo tibio en vez de azulado, y el rebote más claro
  relleno: 1,                                               // la luz de relleno al doble: sombras más abiertas
  sombraBorde: 3,                                           // el borde de la sombra, más blando
  ancho: 0.5, tintaOscura: 0, tintaSat: 1.4,                // el contorno fino, del color de cada cosa, apenas más saturado
  pliegue: 0.75, pliegueAng: 60,                            // menos pliegues dibujados, y más suaves
};

// lo que vale para toda la escena (luces, sombras, contorno y color de la composición); el resto (el ancho del contorno,
// el fondo) depende de quién dibuja y lo pone cada uno. Devuelve false si el valor no es de aquí.
const R = sun.position.length();
const sol = { az: Math.atan2(sun.position.z, sun.position.x), el: Math.asin(sun.position.y / R) };   // rumbo desde el este hacia el sur
const rad = (g: number) => g * Math.PI / 180;
const cielo = () => scene.children.find((o) => (o as THREE.HemisphereLight).isHemisphereLight) as THREE.HemisphereLight;
const gradar = () => { GR.grado.value = GR.expo.value !== 1 || GR.contr.value !== 1 || GR.satu.value !== 1 || GR.calid.value !== 0 ? 1 : 0; };
export function aplicarAspecto(id: string, v: any): boolean {
  switch (id) {
    case 'solFuerza': sun.intensity = v; break;
    case 'solColor': sun.color.set(v); break;
    case 'solRumbo': case 'solAltura': {
      if (id === 'solRumbo') sol.az = rad(v); else sol.el = rad(v);
      sun.position.copy(sun.target.position).add(haciaSol(R)); break;
    }
    case 'cieloFuerza': cielo().intensity = v; break;
    case 'cieloArriba': cielo().color.set(v); break;
    case 'cieloSuelo': cielo().groundColor.set(v); break;
    case 'relleno': fill.intensity = v; break;
    case 'rellenoColor': fill.color.set(v); break;
    case 'sombras': sun.castShadow = v; break;
    case 'sombraBorde': sun.shadow.radius = v; break;
    case 'tintaOscura': GR.inkK.value = 1 - v; break;
    case 'tintaSat': GR.inkG.value = v; break;
    case 'silueta': GR.fSil.value = v; break;
    case 'pliegue': GR.fPlieg.value = v; break;
    case 'pliegueAng': GR.plieg.value = Math.cos(rad(v)); break;   // un pliegue se dibuja donde dos caras se doblan más que esto
    case 'expo': GR.expo.value = v; gradar(); break;
    case 'contr': GR.contr.value = v; gradar(); break;
    case 'satu': GR.satu.value = v; gradar(); break;
    case 'calid': GR.calid.value = v; gradar(); break;
    default: return false;
  }
  return true;
}

const haciaSol = (r: number) => new THREE.Vector3(r * Math.cos(sol.el) * Math.cos(sol.az), r * Math.sin(sol.el), r * Math.cos(sol.el) * Math.sin(sol.az));

// La sombra sigue al cuadro (2-dic). Antes la cámara de sombras del sol era fija: 128 m alrededor de la iglesia y 250 m
// de fondo. Con la villa de Torrelaguna (casi 400 m) los planos lejos de la iglesia quedaban sin sombras, y con el sol
// bajo del alba y del ocaso (11° y 8°) el fondo no alcanzaba: la sombra larga de cada casa se cortaba o no estaba. Ahora,
// en los episodios, se centra en lo que mira la toma, abarca su ancho (nunca menos de los 128 m de antes) y su fondo
// alcanza para el sol que haya. El sesgo se escala con el fondo, para que en metros sea el de antes.
const FIJA = { ext: 64, near: 10, far: 260, bias: -0.0004 };
export function sombraPara(mira: THREE.Vector3, ancho: number) {
  const ext = Math.max(FIJA.ext, ancho * 1.3), se = Math.max(Math.sin(sol.el), 0.1);
  const hondo = ext * Math.sqrt(1 - se * se) / se + ext + 40;            // lo que cubre la caja, a lo largo del rayo de sol
  sun.target.position.set(mira.x, 0, mira.z); sun.target.updateMatrixWorld();
  sun.position.copy(sun.target.position).add(haciaSol(hondo));
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 2 * hondo });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = FIJA.bias * (FIJA.far - FIJA.near) / (2 * hondo - 1);
}
// la de siempre, la de la maqueta del visor y la web
export function sombraFija() {
  sun.target.position.set(0, 0, 0); sun.target.updateMatrixWorld();
  sun.position.copy(haciaSol(R));
  Object.assign(sun.shadow.camera, { left: -FIJA.ext, right: FIJA.ext, top: FIJA.ext, bottom: -FIJA.ext, near: FIJA.near, far: FIJA.far });
  sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = FIJA.bias;
}

// La luz de un plano (episodios: el alba, el mediodía, el anochecer, la lluvia): lo que se puede cambiar de un plano a
// otro, y cómo leer lo que está puesto, para volver a ello. `fondo` es el color del cielo de fondo; lo pone quien dibuja.
export const LUZ = ['solFuerza', 'solColor', 'solRumbo', 'solAltura', 'cieloFuerza', 'cieloArriba', 'cieloSuelo', 'relleno', 'expo', 'contr', 'satu', 'calid'] as const;
export function leerLuz(): Record<string, Valor> {
  const c = cielo(), g = (x: number) => Math.round(x * 1000) / 1000;
  return {
    solFuerza: sun.intensity, solColor: '#' + sun.color.getHexString(), solRumbo: g(sol.az * 180 / Math.PI), solAltura: g(sol.el * 180 / Math.PI),
    cieloFuerza: c.intensity, cieloArriba: '#' + c.color.getHexString(), cieloSuelo: '#' + c.groundColor.getHexString(), relleno: fill.intensity,
    expo: GR.expo.value, contr: GR.contr.value, satu: GR.satu.value, calid: GR.calid.value,
  };
}

// ---------- la atmósfera ----------
// Las vistas lejanas (Nico, 4-dic: «agrega atmósfera para las vistas lejanas»): lo que queda más allá de lo que mira la
// toma se aclara hacia el color del cielo con la distancia, y su contorno se apaga con él (material.ts y los contornos,
// neblina). Es un tinte plano, no un desenfoque (version-final.md, 9.1). Empieza a unos metros detrás del punto que mira
// la toma (lo de adelante queda limpio) y crece con la distancia: a un kilómetro, algo más de un tercio; la sierra
// del fondo, a cuatro, casi toda, salvo que la sierra toma la mitad (ya es pálida). Sin cielo (los insertos), nada.
export const ATMOSFERA = { escala: 2400, tope: 0.8 };
export function atmosfera(cam: THREE.Camera, mira: THREE.Vector3, ancho: number, cielo: THREE.Color | null) {
  const u = U.uNiebla.value;
  if (!cielo) { u.w = 0; return; }
  const d = cam.position.distanceTo(mira);
  u.set(d + Math.max(25, ancho * 0.5), ATMOSFERA.escala, ATMOSFERA.tope, 1);
  U.uNieblaColor.value.set(cielo.r, cielo.g, cielo.b);
}
