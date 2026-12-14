"""Requirement lines of a feature, and the meetings behind its tasks."""
from . import inbox
from .notes import rows


def links(db, workspace_id, feature_id):
    found = db.execute("SELECT task_id, line FROM requirement_links WHERE workspace_id = ? AND feature_id = ? ORDER BY rowid",
                       (workspace_id, feature_id)).fetchall()
    return ([{"task_id": task, "line": line} for task, line in found if task],
            [line for task, line in found if not task])


def link(db, workspace_id, feature_id, task_id, line, user_id):
    """A task follows 1 requirement, so a new link replaces its old one."""
    db.execute("INSERT OR REPLACE INTO requirement_links (workspace_id, feature_id, task_id, line, by_user) VALUES (?, ?, ?, ?, ?)",
               (workspace_id, feature_id, task_id, line, user_id))


def decline(db, workspace_id, feature_id, line, user_id):
    # NULL task ids never collide in a UNIQUE index, so look first
    if line not in links(db, workspace_id, feature_id)[1]:
        link(db, workspace_id, feature_id, None, line, user_id)


def meetings(db, reader, project_id, task_ids, project_open):
    """The notes this reader may read that gave one of the tasks. A private 1:1 gets no row (D81)."""
    marks = ",".join("?" * len(task_ids))
    made = rows(db, "SELECT p.id AS proposal, p.note_id, c.orbit_id FROM changes c JOIN proposals p ON p.id = c.proposal_id "
                    "JOIN notes n ON n.id = p.note_id WHERE n.workspace_id = ? AND n.project_id = ? AND c.target = 'created' "
                    f"AND c.undone_at IS NULL AND c.orbit_id IN ({marks}) ORDER BY c.id",
                reader.workspace_id, project_id, *task_ids)
    found = []
    for note_id in dict.fromkeys(row["note_id"] for row in made):
        task_of = {row["proposal"]: row["orbit_id"] for row in made if row["note_id"] == note_id}
        seen = [item for item in inbox.of_note(db, reader, note_id, project_open) if item["id"] in task_of and item["reads"]]
        if seen:
            found.append({"note": seen[0]["note"], "quotes": [{"task_id": task_of[item["id"]], "speaker": item["quote"]["speaker"],
                                                               "at": item["quote"]["at"]} for item in seen]})
    return found
