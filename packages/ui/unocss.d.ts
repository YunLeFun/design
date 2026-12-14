export interface YunlefunThemeColors {
  [key: string]: string | YunlefunThemeColors
}

export interface YunlefunPreset {
  name: string
  rules: Array<[string, Record<string, string>]>
  theme: {
    colors: YunlefunThemeColors
    radius: Record<string, string>
    font: Record<string, string>
    shadow: Record<string, string>
  }
}

export declare function presetYunlefun(): YunlefunPreset
export default presetYunlefun
