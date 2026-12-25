// Bangunan pulau: satu rencana letak untuk gambar, lahan yang bebas pohon, dan tabrakan.
import type * as THREE from 'three'
import type { Uniforms } from '../glsl'
import { WORLD, heightAt, rng, type Bare } from '../world'
import { makeProps } from './gambar'
import { clearing, makePlaces, type Aturan, type Places } from './letak'
import { setPadat } from './padat'

/** ?bangunan=0 : tanpa bangunan pulau, untuk perbandingan. Bangunan akademi tetap ada */
export const kampung = () => typeof location === 'undefined' ? !(globalThis as { TANPA_BANGUNAN?: boolean }).TANPA_BANGUNAN : new URLSearchParams(location.search).get('bangunan') !== '0'

/** Letak dihitung sekali, tepat sesudah tinggi medan jadi dan sebelum pohonnya ditanam. Panggil sekali untuk tiap dunia, lalu beri `bare`-nya ke buildWorld */
export function rencana(aturan: Aturan = {}, bare?: Bare) {
  let places: Places | undefined, near: ((x: number, z: number) => boolean) | undefined
  const get = () => { if (!places) { places = makePlaces(heightAt, rng(23), WORLD, aturan); setPadat(places, WORLD) } return places }
  return {
    bare: ((x, z) => { near ??= clearing(get(), WORLD); return !!bare?.(x, z) || near(x, z) }) as Bare,
    /** gelap = semua jendela dan lampu padam */
    pasang: (scene: THREE.Scene, uniforms: Uniforms, gelap = false) => makeProps(scene, get(), uniforms, gelap),
    get places() { return get() },
  }
}
export type Rencana = ReturnType<typeof rencana>
