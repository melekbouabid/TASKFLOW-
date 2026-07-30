const { pool } = require('../db')

// Transform database row to frontend format
function projectToFrontend(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
    // Add default values for UI fields that might not be in DB
    progress: row.progress || 0,
    members: row.members || 0,
    favorite: row.favorite || false,
    archived: row.archived || false,
    color: row.color || 'indigo',
    status: row.status || 'ontrack',
    tags: row.tags || [],
    deadline: row.deadline || '—',
    lastActivity: row.last_activity || 'récemment',
  }
}

async function listProjects(req, res) {
  try {
    const r = await pool.query('SELECT * FROM projects ORDER BY id DESC')
    res.json(r.rows.map(projectToFrontend))
  } catch (err) {
    console.error('listProjects', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function createProject(req, res) {
  try {
    const { name, description } = req.body || {}
    if (!name) return res.status(400).json({ error: 'name is required' })
    const r = await pool.query(
      'INSERT INTO projects (name, description) VALUES ($1,$2) RETURNING *',
      [name, description || null]
    )
    res.status(201).json(projectToFrontend(r.rows[0]))
  } catch (err) {
    console.error('createProject', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function updateProject(req, res) {
  try {
    const id = Number(req.params.id)
    const { name, description } = req.body || {}
    if (!id) return res.status(400).json({ error: 'invalid id' })
    const r = await pool.query(
      'UPDATE projects SET name=$1, description=$2 WHERE id=$3 RETURNING *',
      [name, description || null, id]
    )
    if (!r.rows.length) return res.status(404).json({ error: 'Not found' })
    res.json(projectToFrontend(r.rows[0]))
  } catch (err) {
    console.error('updateProject', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function deleteProject(req, res) {
  try {
    const id = Number(req.params.id)
    await pool.query('DELETE FROM projects WHERE id=$1', [id])
    res.status(204).end()
  } catch (err) {
    console.error('deleteProject', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

module.exports = { listProjects, createProject, updateProject, deleteProject }
