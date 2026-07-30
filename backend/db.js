require('dotenv').config()
const { Pool } = require('pg')

if (!process.env.DATABASE_URL) {
  console.error('Missing DATABASE_URL in environment')
  // do not exit here to allow tests that mock db
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : { rejectUnauthorized: false }
})

async function initDB() {
  const sql = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT,
      famille TEXT,
      phone TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `
  await pool.query(sql)
  // Projects table
  const sqlProjects = `
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `
  await pool.query(sqlProjects)

  // Tasks table
  const sqlTasks = `
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'todo',
      due_label TEXT,
      due_color TEXT,
      tags TEXT[],
      priority TEXT,
      estimate_hours INTEGER,
      assignee_name TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `
  await pool.query(sqlTasks)

  // Team members table
  const sqlMembers = `
    CREATE TABLE IF NOT EXISTS members (
      id SERIAL PRIMARY KEY,
      project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      email TEXT,
      role TEXT,
      status TEXT,
      joined TEXT,
      projects_count INTEGER DEFAULT 0,
      activity INTEGER DEFAULT 0,
      is_owner BOOLEAN DEFAULT false
    );
  `
  await pool.query(sqlMembers)
  
  // Seed default projects if none exist
  try {
    const r = await pool.query('SELECT COUNT(*) as c FROM projects')
    const count = Number(r.rows[0].c || 0)
    if (count === 0) {
      const defaults = [
        ['TaskFlow App', 'Application de gestion de tâches et projets avec IA intégrée.'],
        ['Supermarché IA', 'Comparateur de prix intelligent pour supermarché.'],
        ['Dashboard Analytics', 'Dashboard analytique pour suivre la performance.'],
      ]
      for (const d of defaults) {
        await pool.query('INSERT INTO projects (name, description) VALUES ($1,$2)', d)
      }
      console.log('✓ Seeded default projects')
    }
  } catch (err) {
    console.warn('Seeding projects failed', err)
  }

  // Seed default tasks if none exist
  try {
    const taskCount = await pool.query('SELECT COUNT(*) as c FROM tasks')
    if (Number(taskCount.rows[0].c || 0) === 0) {
      const defaultTasks = [
        [1, 'Configurer l\'authentification (login/signup)', 'Créer les écrans d\'authentification et connecter au backend.', 'todo', 'Aujourd\'hui', 'indigo', ['Auth', 'Urgent'], 'high', 3, 'Toi'],
        [1, 'Design du dashboard principal', 'Mettre en place les cards de stats, courbes et section IA.', 'inprogress', 'Demain', 'gray', ['UI', 'Dashboard'], 'medium', 5, 'Yosra'],
        [2, 'Scraper les prix concurrents', 'Préparer le script de scraping pour Géant, Aziza, etc.', 'todo', 'Sans échéance', 'gray', ['Data', 'Scraping'], 'high', 4, 'Data team'],
        [1, 'Intégrer le Kanban des tâches', 'Mettre en place drag & drop + design final.', 'done', 'Hier', 'gray', ['Frontend'], 'medium', 2, 'Toi'],
      ]
      for (const t of defaultTasks) {
        await pool.query(
          'INSERT INTO tasks (project_id, title, description, status, due_label, due_color, tags, priority, estimate_hours, assignee_name) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
          t
        )
      }
      console.log('✓ Seeded default tasks')
    }
  } catch (err) {
    console.warn('Seeding tasks failed', err)
  }

  // Seed default members if none exist
  try {
    const memberCount = await pool.query('SELECT COUNT(*) as c FROM members')
    if (Number(memberCount.rows[0].c || 0) === 0) {
      const defaultMembers = [
        [1, 'Yosra', 'yosra@example.com', 'Owner', 'online', 'Jan 2025', 3, 92, true],
        [1, 'Alex', 'alex@example.com', 'Développeur', 'away', 'Feb 2025', 2, 78, false],
        [2, 'Sara', 'sara@example.com', 'Designer', 'online', 'Dec 2024', 4, 88, false],
        [1, 'Mohamed', 'mohamed@example.com', 'Admin', 'online', 'Jan 2025', 3, 85, false],
      ]
      for (const m of defaultMembers) {
        await pool.query(
          'INSERT INTO members (project_id, name, email, role, status, joined, projects_count, activity, is_owner) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
          m
        )
      }
      console.log('✓ Seeded default members')
    }
  } catch (err) {
    console.warn('Seeding members failed', err)
  }
}

module.exports = { pool, initDB }
