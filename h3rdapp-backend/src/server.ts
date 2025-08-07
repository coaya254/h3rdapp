import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import morgan from 'morgan'
import dotenv from 'dotenv'
import path from 'path'
import { createServer } from 'http'  // Add this
import { initializeDatabase } from './database/init'
import { initializeWebSocket, activeUsers } from './websocket/socketServer'  // Add activeUsers to the import


// Import routes
import authRoutes from './routes/auth'
import storyRoutes from './routes/stories'
import userRoutes from './routes/users'
import uploadRoutes from './routes/upload'
import promiseRoutes from './routes/promises'
import moodRoutes from './routes/moods'
import searchRoutes from './routes/search'
import analyticsRoutes from './routes/analytics'


dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Create HTTP server
const httpServer = createServer(app)  // Add this

// Initialize WebSocket
const io = initializeWebSocket(httpServer)  // Add this

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }  // Allow cross-origin for uploads
}))
app.use(compression())
app.use(morgan('dev'))
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// Make io accessible to routes
app.set('io', io)

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: "H3RD App API Server",
    version: "1.0.0",
    endpoints: {
      health: "/api/health",
      auth: "/api/auth/*",
      stories: "/api/stories/*",
      users: "/api/users/*",
      upload: "/api/upload/*",
      promises: "/api/promises/*",
      moods: "/api/moods/*",
      search: "/api/search/*",
      analytics: "/api/analytics/*"
    }
  })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/stories', storyRoutes)
app.use('/api/users', userRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/promises', promiseRoutes)
app.use('/api/moods', moodRoutes)
app.use('/api/search', searchRoutes)
app.use('/api/analytics', analyticsRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    activeUsers: activeUsers.size  // Show active users count
  })
})

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack)
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  })
})

// Start server
async function startServer() {
  try {
    await initializeDatabase()
    
    // Use httpServer instead of app
    httpServer.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
      console.log(`Environment: ${process.env.NODE_ENV}`)
      console.log(`Database: ${process.env.DB_TYPE}`)
      console.log(`WebSocket enabled on the same port`)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()