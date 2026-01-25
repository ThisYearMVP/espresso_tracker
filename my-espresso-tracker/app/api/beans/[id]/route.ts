import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const beanId = parseInt(id)

    if (isNaN(beanId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })
    }

    // Check if any shots are using this bean
    const shotsUsingBean = await prisma.espressoShot.count({
      where: { beanId: beanId },
    });

    if (shotsUsingBean > 0) {
      return NextResponse.json(
        { error: `Cannot delete bean. It is currently used by ${shotsUsingBean} shot(s).` },
        { status: 409 } // Conflict
      );
    }

    await prisma.bean.delete({
      where: { id: beanId }
    })

    return NextResponse.json({ message: 'Bean deleted successfully' })
  } catch (error) {
    console.error("Error deleting bean:", error)
    return NextResponse.json({ error: 'Failed to delete bean' }, { status: 500 })
  }
}
