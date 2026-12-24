// Bangunan pulau. Masih contoh yang menunggu persetujuan: hanya tampil dengan ?bangunan=1.
import type * as THREE from 'three'
import type { Uniforms } from '../glsl'
import { WORLD, heightAt, rng, type Bare } from '../world'
import { makeProps } from './gambar'
import { clearing, makePlaces, type Aturan, type Places } from './letak'

export const bangunan = () => new URLSearchParams(location.search).has('bangunan')

/** letak dihitung sekali, tepat sesudah tinggi medan jadi dan sebelum pohonnya ditanam */
export function rencana(aturan: Aturan = {}, bare?: Bare) {
  let places: Places | undefined, near: ((x: number, z: number) => boolean) | undefined
  const get = () => (places ??= makePlaces(heightAt, rng(23), WORLD, aturan))
  return {
    bare: ((x, z) => !!bare?.(x, z) || (near ??= clearing(get(), WORLD))(x, z)) as Bare,
    pasang: (scene: THREE.Scene, uniforms: Uniforms) => makeProps(scene, get(), uniforms),
    get places() { return get() },
  }
}
export type Rencana = ReturnType<typeof rencana>
