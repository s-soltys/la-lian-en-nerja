import * as THREE from 'three';
import { PAK, centerPak, geoFrom, loadPaks, metaFrom, partFrom, repaint, type PakKey } from '@kids/core/asset-store';
import { MAT } from '@kids/core/look';

const PACKS: readonly PakKey[] = ['props', 'kit', 'nature', 'extra', 'people', 'pila', 'zabawki', 'town'];
const SHELVES: readonly PakKey[] = ['pila', 'zabawki', 'props', 'kit', 'nature', 'extra', 'town'];

/** Loads only the shared .pakz packs Kart needs into @kids/core's shared PAK store. */
export async function loadKartAssets(progress: (done: number) => void) {
  await loadPaks(PACKS, progress);
  if (PAK.town) centerPak(PAK.town);
}

export const kGeo = (id: string): THREE.BufferGeometry => geoFrom(id, SHELVES);
export const kMeta = (id: string): Record<string, any> => metaFrom(id, SHELVES);
export const kPart = (id: string, mat: THREE.Material = MAT): THREE.Mesh => partFrom(id, mat, SHELVES);
export const kRepaint = repaint;
