// El aspecto de la serie: la luz, la sombra y el contorno que Nico eligió en el panel «Render» del visor y guardó en el
// Artifact el 22-nov-2026 (colección `aspectos`). Lo usan el visor (src/visor/ajustes.ts, como sus valores de partida)
// y el video (src/serie/main.ts). La web no lo usa: sigue con los valores de src/motor/render.ts.
// Cada valor dice lo que cambia respecto de la web; lo que no está aquí queda como en la web.
import type * as THREE from 'three';
import { GR, fill, scene, sun } from '../motor/render';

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
      sun.position.set(R * Math.cos(sol.el) * Math.cos(sol.az), R * Math.sin(sol.el), R * Math.cos(sol.el) * Math.sin(sol.az)); break;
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
