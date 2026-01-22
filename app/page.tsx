import prisma from '@/lib/prisma'
import { createShot } from './actions'
import Link from 'next/link'

export default async function Home() {
  const shots = await prisma.espressoShot.findMany({
    orderBy: { createdAt: 'desc' },
    include: { bean: true },
  })

  const beans = await prisma.bean.findMany({
    orderBy: { name: 'asc' },
  })

  return (
    <main className="min-h-screen p-8 font-sans">
      <div className="max-w-xl mx-auto space-y-16">
        {/* Header */}
        <header className="text-center space-y-4">
          <div className="flex justify-end">
             <Link href="/beans" className="text-xs uppercase tracking-widest text-[#5D4037] hover:underline mb-4 inline-block">
               Gérer les Grains →
             </Link>
          </div>
          <h1 className="text-5xl font-serif text-[#2C1810] tracking-tight">
            Maison Espresso
          </h1>
          <p className="text-[#5D4037] italic font-serif">
            Journal de dégustation
          </p>
          <div className="w-16 h-0.5 bg-[#2C1810]/10 mx-auto mt-6" />
        </header>

        {/* Form Section */}
        <section>
          <form action={createShot} className="space-y-8 bg-white p-8 shadow-[0_2px_20px_-10px_rgba(0,0,0,0.1)] border border-[#2C1810]/5">
            <h2 className="text-xl font-serif text-[#2C1810] mb-6 flex items-center gap-2">
              <span className="text-[#1B4D3E]">✦</span> Nouvelle Extraction
            </h2>
            
            <div className="space-y-8">
               <div className="group">
                <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                  Café Utilisé
                </label>
                <div className="relative">
                  <select 
                    name="beanId"
                    className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-lg font-serif appearance-none cursor-pointer"
                    defaultValue=""
                  >
                    <option value="" disabled>Sélectionner un grain...</option>
                    {beans.map(bean => (
                      <option key={bean.id} value={bean.id}>
                        {bean.name} {bean.roaster ? `(${bean.roaster})` : ''}
                      </option>
                    ))}
                    <option value="">Aucun / Inconnu</option>
                  </select>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[#5D4037]">
                    ▼
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-8">
                <div className="group">
                  <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                    Dose (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    name="dose"
                    required
                    className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-lg font-serif"
                    placeholder="18.0"
                  />
                </div>
                <div className="group">
                  <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                    Yield (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    name="weight"
                    required
                    className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-lg font-serif"
                    placeholder="36.0"
                  />
                </div>
                <div className="group">
                  <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                    Time (s)
                  </label>
                  <input
                    type="number"
                    step="1"
                    name="brewTime"
                    required
                    className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-lg font-serif"
                    placeholder="30"
                  />
                </div>
              </div>

              {/* Taste Feedback */}
              <div className="space-y-6 pt-4 border-t border-[#2C1810]/5">
                <h3 className="text-sm font-serif text-[#5D4037] italic mb-4">Profil de Tasse</h3>
                
                <div className="grid grid-cols-2 gap-8">
                  <div className="group">
                    <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                      Équilibre
                    </label>
                    <div className="relative">
                      <select 
                        name="sourBitter"
                        className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-base font-serif appearance-none cursor-pointer"
                        defaultValue="0"
                      >
                        <option value="-2">Très Acide</option>
                        <option value="-1">Acide</option>
                        <option value="0">Équilibré</option>
                        <option value="1">Amer</option>
                        <option value="2">Très Amer</option>
                      </select>
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[#5D4037] text-xs">▼</div>
                    </div>
                  </div>

                  <div className="group">
                    <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                      Corps (1-5)
                    </label>
                     <input
                      type="range"
                      name="strength"
                      min="1"
                      max="5"
                      defaultValue="3"
                      className="w-full accent-[#1B4D3E]"
                    />
                    <div className="flex justify-between text-[10px] text-[#5D4037]/60 mt-1 font-serif">
                      <span>Léger</span>
                      <span>Intense</span>
                    </div>
                  </div>
                </div>

                <div className="group">
                    <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                      Note Globale
                    </label>
                    <div className="flex justify-between gap-2">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <label key={score} className="flex-1 cursor-pointer">
                          <input 
                            type="radio" 
                            name="overallScore" 
                            value={score} 
                            className="peer sr-only"
                          />
                          <div className="text-center py-2 border border-[#2C1810]/20 peer-checked:bg-[#1B4D3E] peer-checked:text-white peer-checked:border-[#1B4D3E] transition-all hover:bg-[#2C1810]/5 font-serif text-lg">
                            {score}
                          </div>
                        </label>
                      ))}
                    </div>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                  Notes
                </label>
                <textarea
                  name="notes"
                  className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors font-serif resize-none"
                  rows={2}
                  placeholder="Arômes, remarques..."
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#1B4D3E] text-[#F9F8F4] py-3 px-6 uppercase tracking-widest text-sm font-bold hover:bg-[#143d30] transition-colors cursor-pointer"
            >
              Enregistrer
            </button>
          </form>
        </section>

        {/* List Section */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="h-px bg-[#2C1810]/10 flex-1" />
            <h2 className="text-lg font-serif text-[#5D4037] italic">Historique</h2>
            <div className="h-px bg-[#2C1810]/10 flex-1" />
          </div>

          {shots.length === 0 ? (
            <p className="text-center text-[#5D4037]/60 font-serif italic">
              Aucune extraction enregistrée.
            </p>
          ) : (
            <div className="grid gap-6">
              {shots.map((shot) => {
                const ratio = shot.dose > 0 ? (shot.weight / shot.dose).toFixed(2) : '0.00'
                
                return (
                  <article
                    key={shot.id}
                    className="group relative bg-white p-6 shadow-[0_2px_10px_-5px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)] transition-shadow border-l-2 border-transparent hover:border-[#1B4D3E]"
                  >
                    <div className="flex justify-between items-baseline mb-3">
                      <time className="text-xs text-[#5D4037]/60 uppercase tracking-widest">
                        {shot.createdAt.toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                        })}
                      </time>
                      <div className="flex gap-2 items-center">
                         {shot.overallScore && (
                           <span className="bg-[#2C1810] text-[#F9F8F4] text-xs font-bold px-2 py-0.5 rounded-full">
                             {shot.overallScore}/5
                           </span>
                         )}
                         <span className="font-serif text-[#1B4D3E] text-sm">
                          {shot.createdAt.toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>

                    {shot.bean && (
                      <div className="mb-4 pb-3 border-b border-[#2C1810]/5">
                        <span className="text-lg font-serif text-[#2C1810] block">
                          {shot.bean.name}
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-4 gap-4 mb-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase text-[#5D4037]/60 tracking-wider">In</span>
                        <span className="font-serif text-lg text-[#2C1810]">{shot.dose}g</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase text-[#5D4037]/60 tracking-wider">Out</span>
                        <span className="font-serif text-lg text-[#2C1810]">{shot.weight}g</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase text-[#5D4037]/60 tracking-wider">Ratio</span>
                        <span className="font-serif text-lg text-[#1B4D3E]">1:{ratio}</span>
                      </div>
                       <div className="flex flex-col">
                        <span className="text-[10px] uppercase text-[#5D4037]/60 tracking-wider">Time</span>
                        <span className="font-serif text-lg text-[#2C1810]">{shot.brewTime}s</span>
                      </div>
                    </div>

                    {(shot.sourBitter !== null || shot.strength !== null || shot.notes) && (
                       <div className="pt-3 border-t border-[#2C1810]/5 space-y-2">
                          <div className="flex gap-4 text-xs font-serif text-[#5D4037] italic">
                             {shot.sourBitter !== null && (
                               <span>
                                 {shot.sourBitter === 0 ? 'Équilibré' : 
                                  shot.sourBitter > 0 ? (shot.sourBitter === 2 ? 'Très Amer' : 'Amer') :
                                  (shot.sourBitter === -2 ? 'Très Acide' : 'Acide')}
                               </span>
                             )}
                             {shot.strength !== null && (
                               <span>
                                 Corps: {shot.strength}/5
                               </span>
                             )}
                          </div>
                          {shot.notes && (
                            <p className="text-[#5D4037] text-sm leading-relaxed">
                              "{shot.notes}"
                            </p>
                          )}
                       </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
