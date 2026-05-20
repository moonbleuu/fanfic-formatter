import type { FontEntry } from '../types'

export const fontLibrary: FontEntry[] = [
  // 宋体类
  { name: 'Noto Serif SC', family: 'song', category: 'song', commercial: true, source: 'google' },
  { name: '方正书宋', family: 'song', category: 'song', commercial: false, source: 'builtin' },
  { name: '华文宋体', family: 'song', category: 'song', commercial: true, source: 'system' },
  { name: '方正宋三', family: 'song', category: 'song', commercial: false, source: 'builtin' },

  // 黑体类
  { name: 'Noto Sans SC', family: 'hei', category: 'hei', commercial: true, source: 'google' },
  { name: '阿里巴巴普惠体', family: 'hei', category: 'hei', commercial: true, source: 'builtin' },
  { name: 'HarmonyOS Sans', family: 'hei', category: 'hei', commercial: true, source: 'builtin' },
  { name: 'MiSans', family: 'hei', category: 'hei', commercial: true, source: 'builtin' },
  { name: '方正黑体', family: 'hei', category: 'hei', commercial: false, source: 'builtin' },
  { name: '华文黑体', family: 'hei', category: 'hei', commercial: true, source: 'system' },

  // 楷体类
  { name: '方正楷体', family: 'kai', category: 'kai', commercial: false, source: 'builtin' },
  { name: '华文楷体', family: 'kai', category: 'kai', commercial: true, source: 'system' },

  // 圆体类
  { name: 'GenRyuMin', family: 'yuan', category: 'yuan', commercial: true, source: 'google' },

  // 仿宋类
  { name: '方正仿宋', family: 'fang', category: 'fang', commercial: false, source: 'builtin' },
  { name: '华文仿宋', family: 'fang', category: 'fang', commercial: true, source: 'system' },

  // 艺术/装饰
  { name: 'ZCOOL QingKe HuangYou', family: 'display', category: 'display', commercial: true, source: 'google' },
  { name: 'ZCOOL KuaiLe', family: 'display', category: 'display', commercial: true, source: 'google' },
  { name: 'Ma Shan Zheng', family: 'display', category: 'display', commercial: true, source: 'google' },
  { name: 'Liu Jian Mao Cao', family: 'display', category: 'display', commercial: true, source: 'google' },
  { name: 'ZCOOL XiaoWei', family: 'display', category: 'display', commercial: true, source: 'google' },
]

export function getFontsByCategory(category: string): FontEntry[] {
  return fontLibrary.filter(f => f.category === category)
}

export const categoryNames: Record<string, string> = {
  song: '宋体',
  hei: '黑体',
  kai: '楷体',
  yuan: '圆体',
  fang: '仿宋',
  display: '艺术/装饰',
}
