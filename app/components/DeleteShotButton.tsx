'use client'

import { useState } from 'react'
import { deleteShot } from '../actions'
import ConfirmDialog from './ui/ConfirmDialog'

export default function DeleteShotButton({ id }: { id: number }) {
  const [showConfirm, setShowConfirm] = useState(false)

  const handleDelete = async () => {
    await deleteShot(id)
    setShowConfirm(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowConfirm(true)}
        className="text-[#5D4037]/60 hover:text-red-600 transition-colors text-[10px] uppercase tracking-widest font-bold cursor-pointer underline decoration-transparent hover:decoration-red-600 underline-offset-4"
        title="Delete Shot"
      >
        Delete
      </button>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Extraction"
        message="Are you sure you want to remove this shot from your history? This action cannot be undone."
      />
    </>
  )
}