'use server'

import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'

export async function createShot(formData: FormData) {
  const dose = parseFloat(formData.get('dose') as string)
  const weight = parseFloat(formData.get('weight') as string)
  const brewTime = parseFloat(formData.get('brewTime') as string)
  const notes = formData.get('notes') as string
  const beanIdRaw = formData.get('beanId') as string
  const beanId = beanIdRaw ? parseInt(beanIdRaw) : null

  // Taste metrics
  const sourBitterRaw = formData.get('sourBitter') as string
  const strengthRaw = formData.get('strength') as string
  const overallScoreRaw = formData.get('overallScore') as string

  const sourBitter = sourBitterRaw ? parseInt(sourBitterRaw) : null
  const strength = strengthRaw ? parseInt(strengthRaw) : null
  const overallScore = overallScoreRaw ? parseInt(overallScoreRaw) : null

  if (isNaN(dose) || isNaN(weight) || isNaN(brewTime)) {
    throw new Error('Invalid number fields')
  }

  await prisma.espressoShot.create({
    data: {
      dose,
      weight,
      brewTime,
      notes,
      beanId,
      sourBitter,
      strength,
      overallScore,
    },
  })

  revalidatePath('/')
}

export async function createBean(formData: FormData) {
  const name = formData.get('name') as string
  const roaster = formData.get('roaster') as string
  const roastDateRaw = formData.get('roastDate') as string

  if (!name) {
    throw new Error('Name is required')
  }

  await prisma.bean.create({
    data: {
      name,
      roaster: roaster || null,
      roastDate: roastDateRaw ? new Date(roastDateRaw) : null,
    },
  })

  revalidatePath('/beans')
  revalidatePath('/')
}
