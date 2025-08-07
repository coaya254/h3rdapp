import multer from 'multer'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'

// Configure storage for different file types
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/'
    
    if (file.mimetype.startsWith('image/')) {
      uploadPath += 'images'
    } else if (file.mimetype.startsWith('audio/')) {
      uploadPath += 'audio'
    } else {
      uploadPath += 'documents'
    }
    
    cb(null, uploadPath)
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`
    cb(null, uniqueName)
  }
})

// File filter
const fileFilter = (req: any, file: any, cb: any) => {
  const allowedTypes = process.env.ALLOWED_IMAGE_TYPES?.split(',') || []
  const allowedAudioTypes = process.env.ALLOWED_AUDIO_TYPES?.split(',') || []
  
  if (allowedTypes.includes(file.mimetype) || allowedAudioTypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Invalid file type'), false)
  }
}

export const uploadImage = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760') // 10MB default
  },
  fileFilter
}).single('image')

export const uploadAudio = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760')
  },
  fileFilter
}).single('audio')

export const uploadMultiple = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760')
  },
  fileFilter
}).array('files', 5)