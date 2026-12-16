import { API_URL } from '@/lib/api'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

export default function Skills() {
  const [skills, setSkills] = useState<any[]>([])

  useEffect(() => {
    fetch(`${API_URL}/api/skills`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setSkills(data) })
  }, [])

  return (
    <section id="competencias" className="py-24 bg-[#e4eaf0] overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center gap-4 text-navy-700 font-mono text-xs uppercase tracking-widest mb-6">
          04 / Áreas de interés <span className="w-12 h-px bg-navy-700"></span>
        </div>
        <h2 className="font-display font-extrabold text-4xl md:text-5xl leading-tight text-navy-950 mb-12">
          Una visión amplia del comercio.
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-1 bg-navy-950/10 border border-navy-950/10">
          {skills.map((skill, idx) => (
            <motion.div key={skill.id || idx} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }}
              className="bg-[#e4eaf0] p-8 min-h-[200px] transition-all duration-300 hover:bg-sky-300 hover:-translate-y-1 group"
            >
              <span className="text-navy-700 font-mono text-xs group-hover:text-navy-950/70 transition-colors">
                0{idx + 1} — 0{skills.length}
              </span>
              <h3 className="font-display font-bold text-xl mt-6 mb-3 group-hover:text-navy-950 transition-colors">{skill.title}</h3>
              <p className="text-muted text-sm leading-relaxed group-hover:text-navy-950/80 transition-colors">{skill.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}