'use server'

import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'
import { model } from '@/lib/gemini'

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
  const strength = strengthRaw ? parseFloat(strengthRaw) : null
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

export async function analyzeShots() {
  const shots = await prisma.espressoShot.findMany({
    take: 20,
    orderBy: { createdAt: 'desc' },
    include: { bean: true },
  })

  if (shots.length === 0) {
    return null
  }

  const shotsData = shots.map(s => ({
    date: s.createdAt.toISOString(),
    bean: s.bean?.name || "Unknown",
    dose: s.dose,
    yield: s.weight,
    time: s.brewTime,
    ratio: (s.weight / s.dose).toFixed(2),
    taste: {
      sourBitter: s.sourBitter, // -2 (sour) to 2 (bitter)
      strength: s.strength, // 1-5
      score: s.overallScore // 1-5
    },
    notes: s.notes
  }))

  const prompt = `
    You are an expert barista. Analyze these recent espresso shots and provide insights.
    
    Data: ${JSON.stringify(shotsData, null, 2)}
    
    Provide your analysis in the following JSON format:
    {
      "patterns": ["string", "string"],
      "commonIssues": ["string", "string"],
      "whatWorkedWell": ["string", "string"]
    }
    
    Focus on variables like ratio, time, and dose and how they affect the taste score.
    Be concise and helpful.
  `

  try {
    const result = await model.generateContent(prompt)
    const response = result.response
    return JSON.parse(response.text())
  } catch (error) {
    console.error("Gemini analysis failed:", error)
    throw new Error("Failed to analyze shots")
  }
}

export async function deleteShot(id: number) {
  await prisma.espressoShot.delete({
    where: { id },
  })
  revalidatePath('/')
}

export async function deleteBean(id: number) {
  try {
    await prisma.bean.delete({
      where: { id },
    })
    revalidatePath('/beans')
    revalidatePath('/')
  } catch (error) {
    // Handle potential foreign key constraint error if shots reference this bean
    // For MVP, we might just let it fail or handle it silently?
    // Better to let user know, but server actions handle this... 
    // Prisma delete will fail if constraints exist unless cascading delete is on.
    // Let's assume we want to protect data or allow delete.
    // For simplicity in this step, if deletion fails, we just revalidate.
    console.error("Failed to delete bean:", error)
    throw new Error("Cannot delete bean. It might be used in shots.")
  }
}
