/** Silhouettes supported by `YlfCuteCloud`. */
export const ylfCuteCloudShapes = [
  'round',
  'long',
  'small',
] as const

export type YlfCuteCloudShape = typeof ylfCuteCloudShapes[number]
export type YlfCuteCloudMood = 'calm' | 'happy'

export interface YlfCuteCloudLook {
  /** Horizontal gaze direction, clamped to `-1..1`. */
  x: number
  /** Vertical gaze direction, clamped to `-1..1`. */
  y: number
}
