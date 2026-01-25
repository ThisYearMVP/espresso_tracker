'use client'

import { useState } from 'react'
import { analyzeShots } from '../actions'

type AnalysisResult = {
  patterns: string[]
  commonIssues: string[]
  whatWorkedWell: string[]
}

export default function ShotAnalyzer() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await analyzeShots()
      if (data) {
        setResult(data)
      } else {
        setError("No shots to analyze or analysis failed.")
      }
    } catch (e) {
      setError("An error occurred during analysis.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="h-px bg-[#2C1810]/10 flex-1" />
        <h2 className="text-lg font-serif text-[#5D4037] italic">Barista Assistant (AI)</h2>
        <div className="h-px bg-[#2C1810]/10 flex-1" />
      </div>

      <div className="text-center">
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="bg-[#5D4037] text-white px-6 py-2 uppercase tracking-widest text-xs font-bold hover:bg-[#4a332a] transition-colors disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Analyze my shots"}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-800 text-sm font-serif text-center border border-red-100">
          {error}
        </div>
      )}

      {result && (
        <div className="bg-[#F9F8F4] p-6 border border-[#2C1810]/10 shadow-sm space-y-6 font-serif">
          <div>
            <h3 className="text-[#1B4D3E] font-bold text-sm uppercase tracking-widest mb-3">
              Identified Patterns
            </h3>
            <ul className="list-disc list-inside text-[#5D4037] text-sm space-y-1">
              {result.patterns.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[#8B4513] font-bold text-sm uppercase tracking-widest mb-3">
              Common Issues
            </h3>
            <ul className="list-disc list-inside text-[#5D4037] text-sm space-y-1">
              {result.commonIssues.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[#1B4D3E] font-bold text-sm uppercase tracking-widest mb-3">
              What Worked Well
            </h3>
            <ul className="list-disc list-inside text-[#5D4037] text-sm space-y-1">
              {result.whatWorkedWell.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
