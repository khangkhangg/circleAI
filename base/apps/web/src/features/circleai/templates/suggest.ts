const WORDS: [string, string[]][] = [
  ['Audit or compliance review', ['audit', 'compliance', 'security review']],
  ['Case or matter', ['case', 'matter']],
  ['Research study', ['research', 'study']],
  ['Hiring', ['hiring', 'hire', 'recruiting']],
  ['Product release', ['release']],
  ['Client project', ['client']],
]

/** D128: the preset a project name points to, offered and never applied by itself. */
export function suggestPreset(name: string) {
  for (const [preset, words] of WORDS) {
    const word = words.find((item) => new RegExp(`\\b${item}\\b`, 'i').test(name))
    if (word) return { preset, word }
  }
  return undefined
}
