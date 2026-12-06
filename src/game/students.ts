/* ============================================================
   students — the visual identity of every rider.

   Pure data: each "look" describes one Malaysian secondary-school
   student (age ~17) — hairstyle, school uniform, accessories, bag,
   expression and pose. The StudentAvatar component turns a look
   into an illustration. Game logic never reads this file.

   The 10 original riders keep their existing ids (mai, leo, ...).
   Replacement riders that arrive later cycle through REPLACEMENT_LOOKS.
   ============================================================ */

export type HairStyle =
  | 'crop' | 'side' | 'curly' | 'spiky' | 'long'
  | 'ponytail' | 'bob' | 'buns' | 'quiff' | 'none'

export type Face = 'smile' | 'grin' | 'calm' | 'smirk' | 'sleepy' | 'bright'
export type Pose = 'stand' | 'wave' | 'hip' | 'phone' | 'cross' | 'strap'
export type Accessory = 'headphones' | 'clip' | 'lanyard' | 'band' | 'earbuds' | 'none'

export interface StudentLook {
  name: string
  skin: string
  hair: HairStyle
  hairColor: string
  /** white school tudung (hijab) — replaces visible hair */
  tudung?: string
  /** boys: shirt + trousers; girls: blouse + pinafore / skirt */
  outfit: 'boy' | 'girl-pinafore' | 'girl-skirt'
  bottom: string
  tie?: string
  shoes: string
  bag: string
  face: Face
  glasses?: 'round' | 'square'
  accessory: Accessory
  accent: string          // lanyard / band / headphone / clip colour
  pose: Pose
}

const WHITE_NAVY = '#33407A'
const GREEN = '#3E7C63'

export const ORIGINAL_LOOKS: Record<string, StudentLook> = {
  mai:     { name: 'Mai',     skin: '#F6D6B8', hair: 'bob',      hairColor: '#2B2433', outfit: 'girl-pinafore', bottom: WHITE_NAVY, tie: '#F29BB8', shoes: '#26243D', bag: '#F29BB8', face: 'smile',  accessory: 'clip',       accent: '#FFD16F', pose: 'wave'   },
  leo:     { name: 'Leo',     skin: '#F1CCA8', hair: 'spiky',    hairColor: '#2B2433', outfit: 'boy',           bottom: WHITE_NAVY, tie: '#8DB9F5', shoes: '#FFFFFF', bag: '#3D6BC4', face: 'grin',   glasses: undefined, accessory: 'headphones', accent: '#FFA982', pose: 'hip' },
  zara:    { name: 'Zara',    skin: '#E2B185', hair: 'none',     hairColor: '#2B2433', tudung: '#FFFFFF', outfit: 'girl-skirt', bottom: GREEN, shoes: '#26243D', bag: '#B5A5F5', face: 'bright', glasses: 'round', accessory: 'lanyard', accent: '#91D5B5', pose: 'strap' },
  sam:     { name: 'Sam',     skin: '#EBC49B', hair: 'quiff',    hairColor: '#5A3A2A', outfit: 'boy',           bottom: GREEN, shoes: '#26243D', bag: '#FFD16F', face: 'smirk',  accessory: 'earbuds',    accent: '#FFFFFF', pose: 'phone' },
  adli:    { name: 'Adli',    skin: '#D9A06E', hair: 'crop',     hairColor: '#1F1B2B', outfit: 'boy',           bottom: WHITE_NAVY, shoes: '#26243D', bag: '#6C55C9', face: 'calm',  glasses: 'square', accessory: 'lanyard', accent: '#8DB9F5', pose: 'cross' },
  nina:    { name: 'Nina',    skin: '#EBC49B', hair: 'ponytail', hairColor: '#4A2E22', outfit: 'girl-skirt',    bottom: WHITE_NAVY, tie: '#FFA982', shoes: '#FFFFFF', bag: '#91D5B5', face: 'grin',  accessory: 'band',      accent: '#F29BB8', pose: 'wave' },
  omar:    { name: 'Omar',    skin: '#CF9564', hair: 'curly',    hairColor: '#1F1B2B', outfit: 'boy',           bottom: GREEN, shoes: '#26243D', bag: '#FFA982', face: 'sleepy', accessory: 'none',      accent: '#FFFFFF', pose: 'strap' },
  priya:   { name: 'Priya',   skin: '#B97A57', hair: 'long',     hairColor: '#1F1B2B', outfit: 'girl-pinafore', bottom: GREEN, tie: '#FFD16F', shoes: '#26243D', bag: '#F29BB8', face: 'smile', accessory: 'clip',      accent: '#FFD16F', pose: 'hip' },
  qistina: { name: 'Qistina', skin: '#E8BC92', hair: 'none',     hairColor: '#2B2433', tudung: '#FFFFFF', outfit: 'girl-pinafore', bottom: WHITE_NAVY, shoes: '#FFFFFF', bag: '#8DB9F5', face: 'smile', accessory: 'none', accent: '#B5A5F5', pose: 'phone' },
  ravi:    { name: 'Ravi',    skin: '#A96B48', hair: 'side',     hairColor: '#1F1B2B', outfit: 'boy',           bottom: WHITE_NAVY, tie: '#FFD16F', shoes: '#26243D', bag: '#26243D', face: 'bright', accessory: 'band',     accent: '#91D5B5', pose: 'stand' },
}

/** looks for riders who arrive later (replacements) — all different from the originals */
export const REPLACEMENT_LOOKS: StudentLook[] = [
  { name: 'Aiman',   skin: '#D9A06E', hair: 'side',     hairColor: '#1F1B2B', outfit: 'boy',           bottom: GREEN,      tie: '#B5A5F5', shoes: '#26243D', bag: '#8DB9F5', face: 'smile',  accessory: 'none',       accent: '#FFFFFF', pose: 'stand' },
  { name: 'Hanis',   skin: '#E8BC92', hair: 'none',     hairColor: '#2B2433', tudung: '#FFFFFF', outfit: 'girl-skirt', bottom: GREEN, shoes: '#26243D', bag: '#FFD16F', face: 'grin',  accessory: 'band',      accent: '#F29BB8', pose: 'wave' },
  { name: 'Jun Wei', skin: '#F6D6B8', hair: 'crop',     hairColor: '#1F1B2B', outfit: 'boy',           bottom: WHITE_NAVY, shoes: '#FFFFFF', bag: '#91D5B5', face: 'calm',   glasses: 'round', accessory: 'none', accent: '#FFFFFF', pose: 'cross' },
  { name: 'Kavitha', skin: '#A96B48', hair: 'ponytail', hairColor: '#1F1B2B', outfit: 'girl-pinafore', bottom: WHITE_NAVY, tie: '#F29BB8', shoes: '#26243D', bag: '#FFA982', face: 'bright', accessory: 'clip',    accent: '#FFD16F', pose: 'strap' },
  { name: 'Danish',  skin: '#CF9564', hair: 'quiff',    hairColor: '#2B2433', outfit: 'boy',           bottom: GREEN,      shoes: '#26243D', bag: '#6C55C9', face: 'smirk',  accessory: 'headphones', accent: '#91D5B5', pose: 'hip' },
  { name: 'Mei Ling',skin: '#F6D6B8', hair: 'buns',     hairColor: '#2B2433', outfit: 'girl-skirt',    bottom: WHITE_NAVY, tie: '#8DB9F5', shoes: '#FFFFFF', bag: '#F29BB8', face: 'smile',  accessory: 'none',      accent: '#FFD16F', pose: 'phone' },
  { name: 'Irfan',   skin: '#E2B185', hair: 'curly',    hairColor: '#3A2A22', outfit: 'boy',           bottom: WHITE_NAVY, tie: '#FFA982', shoes: '#26243D', bag: '#B5A5F5', face: 'sleepy', glasses: 'square', accessory: 'earbuds', accent: '#FFFFFF', pose: 'stand' },
  { name: 'Aisyah',  skin: '#EBC49B', hair: 'none',     hairColor: '#2B2433', tudung: '#FFFFFF', outfit: 'girl-pinafore', bottom: GREEN, shoes: '#26243D', bag: '#8DB9F5', face: 'bright', glasses: 'round', accessory: 'lanyard', accent: '#B5A5F5', pose: 'strap' },
  { name: 'Arjun',   skin: '#B97A57', hair: 'spiky',    hairColor: '#1F1B2B', outfit: 'boy',           bottom: GREEN,      shoes: '#FFFFFF', bag: '#FFD16F', face: 'grin',   accessory: 'band',      accent: '#F29BB8', pose: 'wave' },
  { name: 'Farah',   skin: '#E2B185', hair: 'long',     hairColor: '#4A2E22', outfit: 'girl-skirt',    bottom: GREEN,      tie: '#B5A5F5', shoes: '#26243D', bag: '#91D5B5', face: 'calm',  accessory: 'clip',      accent: '#FFA982', pose: 'cross' },
]

/** deterministic look for any rider id (originals by id, replacements by arrival order) */
export function lookFor(id: string): StudentLook {
  if (ORIGINAL_LOOKS[id]) return ORIGINAL_LOOKS[id]
  const m = /^repl-(\d+)/.exec(id)
  const i = m ? Number(m[1]) : 0
  return REPLACEMENT_LOOKS[i % REPLACEMENT_LOOKS.length]
}

/** replacement display names, matching REPLACEMENT_LOOKS order */
export const REPLACEMENT_NAMES = REPLACEMENT_LOOKS.map((l) => l.name)
