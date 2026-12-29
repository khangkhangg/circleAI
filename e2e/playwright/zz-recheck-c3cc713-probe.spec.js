const { test } = require('./helpers')
const { N, api, setup } = require('./zz-recheck-c3cc713-lib')
test.setTimeout(300_000)
const { S, rec } = setup('probe')
test('probe', async () => {
  const o = S.o
  const r = await api(o, 'POST', `${S.B}/tasks`, { project_id: S.pid, status_id: S.stid, title: N('pr') })
  const id = r.json.id; S.tasks.push(id)
  const p = await api(o, 'PATCH', `${S.B}/tasks/${id}`, { estimate: 5, expected_version: r.json.version })
  const g = await api(o, 'GET', `${S.B}/tasks/${id}`)
  console.log('PROBE', p.status, JSON.stringify(p.json && (p.json.detail || p.json.errors || p.json.estimate)), 'est=', g.json.estimate, 'ver=', r.json.version)
  rec('X', 'probe', 'info', '')
})
