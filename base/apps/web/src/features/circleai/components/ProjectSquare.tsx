// The same project always gets the same colour; status colours (warn, danger) are left out.
const SQUARES = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-5']

export function ProjectSquare({ id }: { id: string }) {
  const hash = [...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0)
  return <span data-project-square aria-hidden="true" className={`size-2.5 shrink-0 rounded-xs ${SQUARES[hash % SQUARES.length]}`} />
}
