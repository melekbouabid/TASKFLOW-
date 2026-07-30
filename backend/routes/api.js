const express = require('express')
const router = express.Router()
const projects = require('../controllers/projectsController')
const tasks = require('../controllers/tasksController')
const team = require('../controllers/teamController')

// Projects
router.get('/projects', projects.listProjects)
router.post('/projects', projects.createProject)
router.put('/projects/:id', projects.updateProject)
router.delete('/projects/:id', projects.deleteProject)

// Tasks
router.get('/tasks', tasks.listTasks)
router.get('/tasks/:id', tasks.getTask)
router.post('/tasks', tasks.createTask)
router.put('/tasks/:id', tasks.updateTask)
router.delete('/tasks/:id', tasks.deleteTask)

// Team
router.get('/members', team.listMembers)
router.post('/members', team.createMember)
router.put('/members/:id', team.updateMember)
router.delete('/members/:id', team.deleteMember)

module.exports = router
