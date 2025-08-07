import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthRequest extends Request {
  userId?: string
  user?: any
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '')
    
    if (!token) {
      throw new Error()
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
    req.userId = decoded.uuid
    req.user = decoded
    
    next()
  } catch (error) {
    res.status(401).json({ error: 'Please authenticate' })
  }
}

export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '')
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
      req.userId = decoded.uuid
      req.user = decoded
    }
    
    next()
  } catch (error) {
    // Continue without auth
    next()
  }
}