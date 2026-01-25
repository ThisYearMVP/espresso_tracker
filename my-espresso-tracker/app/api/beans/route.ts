import { NextRequest, NextResponse } from 'next/server'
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    if (!body.name) {
       return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const bean = await prisma.bean.create({
      data: {
        name: body.name,
        roaster: body.roaster || null,
        roastDate: body.roastDate ? new Date(body.roastDate) : null,
      }
    })
    
    return NextResponse.json(bean, { status: 201 })
  } catch (error) {
    console.error("Error creating bean:", error)
    return NextResponse.json({ error: 'Failed to create bean' }, { status: 500 })
  }
}