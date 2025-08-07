import { v4 as uuidv4 } from 'uuid'
import db from '../config/database'

export async function generateSyncCode(userId: string): Promise<string> {
  const syncCode = Math.random().toString(36).substring(2, 8).toUpperCase()
  const sessionId = uuidv4()
  
  // Expire in 5 minutes
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString()
  
  await db.run(
    `INSERT INTO user_sessions (id, user_id, sync_code, expires_at) 
     VALUES (?, ?, ?, ?)`,
    [sessionId, userId, syncCode, expiresAt]
  )
  
  return syncCode
}

export async function validateSyncCode(syncCode: string): Promise<string | null> {
  const sessions = await db.query(
    `SELECT user_id FROM user_sessions 
     WHERE sync_code = ? AND expires_at > datetime('now')`,
    [syncCode]
  )
  
  if (sessions.length > 0) {
    // Delete used code
    await db.run('DELETE FROM user_sessions WHERE sync_code = ?', [syncCode])
    return sessions[0].user_id
  }
  
  return null
}