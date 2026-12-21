import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../../generated/prisma/client'
import { serverEnv } from './env'

const createPrismaClient = () => {
  const adapter = new PrismaPg({ connectionString: serverEnv().DATABASE_URL })
  return new PrismaClient({ adapter })
}

// En desarrollo el hot reload vuelve a evaluar el módulo: se reutiliza una
// única instancia para no abrir un pool de conexiones nuevo en cada recarga.
const globalForPrisma = globalThis as unknown as { prisma?: ReturnType<typeof createPrismaClient> }

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
