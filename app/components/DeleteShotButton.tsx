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
        className="text-[#5D4037]/40 hover:text-red-600 transition-colors cursor-pointer p-1"
        title="Delete Shot"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6"/>
        </svg>
      </button>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Extraction"
        message="Are you sure you want to remove this shot from your history ? This action cannot be undone."
      />
    </>
  )
}