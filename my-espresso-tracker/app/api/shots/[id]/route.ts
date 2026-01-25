import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const shotId = parseInt(id)

    if (isNaN(shotId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })
    }

    await prisma.espressoShot.delete({
      where: { id: shotId }
    })

    return NextResponse.json({ message: 'Shot deleted successfully' })
  } catch (error) {
    console.error("Error deleting shot:", error)
    return NextResponse.json({ error: 'Failed to delete shot' }, { status: 500 })
  }
}
