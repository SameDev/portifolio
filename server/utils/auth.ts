import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import type { H3Event } from 'h3'

const SALT_ROUNDS = 10

export interface JWTPayload {
  userId: string
  email: string
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw createError({
      statusCode: 500,
      message: 'JWT_SECRET não está definida nas variáveis de ambiente'
    })
  }

  return secret
}

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' })
}

export function verifyToken(token: string): JWTPayload | null {
  const secret = getJwtSecret()

  try {
    return jwt.verify(token, secret) as JWTPayload
  } catch (error) {
    return null
  }
}

export function extractToken(event: H3Event): string | null {
  const authHeader = getHeader(event, 'authorization')

  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }

  return null
}

export async function requireAuth(event: H3Event): Promise<JWTPayload> {
  const token = extractToken(event)

  if (!token) {
    throw createError({
      statusCode: 401,
      message: 'Token não fornecido'
    })
  }

  const payload = verifyToken(token)

  if (!payload) {
    throw createError({
      statusCode: 401,
      message: 'Token inválido ou expirado'
    })
  }

  return payload
}
