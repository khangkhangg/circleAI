import { Route, Routes, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Header } from '../shell/Header'
import { CloseIcon, PlusIcon } from '../shell/icons'
import { projectLinks, type Project, type Role } from '../shell/model'
import { ShellFrame } from '../shell/ShellFrame'
import { Actions, Inputs } from './Components'
import { InboxSample } from './InboxSample'
import { Labels, StatesBoard } from './Labels'
import { Lists } from './Lists'
import { CreateBoard, MemoryBoard, OkrBoard, ProofBoard, WorkBoard } from './More'
import { Overlays } from './Overlays'
import { PaletteSample } from './PaletteSample'

// sample data from design-debate/design/FACTS.md, for checking the boards only
const doc = (title: string, docs?: Project['docs']) => ({ id: title, title, docs })
const PORTAL: Project = {
  id: 'meridian',
  name: 'Meridian patient portal',
  docs: [
    doc('Project brief', [doc('Scope and changes'), doc('Glossary')]),
    doc('Booking flow spec', [doc('Booking flow test plan')]),
    doc('Design principles'),
    doc('Clinic staff roles'),
    doc('SMS reminder rules'),
    doc('Launch checklist'),
  ],
}
const OTHERS = ['Lumen brand refresh', 'Hiring', 'Q1 planning'].map((name) => ({ id: name, name, docs: [] }))

function Shell() {
  const [query] = useSearchParams()
  const role = (query.get('role') ?? 'member') as Role
  const guest = role === 'guest'
  const panel = query.has('panel')
  const links = projectLinks(role, PORTAL.id)
  return (
    <>
    {query.has('palette') ? <PaletteSample /> : null}
    <ShellFrame
      sidebar={{
        role,
        workspace: 'Harbor & Finch',
        user: guest ? 'Lukas Brandt' : role === 'member' ? 'Maya Okafor' : 'Hana Kimura',
        projects: guest ? [{ ...PORTAL, docs: [] }] : [PORTAL, ...OTHERS],
        activeProject: PORTAL.id,
        inbox: guest ? 1 : 3,
        myTasks: guest ? undefined : 8,
      }}
      panelOpen={panel}
      header={
        <>
          <h1 className="flex h-header shrink-0 items-center border-b border-border px-4 text-xl font-semibold md:hidden">Inbox</h1>
          <div className="max-md:hidden">
            <Header
              label={PORTAL.name}
              links={links}
              current={guest ? 'Tasks' : 'Work'}
              action={guest ? null : <Button><PlusIcon />New task</Button>}
            />
          </div>
        </>
      }
      panel={
        panel ? (
          <div className="flex h-header shrink-0 items-center justify-between border-b border-border pr-4 pl-4 text-sm text-muted-foreground">
            Task
            <Button variant="ghost" size="icon" aria-label="Close panel"><CloseIcon /></Button>
          </div>
        ) : null
      }
    />
    </>
  )
}

export default function Preview() {
  return (
    <Routes>
      <Route path="shell/*" element={<Shell />} />
      <Route path="inbox" element={<InboxSample />} />
      <Route path="inbox/task-proposed" element={<InboxSample page="task" />} />
      <Route path="components/actions" element={<Actions />} />
      <Route path="components/inputs" element={<Inputs />} />
      <Route path="components/labels" element={<Labels />} />
      <Route path="components/states" element={<StatesBoard />} />
      <Route path="components/overlays" element={<Overlays />} />
      <Route path="components/lists" element={<Lists />} />
      <Route path="components/work" element={<WorkBoard />} />
      <Route path="components/proof-and-ai" element={<ProofBoard />} />
      <Route path="components/create" element={<CreateBoard />} />
      <Route path="components/memory-and-ask" element={<MemoryBoard />} />
      <Route path="components/okr" element={<OkrBoard />} />
    </Routes>
  )
}
