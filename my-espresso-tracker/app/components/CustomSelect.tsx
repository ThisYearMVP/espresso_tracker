'use client'

import { useState, useRef, useEffect } from 'react'

type Option = {
  label: string
  value: string | number
}

type Props = {
  name: string
  label?: string
  options: Option[]
  defaultValue?: string | number
  placeholder?: string
  className?: string
}

export default function CustomSelect({ name, label, options, defaultValue, placeholder, className }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState(defaultValue || "")
  const containerRef = useRef<HTMLDivElement>(null)

  // Update selected state when defaultValue prop changes
  useEffect(() => {
    setSelected(defaultValue || "")
  }, [defaultValue])

  // Handle clicking outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const selectedOption = options.find(opt => String(opt.value) === String(selected))

  return (
    <div className={`relative ${className || ''}`} ref={containerRef}>
      {label && (
        <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold select-none">
          {label}
        </label>
      )}
      
      {/* Hidden input to ensure Server Actions work */}
      <input type="hidden" name={name} value={selected} />
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full text-left p-2 border-b border-[#2C1810]/20 bg-transparent 
          focus:outline-hidden transition-all duration-300 flex justify-between items-center group
          ${isOpen ? 'border-[#1B4D3E]' : 'hover:border-[#2C1810]/40'}
        `}
      >
        <span className={`text-lg font-serif ${selectedOption ? 'text-[#2C1810]' : 'text-[#2C1810]/40'} truncate`}>
          {selectedOption ? selectedOption.label : (placeholder || "Select...")}
        </span>
        <span 
          className={`text-[#5D4037] text-[10px] transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        >
          ▼
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-[#F9F8F4] border border-[#2C1810]/10 shadow-[0_4px_20px_-5px_rgba(44,24,16,0.15)] origin-top">
          <div className="max-h-60 overflow-auto py-1 custom-scrollbar">
            {options.map((option) => {
              const isSelected = String(option.value) === String(selected)
              return (
                <div
                  key={option.value}
                  onClick={() => {
                    setSelected(option.value)
                    setIsOpen(false)
                  }}
                  className={`
                    px-4 py-3 cursor-pointer transition-colors duration-150 text-sm font-serif
                    ${isSelected 
                      ? 'bg-[#1B4D3E]/10 text-[#1B4D3E] font-bold' 
                      : 'text-[#2C1810] hover:bg-[#1B4D3E] hover:text-[#F9F8F4]'
                    }
                  `}
                >
                  {option.label}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
