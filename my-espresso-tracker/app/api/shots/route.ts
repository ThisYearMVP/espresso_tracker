import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const shots = await prisma.espressoShot.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        bean: true
      }
    })

    return NextResponse.json(shots)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch shots' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Basic validation
    if (!body.dose || !body.weight || !body.brewTime) {
       return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const shot = await prisma.espressoShot.create({
      data: {
        dose: parseFloat(body.dose),
        weight: parseFloat(body.weight),
        brewTime: parseFloat(body.brewTime),
        notes: body.notes || null,
        beanId: body.beanId ? parseInt(body.beanId) : null,
        sourBitter: body.sourBitter ? parseInt(body.sourBitter) : null,
        strength: body.strength ? parseFloat(body.strength) : null,
        overallScore: body.overallScore ? parseInt(body.overallScore) : null
      }
    })
    
    return NextResponse.json(shot, { status: 201 })
  } catch (error) {
    console.error("Error creating shot:", error)
    return NextResponse.json({ error: 'Failed to create shot' }, { status: 500 })
  }
}