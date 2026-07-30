const { pool } = require('../db')

// Transform database row to frontend format
function memberToFrontend(row) {
  return {
    id: row.id,
    projectId: row.project_id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    joined: row.joined,
    projects: row.projects_count,
    activity: row.activity,
    isOwner: row.is_owner,
  }
}

async function listMembers(req, res) {
  try {
    const projectId = req.query.projectId ? Number(req.query.projectId) : null
    let q = 'SELECT * FROM members'
    const vals = []
    if (projectId) {
      q += ' WHERE project_id=$1'
      vals.push(projectId)
    }
    q += ' ORDER BY id DESC'
    const r = await pool.query(q, vals)
    res.json(r.rows.map(memberToFrontend))
  } catch (err) {
    console.error('listMembers', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function createMember(req, res) {
  try {
    const m = req.body || {}
    if (!m.name || !m.projectId) return res.status(400).json({ error: 'name and projectId required' })
    const r = await pool.query(
      `INSERT INTO members (project_id,name,email,role,status,joined,projects_count,activity,is_owner)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [
        m.projectId,
        m.name,
        m.email || null,
        m.role || null,
        m.status || null,
        m.joined || null,
        m.projects || 0,
        m.activity || 0,
        m.isOwner || false,
      ]
    )
    res.status(201).json(memberToFrontend(r.rows[0]))
  } catch (err) {
    console.error('createMember', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function updateMember(req, res) {
  try {
    const id = Number(req.params.id)
    const m = req.body || {}
    const r = await pool.query(
      `UPDATE members SET project_id=$1,name=$2,email=$3,role=$4,status=$5,joined=$6,projects_count=$7,activity=$8,is_owner=$9 WHERE id=$10 RETURNING *`,
      [
        m.projectId || null,
        m.name || '',
        m.email || null,
        m.role || null,
        m.status || null,
        m.joined || null,
        m.projects || 0,
        m.activity || 0,
        m.isOwner || false,
        id,
      ]
    )
    if (!r.rows.length) return res.status(404).json({ error: 'Not found' })
    res.json(memberToFrontend(r.rows[0]))
  } catch (err) {
    console.error('updateMember', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function deleteMember(req, res) {
  try {
    const id = Number(req.params.id)
    await pool.query('DELETE FROM members WHERE id=$1', [id])
    res.status(204).end()
  } catch (err) {
    console.error('deleteMember', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

module.exports = { listMembers, createMember, updateMember, deleteMember }
