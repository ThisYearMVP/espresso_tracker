'use client'

import { useState } from 'react'
import { deleteBean } from '../actions'
import ConfirmDialog from './ui/ConfirmDialog'

export default function DeleteBeanButton({ id }: { id: number }) {
  const [showConfirm, setShowConfirm] = useState(false)

  const handleDelete = async () => {
    await deleteBean(id)
    setShowConfirm(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowConfirm(true)}
        className="text-[#5D4037]/40 hover:text-red-600 transition-colors text-xs uppercase tracking-widest font-bold cursor-pointer"
        title="Delete Bean"
      >
        Delete
      </button>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title="Remove Bean"
        message="Are you sure you want to remove this coffee from your pantry? This action cannot be undone."
      />
    </>
  )
}