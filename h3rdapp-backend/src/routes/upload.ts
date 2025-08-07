import express from 'express'
import { authenticate } from '../middleware/auth'
import { uploadImage, uploadAudio, uploadMultiple } from '../middleware/upload'

const router = express.Router()

// Upload single image
router.post('/image', authenticate, uploadImage, (req: any, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image uploaded' })
  }
  
  res.json({
    url: `/uploads/images/${req.file.filename}`,
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype
  })
})

// Upload audio
router.post('/audio', authenticate, uploadAudio, (req: any, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No audio uploaded' })
  }
  
  res.json({
    url: `/uploads/audio/${req.file.filename}`,
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype
  })
})

// Upload multiple files
router.post('/multiple', authenticate, uploadMultiple, (req: any, res) => {
  if (!req.files || !Array.isArray(req.files)) {
    return res.status(400).json({ error: 'No files uploaded' })
  }
  
  const files = req.files.map((file: any) => ({
    url: `/uploads/${file.mimetype.startsWith('image/') ? 'images' : 'documents'}/${file.filename}`,
    filename: file.filename,
    size: file.size,
    mimetype: file.mimetype
  }))
  
  res.json({ files })
})

export default router