import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import db from '../config/database'
import { authenticate, optionalAuth } from '../middleware/auth'

const router = express.Router()

// Get all promises
router.get('/', async (req, res) => {
  try {
    const { status, category, county } = req.query
    
    let query = 'SELECT * FROM promises WHERE 1=1'
    const params: any[] = []
    
    if (status) {
      query += ' AND status = ?'
      params.push(status)
    }
    
    if (category) {
      query += ' AND category = ?'
      params.push(category)
    }
    
    if (county) {
      query += ' AND county = ?'
      params.push(county)
    }
    
    query += ' ORDER BY created_at DESC'
    
    const promises = await db.query(query, params)
    res.json(promises)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Create promise
router.post('/', authenticate, async (req: any, res) => {
  try {
    const { title, description, madeBy, position, datePromised, deadline, category, county } = req.body
    const promiseId = uuidv4()
    
    await db.run(
      `INSERT INTO promises (id, title, description, made_by, position, 
        date_promised, deadline, category, county, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [promiseId, title, description, madeBy, position, 
       datePromised, deadline, category, county, req.userId]
    )
    
    res.status(201).json({ id: promiseId })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Update promise status
router.patch('/:id/status', authenticate, async (req: any, res) => {
  try {
    const { id } = req.params
    const { status } = req.body
    
    await db.run(
      'UPDATE promises SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    )
    
    res.json({ message: 'Status updated' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Add evidence
router.post('/:id/evidence', authenticate, async (req: any, res) => {
  try {
    const { id } = req.params
    const { type, description, fileUrl } = req.body
    const evidenceId = uuidv4()
    
    await db.run(
      `INSERT INTO promise_evidence (id, promise_id, type, description, file_url, submitted_by) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [evidenceId, id, type, description, fileUrl, req.userId]
    )
    
    res.status(201).json({ id: evidenceId })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router