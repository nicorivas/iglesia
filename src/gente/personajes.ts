// Los personajes de la biblia con su aspecto (y su nariz, que no cambia con la edad) (version-final.md §5.4): cada uno con su color de Catppuccin Latte, que no
// cambia en toda su vida, y su silueta (sombrero, ropa). La ropa y los sombreros son una propuesta para leerse de lejos,
// ⟨por verificar⟩ contra la investigación de la gente. Los coros (cuadrilla, peones, mozas) visten tonos de tierra.
import type { Aspecto } from './personaje';

export const COLOR = {
  pero: 0x179299, lope: 0x8839ef, guillen: 0xfe640b, diego: 0x209fb5, ines: 0xe64553, acan: 0xdf8e1d,
  gonzalo: 0x40a02b, cura: 0x7287fd, samuel: 0x04a5e5, farax: 0xdd7878, sancho: 0x8a5a3c, catalina: 0xea76cb,
  madre: 0xdc8a78,
};
const CANO = 0x938a80, CASTANO = 0x5a3b26, NEGRO = 0x2e2622;   // entrecano: un gris tibio, que no se lea como metal

// la edad cambia el pelo: canas desde los 50, blanco desde los 65
const pelo = (edad: number, base: number, forma: 'corto' | 'largo' | 'calvo' | 'recogido' = 'corto') => ({ color: edad >= 65 ? 0xd8d2c8 : edad >= 50 ? CANO : base, forma });

export function aspecto(quien: keyof typeof COLOR, año: number): Aspecto {
  switch (quien) {
    case 'pero': {                       // nace en 1426; caperuza de joven, bonete de maestro desde 1485; de niño, crece
      const edad = año - 1426, maestro = año >= 1485;
      return { altura: edad < 16 ? Math.min(1.5, 0.85 + 0.05 * edad) : 1.66, tunica: COLOR.pero, calzas: 0x2c3a5c, pelo: pelo(edad, CASTANO, edad > 60 ? 'calvo' : 'corto'),
        barba: edad >= 26 ? 'corta' : null, sombrero: maestro ? 'bonete' : 'caperuza', colorSombrero: maestro ? 0x1c5c60 : COLOR.pero,
        delantal: maestro || edad < 14 ? null : 0x8a6440, larga: maestro, nariz: 'recta' };   // (el delantal, de aprendiz: desde 1440)
    }
    case 'lope': {                       // nace hacia 1392; ropa larga, bonete alto
      const edad = año - 1392;
      return { altura: 1.64, tunica: COLOR.lope, larga: true, pelo: pelo(edad, CASTANO), barba: 'larga', sombrero: 'bonete', colorSombrero: 0x3b2a55, manto: 0x4a3a66, nariz: 'aguileña', cejas: 'gruesas' };
    }
    case 'guillen': return { altura: 1.7, tunica: COLOR.guillen, calzas: 0x3b2f2f, pelo: pelo(año - 1440, NEGRO), barba: 'corta', sombrero: 'ala', colorSombrero: 0x3b2f2f , nariz: 'larga' };
    case 'diego': return { altura: 1.68, tunica: COLOR.diego, larga: true, pelo: pelo(año - 1400, CASTANO), sombrero: 'gorro', colorSombrero: 0x1d4f5a, complexion: 1.12 , nariz: 'gorda' };
    case 'ines': return { altura: 1.58, mujer: true, tunica: COLOR.ines, larga: true, sombrero: 'toca', colorSombrero: 0xf4f0e6, manto: 0x7a2630 , nariz: 'recta' };
    case 'acan': return { altura: 1.7, tunica: COLOR.acan, calzas: 0x5a4a30, pelo: pelo(año - 1430, NEGRO), barba: 'corta', sombrero: 'capirote', colorSombrero: 0xa85f1a, complexion: 1.15 , nariz: 'boton' };
    case 'gonzalo': return { altura: 1.66, tunica: COLOR.gonzalo, calzas: 0x6a5a40, pelo: pelo(año - 1405, CASTANO), barba: 'corta', sombrero: 'paja', colorSombrero: 0xe3c56c, delantal: 0xe8e2d2 , nariz: 'chata' };
    case 'cura': return { altura: 1.62, tunica: 0x2f2a3a, larga: true, pelo: pelo(año - 1380, CASTANO, 'calvo'), sombrero: 'bonete', colorSombrero: 0x2f2a3a, manto: COLOR.cura , nariz: 'larga' };
    case 'samuel': return { altura: 1.67, tunica: COLOR.samuel, larga: true, pelo: pelo(año - 1430, NEGRO), barba: 'larga', sombrero: 'gorro', colorSombrero: 0x1f4a6a , nariz: 'recta' };
    case 'farax': return { altura: 1.69, tunica: COLOR.farax, calzas: 0x4a3a3a, pelo: pelo(año - 1420, NEGRO), barba: 'corta', sombrero: 'gorro', colorSombrero: 0x6a3a3a, delantal: 0x6a4a32, complexion: 1.18 , nariz: 'gorda' };
    case 'sancho': return { altura: 1.66, tunica: COLOR.sancho, calzas: 0x5a4a30, pelo: pelo(año - 1420, CASTANO), barba: 'corta', sombrero: 'paja', colorSombrero: 0xd9b860 , nariz: 'boton' };
    case 'catalina': {                   // nace en 1432; de niña, con trenza y sin toca
      const edad = año - 1432;
      if (edad < 13) return { altura: 0.8 + 0.055 * edad, mujer: true, tunica: COLOR.catalina, larga: true, pelo: { color: CASTANO, forma: 'trenza' }, nariz: 'chata' };
      return { altura: 1.56, mujer: true, tunica: COLOR.catalina, larga: true, pelo: pelo(edad, CASTANO, 'recogido'), sombrero: 'toca', colorSombrero: 0xf1ebdd, delantal: 0xe8e2d2 , nariz: 'chata' };
    }
    // la madre de Pero: viuda desde 1432 (su marido está enterrado junto a la puerta de la iglesia vieja), con la toca
    // de lienzo y el manto oscuro
    case 'madre': return { altura: 1.55, mujer: true, tunica: COLOR.madre, saya: 0x8a5a4c, larga: true, pelo: pelo(año - 1400, CASTANO, 'recogido'), sombrero: 'toca', colorSombrero: 0xd6cec2, manto: 0x5a4844, delantal: 0xd8d0c0, nariz: 'recta' };
  }
}
// los coros: tonos de tierra
export const CORO = [0x9a8466, 0x8a7a5a, 0xa08a6a, 0x7f7462, 0xa89a7a, 0x8c6f55, 0x96886c];
