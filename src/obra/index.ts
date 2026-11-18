// La obra entera como una sola malla. El orden importa: el azar de la escena es una sola secuencia (ver util.ts).
import { scene } from '../motor/render';
import { S } from './escena';
import { construirTerreno, construirArboles } from './terreno';
import { construirPueblo } from './pueblo';
import { construirObrador } from './obrador';
import { construirMuros } from './muros';
import { construirContrafuertes } from './contrafuertes';
import { construirTejado } from './tejado';
import { construirBovedas } from './bovedas';
import { construirTorre } from './torre';
import { construirSuelo, construirPrimeraPiedra, construirUltimaEtapa } from './final';
import { construirAndamios } from './andamios';
import { construirCimientos, construirCuerdaNudos } from './cimientos';
import { construirPasto } from './pasto';

export function construirObra() {
  construirTerreno(); construirArboles(); construirPueblo(); construirObrador(); construirMuros();
  construirContrafuertes(); construirTejado(); construirBovedas(); construirTorre(); construirSuelo();
  construirAndamios(); construirCimientos(); construirCuerdaNudos(); construirPrimeraPiedra(); construirUltimaEtapa();
  construirPasto();
  const church = S.mesh();
  scene.add(church);
  return church;
}
