'use client'

import { ReactNode } from 'react'

type Props = {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
}

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message }: Props) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-x-hidden overflow-y-auto outline-hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#2C1810]/60 backdrop-blur-sm transition-opacity duration-300" 
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-[#F9F8F4] border border-[#2C1810]/10 shadow-[0_20px_50px_-10px_rgba(44,24,16,0.4)] p-8 max-w-sm w-full space-y-6 transform transition-all duration-300 scale-100 animate-in fade-in zoom-in-95">
        <div className="text-center space-y-2">
          <h3 className="text-2xl font-serif text-[#2C1810]">
            {title}
          </h3>
          <div className="w-12 h-0.5 bg-[#8B4513]/20 mx-auto" />
        </div>
        
        <p className="text-base font-serif text-[#5D4037] text-center leading-relaxed italic">
          {message}
        </p>

        <div className="flex flex-col gap-3 pt-2">
          <button
            onClick={onConfirm}
            className="w-full py-3 bg-[#8B4513] text-white text-xs uppercase tracking-widest hover:bg-[#6d360f] transition-colors font-bold cursor-pointer"
          >
            Confirm Deletion
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 text-[#5D4037] text-xs uppercase tracking-widest border border-[#2C1810]/10 hover:bg-[#2C1810]/5 transition-colors font-bold cursor-pointer"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  )
}
