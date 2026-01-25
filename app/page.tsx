import prisma from '@/lib/prisma'
import { createShot } from './actions'
import Link from 'next/link'
import { Prisma } from '@prisma/client'
import ShotAnalyzer from './components/ShotAnalyzer'
import CustomSelect from './components/CustomSelect'
import DeleteShotButton from './components/DeleteShotButton'

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ beanId?: string; minScore?: string }>
}) {
  const { beanId, minScore } = await searchParams
  
  const where: Prisma.EspressoShotWhereInput = {}
  if (beanId) where.beanId = parseInt(beanId)
  if (minScore) where.overallScore = { gte: parseInt(minScore) }

  const shots = await prisma.espressoShot.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { bean: true },
  })

  const beans = await prisma.bean.findMany({
    orderBy: { name: 'asc' },
  })

  // Compare the most recent 2 shots from the filtered list
  const compareShots = shots.slice(0, 2)
  const showComparison = compareShots.length === 2

  // Transform beans for select options
  const beanOptions = [
    { label: "All beans", value: "" },
    ...beans.map(b => ({ label: b.name, value: b.id }))
  ]

  const scoreOptions = [
    { label: "All scores", value: "" },
    { label: "3+ (Okay)", value: "3" },
    { label: "4+ (Good)", value: "4" },
    { label: "5 (Excellent)", value: "5" }
  ]

  const beanSelectOptions = [
    { label: "None / Unknown", value: "" },
    ...beans.map(b => ({ 
      label: `${b.name} ${b.roaster ? `(${b.roaster})` : ''}`, 
      value: b.id 
    }))
  ]

  const balanceOptions = [
    { label: "Very Sour", value: "-2" },
    { label: "Sour", value: "-1" },
    { label: "Balanced", value: "0" },
    { label: "Bitter", value: "1" },
    { label: "Very Bitter", value: "2" },
  ]

  return (
    <main className="min-h-screen p-8 font-sans relative isolate">
      {/* Background Image */}
      <div 
        className="fixed inset-0 -z-10 opacity-[0.07] pointer-events-none mix-blend-multiply bg-repeat"
        style={{ backgroundImage: 'url(/images/Coffee_Beans.jpg)', backgroundSize: '600px' }}
      />

      <div className="max-w-xl mx-auto space-y-12">
        {/* Header */}
        <header className="text-center space-y-4">
          <div className="flex justify-end">
             <Link href="/beans" className="text-xs uppercase tracking-widest text-[#5D4037] hover:underline mb-4 inline-block">
               Manage Beans →
             </Link>
          </div>
          <h1 className="text-5xl font-serif text-[#2C1810] tracking-tight">
            Maison Espresso
          </h1>
          <p className="text-[#5D4037] italic font-serif">
            Tasting Journal
          </p>
          <div className="w-16 h-0.5 bg-[#2C1810]/10 mx-auto mt-6" />
        </header>

        {/* Filter Section */}
        <section className="bg-white p-6 shadow-sm border border-[#2C1810]/5">
           <form className="flex flex-col sm:flex-row gap-4 items-end">
             <div className="w-full sm:w-1/2">
                <CustomSelect
                  name="beanId"
                  label="Filter by Bean"
                  options={beanOptions}
                  defaultValue={beanId}
                  placeholder="Select Bean"
                />
             </div>
             <div className="w-full sm:w-1/2">
                <CustomSelect 
                  name="minScore"
                  label="Min. Score"
                  options={scoreOptions}
                  defaultValue={minScore}
                  placeholder="Select Score"
                />
             </div>
             <button type="submit" className="w-full sm:w-auto px-4 py-2 bg-[#5D4037] text-white text-xs uppercase tracking-widest font-bold hover:bg-[#4a332a] transition-colors h-[42px] mb-[1px]">
               Filter
             </button>
              {(beanId || minScore) && (
                <Link href="/" className="flex items-center justify-center px-4 py-2 text-[#5D4037] text-xs uppercase tracking-widest border border-[#5D4037] hover:bg-[#5D4037]/5 transition-colors text-center w-full sm:w-auto h-[42px] mb-[1px]">
                  Reset
                </Link>
              )}
           </form>
        </section>

        {/* AI Analysis Section */}
        <section>
          <ShotAnalyzer />
        </section>

        {/* Comparison Section */}
        {showComparison && (
          <section className="space-y-4">
             <div className="flex items-center gap-4">
                <div className="h-px bg-[#2C1810]/10 flex-1" />
                <h2 className="text-lg font-serif text-[#5D4037] italic">Recent Comparison</h2>
                <div className="h-px bg-[#2C1810]/10 flex-1" />
             </div>
             <div className="bg-white border border-[#2C1810]/5 shadow-sm overflow-hidden">
                <table className="w-full text-sm font-serif">
                   <thead className="bg-[#2C1810]/5 text-[#5D4037]">
                      <tr>
                        <th className="p-3 text-left font-normal italic">Parameter</th>
                        <th className="p-3 text-left font-normal italic border-l border-[#2C1810]/5">
                          {compareShots[0].createdAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} (Recent)
                        </th>
                        <th className="p-3 text-left font-normal italic border-l border-[#2C1810]/5">
                           {compareShots[1].createdAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} (Previous)
                        </th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-[#2C1810]/5 text-[#2C1810]">
                      <tr>
                         <td className="p-3 text-[#5D4037] text-xs uppercase tracking-widest">Dose</td>
                         <td className="p-3 border-l border-[#2C1810]/5">{compareShots[0].dose}g</td>
                         <td className="p-3 border-l border-[#2C1810]/5">{compareShots[1].dose}g</td>
                      </tr>
                      <tr>
                         <td className="p-3 text-[#5D4037] text-xs uppercase tracking-widest">Yield</td>
                         <td className="p-3 border-l border-[#2C1810]/5">{compareShots[0].weight}g</td>
                         <td className="p-3 border-l border-[#2C1810]/5">{compareShots[1].weight}g</td>
                      </tr>
                      <tr>
                         <td className="p-3 text-[#5D4037] text-xs uppercase tracking-widest">Time</td>
                         <td className="p-3 border-l border-[#2C1810]/5">{compareShots[0].brewTime}s</td>
                         <td className="p-3 border-l border-[#2C1810]/5">{compareShots[1].brewTime}s</td>
                      </tr>
                      <tr>
                         <td className="p-3 text-[#5D4037] text-xs uppercase tracking-widest">Ratio</td>
                         <td className="p-3 border-l border-[#2C1810]/5">1:{(compareShots[0].weight / compareShots[0].dose).toFixed(2)}</td>
                         <td className="p-3 border-l border-[#2C1810]/5">1:{(compareShots[1].weight / compareShots[1].dose).toFixed(2)}</td>
                      </tr>
                      <tr>
                         <td className="p-3 text-[#5D4037] text-xs uppercase tracking-widest">Score</td>
                         <td className="p-3 border-l border-[#2C1810]/5 font-bold text-[#1B4D3E]">
                           {compareShots[0].overallScore ? `${compareShots[0].overallScore}/5` : '-'}
                         </td>
                         <td className="p-3 border-l border-[#2C1810]/5">
                            {compareShots[1].overallScore ? `${compareShots[1].overallScore}/5` : '-'}
                         </td>
                      </tr>
                   </tbody>
                </table>
             </div>
          </section>
        )}

        {/* Create Shot Form */}
        <section>
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-xl font-serif text-[#2C1810] flex items-center gap-2">
              <span className="text-[#1B4D3E]">✦</span> Log Shot
            </h2>
             <div className="h-px bg-[#2C1810]/10 flex-1" />
          </div>
          
          <form action={createShot} className="space-y-8 bg-white p-8 shadow-[0_2px_20px_-10px_rgba(0,0,0,0.1)] border border-[#2C1810]/5">
            {/* ... Existing form inputs ... */}
             <div className="space-y-8">
               <div className="group">
                <CustomSelect
                  name="beanId"
                  label="Bean Used"
                  options={beanSelectOptions}
                  placeholder="Select a bean..."
                />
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
                    className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-lg font-serif appearance-none rounded-none"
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
                    className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-lg font-serif appearance-none rounded-none"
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
                    className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-lg font-serif appearance-none rounded-none"
                    placeholder="30"
                  />
                </div>
              </div>

              {/* Taste Feedback */}
              <div className="space-y-6 pt-4 border-t border-[#2C1810]/5">
                <h3 className="text-sm font-serif text-[#5D4037] italic mb-4">Cup Profile</h3>
                
                <div className="grid grid-cols-2 gap-8">
                  <div className="group">
                    <CustomSelect
                      name="sourBitter"
                      label="Balance"
                      options={balanceOptions}
                      defaultValue="0"
                    />
                  </div>

                  <div className="group">
                    <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                      Body (1-5)
                    </label>
                     <input
                      type="range"
                      name="strength"
                      min="1"
                      max="5"
                      step="0.1"
                      defaultValue="3"
                      className="w-full accent-[#1B4D3E]"
                    />
                    <div className="flex justify-between text-[10px] text-[#5D4037]/60 mt-1 font-serif">
                      <span>Light</span>
                      <span>Bold</span>
                    </div>
                  </div>
                </div>

                <div className="group">
                    <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                      Overall Score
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
                  className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors font-serif resize-none rounded-none"
                  rows={2}
                  placeholder="Aromas, remarks..."
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#1B4D3E] text-[#F9F8F4] py-3 px-6 uppercase tracking-widest text-sm font-bold hover:bg-[#143d30] transition-colors cursor-pointer"
            >
              Save
            </button>
          </form>
        </section>

        {/* List Section */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="h-px bg-[#2C1810]/10 flex-1" />
            <h2 className="text-lg font-serif text-[#5D4037] italic">History</h2>
            <div className="h-px bg-[#2C1810]/10 flex-1" />
          </div>

          {shots.length === 0 ? (
            <p className="text-center text-[#5D4037]/60 font-serif italic">
              No shots found matching these criteria.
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
                        {shot.createdAt.toLocaleDateString('en-GB', {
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
                          {shot.createdAt.toLocaleTimeString('en-GB', {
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

                    <div className="flex flex-col gap-3 mt-4 pt-3 border-t border-[#2C1810]/5">
                      <div className="flex justify-between items-end">
                        <div className="flex flex-col gap-2">
                          {(shot.sourBitter !== null || shot.strength !== null) && (
                            <div className="flex gap-4 text-xs font-serif text-[#5D4037] italic">
                               {shot.sourBitter !== null && (
                                 <span>
                                   {shot.sourBitter === 0 ? 'Balanced' : 
                                    shot.sourBitter > 0 ? (shot.sourBitter === 2 ? 'Very Bitter' : 'Bitter') :
                                    (shot.sourBitter === -2 ? 'Very Sour' : 'Sour')}
                                 </span>
                               )}
                               {shot.strength !== null && (
                                 <span>
                                   Body: {Number(shot.strength).toFixed(1)}/5
                                 </span>
                               )}
                            </div>
                          )}
                          {shot.notes && (
                            <p className="text-[#5D4037] text-sm leading-relaxed italic">
                              "{shot.notes}"
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 ml-4">
                          <DeleteShotButton id={shot.id} />
                        </div>
                      </div>
                    </div>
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
