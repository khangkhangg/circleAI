const { shared } = require('./helpers')

module.exports = () => {
  const { project = 'none', note = '/notes' } = shared()
  const work = `/projects/${project}/work`
  return [`/projects/${project}/home`, work, `${work}?view=board`, `${work}?view=timeline`, '/inbox', '/inbox?tab=applied', '/notes', note,
    '/notes/upload', '/tasks?view=mine', '/projects', '/projects/new', '/objectives', '/insights', '/settings/templates', '/settings/privacy']
}
