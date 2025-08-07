import sqlite3 from 'sqlite3'
import mysql from 'mysql2/promise'
import path from 'path'
import fs from 'fs'

class Database {
  private connection: any
  private dbType: string

  constructor() {
    this.dbType = process.env.DB_TYPE || 'sqlite'
  }

  async connect() {
    if (this.dbType === 'sqlite') {
      await this.connectSQLite()
    } else {
      await this.connectMySQL()
    }
  }

  private async connectSQLite() {
    const dbPath = path.resolve(process.env.SQLITE_PATH || './database.sqlite')
    
    return new Promise((resolve, reject) => {
      this.connection = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error('SQLite connection error:', err)
          reject(err)
        } else {
          console.log('Connected to SQLite database')
          this.connection.run('PRAGMA foreign_keys = ON')
          resolve(this.connection)
        }
      })
    })
  }

  private async connectMySQL() {
    try {
      this.connection = await mysql.createConnection({
        host: process.env.MYSQL_HOST,
        port: parseInt(process.env.MYSQL_PORT || '3306'),
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
        database: process.env.MYSQL_DATABASE
      })
      console.log('Connected to MySQL database')
    } catch (error) {
      console.error('MySQL connection error:', error)
      throw error
    }
  }

  async query(sql: string, params: any[] = []) {
    if (this.dbType === 'sqlite') {
      return new Promise((resolve, reject) => {
        this.connection.all(sql, params, (err: any, rows: any) => {
          if (err) reject(err)
          else resolve(rows)
        })
      })
    } else {
      const [rows] = await this.connection.execute(sql, params)
      return rows
    }
  }

  async run(sql: string, params: any[] = []) {
    if (this.dbType === 'sqlite') {
      return new Promise((resolve, reject) => {
        this.connection.run(sql, params, function(this: any, err: any) {
          if (err) reject(err)
          else resolve({ id: this.lastID, changes: this.changes })
        })
      })
    } else {
      const [result] = await this.connection.execute(sql, params)
      return result
    }
  }

  async close() {
    if (this.dbType === 'sqlite') {
      return new Promise((resolve, reject) => {
        this.connection.close((err: any) => {
          if (err) reject(err)
          else resolve(true)
        })
      })
    } else {
      await this.connection.end()
    }
  }
}

export default new Database()