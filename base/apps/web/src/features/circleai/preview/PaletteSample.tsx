import { useState } from 'react'
import { PaletteView } from '../palette/PaletteView'
import { DocIcon, ProgressIcon, QuoteIcon, TodoIcon } from '../shell/icons'

// sample data of Shell-palette-1440
const items = (icon: React.ReactNode, rows: [string, string][]) => rows.map(([title, meta]) => ({ id: title, icon, title, meta, onSelect: () => {} }))
const GROUPS = [
  { heading: 'Tasks', items: [
    ...items(<ProgressIcon />, [['Set up staging data for clinic staff test', 'Tomás Silva, due 9 Dec, Meridian patient portal']]),
    ...items(<TodoIcon />, [['Draft the records view test cases', 'Priya Nair, due 16 Dec, Meridian patient portal']]),
  ] },
  { heading: 'Notes', items: items(<DocIcon />, [['Booking flow test plan', 'Doc, edited Wed 2 Dec by Tomás, Meridian patient portal']]) },
  { heading: 'Said in meetings', items: items(<QuoteIcon />, [
    ['"The staff test runs on staging, not production."', 'Tomás Silva, Meridian weekly sync, Tue 1 Dec, 10:15'],
    ['"I\'ll set up the staging data for the staff test by Wednesday next week."', 'Tomás Silva, Meridian weekly sync, Tue 1 Dec, 10:16'],
    ['"Our staff can\'t test before the twenty-first, so the eighteenth won\'t work for us."', 'Lukas Brandt, Meridian weekly sync, Tue 1 Dec, 10:27'],
  ]) },
]

export function PaletteSample() {
  const [query, setQuery] = useState('test')
  return <PaletteView query={query} onQueryChange={setQuery} groups={GROUPS} onClose={() => {}} />
}
