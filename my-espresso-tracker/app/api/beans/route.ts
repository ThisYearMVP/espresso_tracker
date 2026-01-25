import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const beans = await prisma.bean.findMany({
      orderBy: { name: 'asc' }
    })
    return NextResponse.json(beans)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch beans' }, { status: 500 })
  }
}
