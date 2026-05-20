import type { ColorEntry } from '../types'

// 19 色系，每色系 9 级 (050~900)
const families: { id: string; name: string; nameCN: string; palette: string[] }[] = [
  { id: 'C01', name: 'Warm Red', nameCN: '暖红', palette: ['#FFF5F5','#FFE0E0','#FFB8B8','#FF8A8A','#FF5252','#FF1744','#D50000','#A70000','#7B0000'] },
  { id: 'C02', name: 'Orange', nameCN: '橙', palette: ['#FFF8E1','#FFECB3','#FFE082','#FFD54F','#FFCA28','#FFB300','#FF8F00','#FF6F00','#E65100'] },
  { id: 'C03', name: 'Amber', nameCN: '琥珀', palette: ['#FFFDE7','#FFF9C4','#FFF59D','#FFF176','#FFEE58','#FFEB3B','#FDD835','#FBC02D','#F57F17'] },
  { id: 'C04', name: 'Yellow', nameCN: '黄', palette: ['#FFFDE7','#FFF9C4','#FFF59D','#FFF176','#FFEE58','#FFEB3B','#FDD835','#FBC02D','#F57F17'] },
  { id: 'C05', name: 'Lime', nameCN: '黄绿', palette: ['#F9FBE7','#F0F4C3','#E6EE9C','#DCE775','#D4E157','#CDDC39','#C0CA33','#AFB42B','#827717'] },
  { id: 'C06', name: 'Green', nameCN: '绿', palette: ['#E8F5E9','#C8E6C9','#A5D6A7','#81C784','#66BB6A','#4CAF50','#43A047','#388E3C','#1B5E20'] },
  { id: 'C07', name: 'Teal', nameCN: '青', palette: ['#E0F2F1','#B2DFDB','#80CBC4','#4DB6AC','#26A69A','#009688','#00897B','#00796B','#004D40'] },
  { id: 'C08', name: 'Cyan', nameCN: 'Cyan', palette: ['#E0F7FA','#B2EBF2','#80DEEA','#4DD0E1','#26C6DA','#00BCD4','#00ACC1','#0097A7','#006064'] },
  { id: 'C09', name: 'Light Blue', nameCN: '浅蓝', palette: ['#E1F5FE','#B3E5FC','#81D4FA','#4FC3F7','#29B6F6','#03A9F4','#039BE5','#0288D1','#01579B'] },
  { id: 'C10', name: 'Blue', nameCN: '蓝', palette: ['#E3F2FD','#BBDEFB','#90CAF9','#64B5F6','#42A5F5','#1E88E5','#1976D2','#1565C0','#0D47A1'] },
  { id: 'C11', name: 'Indigo', nameCN: '靛', palette: ['#E8EAF6','#C5CAE9','#9FA8DA','#7986CB','#5C6BC0','#3F51B5','#3949AB','#303F9F','#1A237E'] },
  { id: 'C12', name: 'Purple', nameCN: '紫', palette: ['#F3E5F5','#E1BEE7','#CE93D8','#BA68C8','#AB47BC','#9C27B0','#8E24AA','#7B1FA2','#4A148C'] },
  { id: 'C13', name: 'Deep Purple', nameCN: '深紫', palette: ['#EDE7F6','#D1C4E9','#B39DDB','#9575CD','#7E57C2','#673AB7','#5E35B1','#512DA8','#311B92'] },
  { id: 'C14', name: 'Pink', nameCN: '粉红', palette: ['#FCE4EC','#F8BBD0','#F48FB1','#F06292','#EC407A','#E91E63','#D81B60','#C2185B','#880E4F'] },
  { id: 'C15', name: 'Rose', nameCN: '玫红', palette: ['#FFF0F3','#FFCCD5','#FFB3C1','#FF8FA3','#FF758F','#FB6F92','#FF4D6D','#C9184A','#800F2F'] },
  { id: 'C16', name: 'Brown', nameCN: '棕', palette: ['#EFEBE9','#D7CCC8','#BCAAA4','#A1887F','#8D6E63','#795548','#6D4C41','#5D4037','#3E2723'] },
  { id: 'C17', name: 'Gray', nameCN: '灰', palette: ['#FAFAFA','#F5F5F5','#EEEEEE','#E0E0E0','#BDBDBD','#9E9E9E','#757575','#616161','#424242'] },
  { id: 'C18', name: 'Blue Gray', nameCN: '蓝灰', palette: ['#ECEFF1','#CFD8DC','#B0BEC5','#90A4AE','#78909C','#607D8B','#546E7A','#455A64','#263238'] },
  { id: 'C19', name: 'Neutral', nameCN: '中性', palette: ['#FFFFFF', '#000000', '#000000'] },
]

const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]

const all: Record<string, ColorEntry> = {}

let idx = 0
for (const f of families) {
  for (let s = 0; s < f.palette.length; s++) {
    const shade = shades[s]
    const id = `${f.id}-${shade}`
    const entry: ColorEntry = {
      id,
      name: `${f.name} ${shade}`,
      nameCN: `${f.nameCN} ${shade}`,
      hex: f.palette[s],
      family: f.name,
      shade,
    }
    all[id] = entry
    idx++
  }
}

// Special neutrals
all['C19-000'] = { id: 'C19-000', name: 'White', nameCN: '白', hex: '#FFFFFF', family: 'Neutral', shade: 0 }
all['C19-100'] = { id: 'C19-100', name: 'Black', nameCN: '黑', hex: '#000000', family: 'Neutral', shade: 0 }
all['C19-200'] = { id: 'C19-200', name: 'Transparent', nameCN: '透明', hex: 'transparent', family: 'Neutral', shade: 0 }

export const colorLibrary = {
  all,
  get(id: string): ColorEntry | undefined {
    return all[id]
  },
  byFamily(family: string): ColorEntry[] {
    return Object.values(all).filter(c => c.family === family)
  },
  families: families.map(f => ({
    id: f.id,
    name: f.name,
    nameCN: f.nameCN,
  })),
  search(query: string): ColorEntry[] {
    const q = query.toLowerCase()
    return Object.values(all).filter(c =>
      c.id.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.nameCN.includes(q)
    )
  },
}
