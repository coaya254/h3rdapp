import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import db from '../config/database'

interface SocketUser {
  uuid: string
  username: string
  socketId: string
}

const activeUsers = new Map<string, SocketUser>()

export function initializeWebSocket(server: any) {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      credentials: true
    }
  })

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token
      if (!token) {
        return next(new Error('Authentication error'))
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
      socket.data.userId = decoded.uuid
      socket.data.username = decoded.username
      
      next()
    } catch (err) {
      next(new Error('Authentication error'))
    }
  })

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.data.username}`)
    
    // Add to active users
    activeUsers.set(socket.data.userId, {
      uuid: socket.data.userId,
      username: socket.data.username,
      socketId: socket.id
    })

    // Broadcast user count
    io.emit('activeUsers', activeUsers.size)

    // Join user to their personal room
    socket.join(`user:${socket.data.userId}`)

    // Handle joining story rooms
    socket.on('joinStoryRoom', (storyId: string) => {
      socket.join(`story:${storyId}`)
      console.log(`${socket.data.username} joined story room: ${storyId}`)
    })

    // Handle real-time story reactions
    socket.on('storyReaction', async (data: { storyId: string, reaction: string }) => {
      // Broadcast to all users viewing this story
      io.to(`story:${data.storyId}`).emit('reactionUpdate', {
        storyId: data.storyId,
        reaction: data.reaction,
        userId: socket.data.userId,
        username: socket.data.username
      })
    })

    // Handle real-time comments
    socket.on('newComment', async (data: { storyId: string, comment: any }) => {
      // Add username to comment
      const commentWithUser = {
        ...data.comment,
        username: socket.data.username,
        userId: socket.data.userId
      }
      
      // Broadcast to story room
      io.to(`story:${data.storyId}`).emit('commentAdded', commentWithUser)
    })

    // Handle typing indicators
    socket.on('typing', (data: { storyId: string, isTyping: boolean }) => {
      socket.to(`story:${data.storyId}`).emit('userTyping', {
        userId: socket.data.userId,
        username: socket.data.username,
        isTyping: data.isTyping
      })
    })

    // Handle mood updates
    socket.on('moodUpdate', async (data: { category: string, mood: number, county?: string }) => {
      // Broadcast to all users
      io.emit('communityMoodUpdate', {
        category: data.category,
        mood: data.mood,
        county: data.county || 'Unknown'
      })
    })

    // Handle promise status updates
    socket.on('promiseStatusUpdate', async (data: { promiseId: string, status: string }) => {
      // Broadcast to all users
      io.emit('promiseUpdated', {
        promiseId: data.promiseId,
        status: data.status,
        updatedBy: socket.data.username
      })
    })

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.data.username}`)
      activeUsers.delete(socket.data.userId)
      io.emit('activeUsers', activeUsers.size)
    })
  })

  return io
}

export { activeUsers }