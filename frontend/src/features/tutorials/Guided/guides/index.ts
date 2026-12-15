/** Tous les chapitres d'exercices guidés, par chemin (/tutoriels/<chemin>). */
import type { Guide } from '../types'
import { ALGEBRE } from './algebre'
import { ANALYSE } from './analyse'
import { GEOMETRIE } from './geometrie'
import { ARITHMETIQUE } from './arithmetique'

export const GUIDE_LIST: Guide[] = [...ALGEBRE, ...ANALYSE, ...GEOMETRIE, ...ARITHMETIQUE]

export const GUIDES: Record<string, Guide> = Object.fromEntries(GUIDE_LIST.map((g) => [g.path, g]))
