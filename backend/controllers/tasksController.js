const { pool } = require('../db')

// Transform database row to frontend format
function taskToFrontend(row) {
  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description,
    status: row.status,
    dueLabel: row.due_label,
    dueColor: row.due_color,
    tags: row.tags,
    priority: row.priority,
    estimateHours: row.estimate_hours,
    assigneeName: row.assignee_name,
  }
}

async function listTasks(req, res) {
  try {
    const projectId = req.query.projectId ? Number(req.query.projectId) : null
    let q = 'SELECT * FROM tasks'
    const vals = []
    if (projectId) {
      q += ' WHERE project_id=$1'
      vals.push(projectId)
    }
    q += ' ORDER BY id DESC'
    const r = await pool.query(q, vals)
    res.json(r.rows.map(taskToFrontend))
  } catch (err) {
    console.error('listTasks', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function getTask(req, res) {
  try {
    const id = Number(req.params.id)
    const r = await pool.query('SELECT * FROM tasks WHERE id=$1', [id])
    if (!r.rows.length) return res.status(404).json({ error: 'Not found' })
    res.json(taskToFrontend(r.rows[0]))
  } catch (err) {
    console.error('getTask', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function createTask(req, res) {
  try {
    const t = req.body || {}
    const r = await pool.query(
      `INSERT INTO tasks (project_id,title,description,status,due_label,due_color,tags,priority,estimate_hours,assignee_name)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        t.projectId || null,
        t.title || '',
        t.description || null,
        t.status || 'todo',
        t.dueLabel || null,
        t.dueColor || null,
        t.tags || null,
        t.priority || null,
        t.estimateHours || null,
        t.assigneeName || null,
      ]
    )
    res.status(201).json(taskToFrontend(r.rows[0]))
  } catch (err) {
    console.error('createTask', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function updateTask(req, res) {
  try {
    const id = Number(req.params.id)
    const t = req.body || {}
    const r = await pool.query(
      `UPDATE tasks SET project_id=$1,title=$2,description=$3,status=$4,due_label=$5,due_color=$6,tags=$7,priority=$8,estimate_hours=$9,assignee_name=$10 WHERE id=$11 RETURNING *`,
      [
        t.projectId || null,
        t.title || '',
        t.description || null,
        t.status || 'todo',
        t.dueLabel || null,
        t.dueColor || null,
        t.tags || null,
        t.priority || null,
        t.estimateHours || null,
        t.assigneeName || null,
        id,
      ]
    )
    if (!r.rows.length) return res.status(404).json({ error: 'Not found' })
    res.json(taskToFrontend(r.rows[0]))
  } catch (err) {
    console.error('updateTask', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

async function deleteTask(req, res) {
  try {
    const id = Number(req.params.id)
    await pool.query('DELETE FROM tasks WHERE id=$1', [id])
    res.status(204).end()
  } catch (err) {
    console.error('deleteTask', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

module.exports = { listTasks, getTask, createTask, updateTask, deleteTask }
