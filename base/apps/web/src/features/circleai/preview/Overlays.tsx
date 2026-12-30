import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { AiBadge, MenuButton } from '../components/labels'
import { CommentLine } from '../components/lists'
import { DialogCard, SidePanel, Toast } from '../components/overlays'
import { ProofBlock } from '../components/proof'
import { PhoneBar } from '../shell/PhoneBar'
import { ClipIcon, WarnIcon } from '../shell/icons'
import { Board, Part, States } from './Components'

const quote = { text: "I'll fix the timezone bug in the slot picker by Friday.", speaker: 'Priya Nair', said: 'Tue 1 Dec, 10:14', meeting: 'Meridian weekly sync' }

function Panel({ phone }: { phone?: boolean }) {
  return (
    <SidePanel label="Task" phone={phone} className="h-auto w-96 border border-border" footer={<div className="flex flex-col gap-2"><label className="flex flex-col gap-1">Add a comment<span className="flex gap-2"><Input /><Button variant="ghost" size="icon" aria-label="Attach a file"><ClipIcon /></Button></span></label><Button variant={phone ? 'default' : 'outline'}>Comment</Button></div>}>
      <h3 className="text-lg font-semibold">Fix the timezone bug in slot picker</h3>
      <p className="flex items-center gap-2"><AiBadge>Applied by AI</AiBadge>Priya said this about her own work.</p>
      <ProofBlock quote={quote} onUndo={() => {}} note="Undo removes this task." />
      <label className="flex flex-col gap-1 font-medium">Due date<Input defaultValue="Fri 4 Dec" /><span className="text-sm font-normal text-muted-foreground">by Friday: Fri 4 Dec</span></label>
      <CommentLine author="Maya Okafor" at="Yesterday, 16:20" onReply={() => {}}>Can you check the daylight saving case too, <span className="bg-hover font-medium">Priya Nair</span>?</CommentLine>
    </SidePanel>
  )
}

const cancel = (label = 'Cancel', className = '') => <Button variant="outline" className={className}>{label}</Button>

function Delete({ keep = '', loading }: { keep?: string; loading?: boolean }) {
  return (
    <DialogCard title="Delete this recording?" actions={<>{cancel('Keep recording', keep)}<Button variant="destructive" className="min-w-32">{loading ? 'Deleting...' : 'Delete recording'}</Button></>}>
      <p className="text-muted-foreground">The audio is removed from this server now. The note, the tasks and the quotes stay. You cannot undo this.</p>
    </DialogCard>
  )
}

function Share({ focus = '', error, loading }: { focus?: string; error?: boolean; loading?: boolean }) {
  return (
    <DialogCard title="Share this project with a guest" actions={<>{cancel()}<Button className="min-w-32">{loading ? 'Sharing...' : 'Share project'}</Button></>}>
      <label className="flex flex-col gap-1 font-medium">Guest's email<Input defaultValue={error ? 'lukas@meridianclinic' : 'lukas@meridianclinic.example'} aria-invalid={error} className={focus} />
        {error ? <span className="flex items-center gap-1 text-sm font-normal text-destructive"><WarnIcon />Enter an email address, such as name@clinic.example.</span> : null}</label>
      <p className="text-muted-foreground">A guest sees the project home, tasks that land on them, and items they said or own. A guest never gets a transcript or a full recording.</p>
    </DialogCard>
  )
}

function Invite({ focus = '', send = 'Send invites' }: { focus?: string; send?: string }) {
  return (
    <DialogCard title="Invite people" actions={<>{cancel()}<Button className="min-w-24">{send}</Button></>}>
      <label className="flex flex-col gap-1 font-medium">Email addresses, one per line<Textarea className={focus} defaultValue={'aiko@harborfinch.example\nben@harborfinch.example'} /><span className="text-sm font-normal text-muted-foreground">2 people will get an email with a link.</span></label>
      <div className="flex flex-col items-start gap-1 font-medium">Role<MenuButton>Member</MenuButton></div>
    </DialogCard>
  )
}

export function Overlays() {
  return (
    <>
      <Board title="Components, overlays">
        <Part title="C19 and C40 Side panel and sheet" note="440 px at 1440 and 400 px at 1024. The footer is pinned and proof comes first.">
          <States items={[['C19 side panel, desktop', <Panel key="c19-side-panel-desktop-panel" />]]} />
          <States items={[['C40 sheet, phone', <Panel key="c40-sheet-phone-panel" phone />]]} />
        </Part>
        <Part title="C39 Bottom bar" note="The phone navigation. A guest has 2 entries.">
          <div className="flex flex-wrap gap-4">{(['inbox', 'my-tasks'] as const).map((current) => <div key={current} className="w-60"><PhoneBar role="member" current={current} inbox={3} myTasks={8} /></div>)}<div className="w-60"><PhoneBar role="guest" current="inbox" inbox={3} myTasks={8} /></div></div>
        </Part>
        <Part title="C20 Dialog" note="To confirm something that cannot be undone, or for a form of 1 to 4 fields. Focus starts on the safe button.">
          <div className="flex flex-wrap items-start gap-4"><Delete keep="shadow-focus" /><Delete loading /></div>
        </Part>
        <Part title="C21 Toast" note="Bottom centre, 24 px from the edge, for 10 seconds, 1 at a time.">
          <Toast actions={[{ label: 'Restore' }]}>Task removed.</Toast>
          <Toast actions={[{ label: 'Undo' }, { label: 'Open' }]}>Task added to Meridian patient portal.<br />No milestone. Owner: you.</Toast>
        </Part>
        <Part title="C41 Share dialog" note="From the project home header it shares the project. From the More menu of an item it shares 1 item.">
          <div className="flex flex-wrap items-start gap-4"><Share /><Share focus="shadow-focus" />
            <DialogCard title="Share this item with Lukas Brandt" actions={<>{cancel()}<Button>Share item</Button></>}><ProofBlock quote={{ ...quote, meeting: undefined }} /></DialogCard>
            <Share error /><Share loading /></div>
        </Part>
        <Part title="C42 Invite people dialog" note="Owners and admins open it from the foot of the sidebar.">
          <div className="flex flex-wrap items-start gap-4"><Invite /><Invite focus="shadow-focus" /><Invite send="Copy invite link" /><Invite send="Sending..." /></div>
        </Part>
      </Board>
    </>
  )
}
