import prisma from '@/lib/prisma'
import { createBean } from '../actions'
import Link from 'next/link'
import DeleteBeanButton from '../components/DeleteBeanButton'

export default async function BeansPage() {
  const beans = await prisma.bean.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <main className="min-h-screen p-8 font-sans relative isolate">
      {/* Background Image */}
      <div 
        className="fixed inset-0 -z-10 opacity-[0.07] pointer-events-none mix-blend-multiply bg-repeat"
        style={{ backgroundImage: 'url(/images/Coffee_Beans.jpg)', backgroundSize: '600px' }}
      />

      <div className="max-w-xl mx-auto space-y-16">
        <header className="text-center space-y-4">
          <Link href="/" className="block text-xs uppercase tracking-widest text-[#5D4037] mb-8 hover:underline">
            ← Back to Journal
          </Link>
          <h1 className="text-4xl font-serif text-[#2C1810] tracking-tight">
            The Pantry
          </h1>
          <p className="text-[#5D4037] italic font-serif">
            Your coffee beans
          </p>
          <div className="w-16 h-0.5 bg-[#2C1810]/10 mx-auto mt-6" />
        </header>

        {/* Add Bean Form */}
        <section>
          <form action={createBean} className="space-y-8 bg-white p-8 shadow-[0_2px_20px_-10px_rgba(0,0,0,0.1)] border border-[#2C1810]/5">
            <h2 className="text-xl font-serif text-[#2C1810] mb-6 flex items-center gap-2">
              <span className="text-[#1B4D3E]">✦</span> New Bean
            </h2>
            
            <div className="space-y-6">
              <div className="group">
                <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                  Bean Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-lg font-serif rounded-none"
                  placeholder="Ethiopie Yirgacheffe"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-8">
                <div className="group">
                  <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                    Roaster
                  </label>
                  <input
                    type="text"
                    name="roaster"
                    className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-lg font-serif rounded-none"
                    placeholder="Maison Verlet"
                  />
                </div>
                <div className="group">
                  <label className="block text-xs uppercase tracking-widest text-[#5D4037] mb-2 font-bold">
                    Roast Date
                  </label>
                  <input
                    type="date"
                    name="roastDate"
                    className="w-full p-2 bg-transparent border-b border-[#2C1810]/20 focus:border-[#1B4D3E] focus:outline-hidden transition-colors text-lg font-serif rounded-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#1B4D3E] text-[#F9F8F4] py-3 px-6 uppercase tracking-widest text-sm font-bold hover:bg-[#143d30] transition-colors cursor-pointer"
            >
              Add to Pantry
            </button>
          </form>
        </section>

        {/* Bean List */}
        <section className="space-y-8">
            <div className="flex items-center gap-4">
            <div className="h-px bg-[#2C1810]/10 flex-1" />
            <h2 className="text-lg font-serif text-[#5D4037] italic">Collection</h2>
            <div className="h-px bg-[#2C1810]/10 flex-1" />
          </div>

          {beans.length === 0 ? (
            <p className="text-center text-[#5D4037]/60 font-serif italic">
              No beans saved.
            </p>
          ) : (
            <div className="grid gap-4">
              {beans.map((bean) => (
                <article
                  key={bean.id}
                  className="bg-white p-6 shadow-[0_2px_10px_-5px_rgba(0,0,0,0.05)] border border-[#2C1810]/5 flex justify-between items-center"
                >
                  <div>
                    <h3 className="text-xl font-serif text-[#2C1810] mb-1">{bean.name}</h3>
                    {bean.roaster && (
                      <p className="text-sm text-[#5D4037] uppercase tracking-wider">{bean.roaster}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {bean.roastDate && (
                      <div className="text-right">
                         <span className="text-[10px] uppercase text-[#5D4037]/60 tracking-wider block">Roasted on</span>
                         <span className="font-serif text-[#2C1810]">
                          {bean.roastDate.toLocaleDateString('en-GB')}
                         </span>
                      </div>
                    )}
                    <DeleteBeanButton id={bean.id} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}