import { API_URL } from '@/lib/api'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

export default function Education() {
  const [items, setItems] = useState<any[]>([])

  useEffect(() => {
    fetch(`${API_URL}/api/education`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setItems(data) })
  }, [])

  // Separamos los datos: por un lado la formación principal (UV, WCO) y por otro los cursos
  const mainItems = items.filter(i => i.type !== 'Curso / Certificación')
  const courses = items.filter(i => i.type === 'Curso / Certificación')

  return (
    <section id="formacion" className="py-24 md:py-32 bg-paper overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center gap-4 text-navy-700 font-mono text-xs uppercase tracking-widest mb-6">
          03 / Formación y participación <span className="w-12 h-px bg-navy-700"></span>
        </div>
        <h2 className="font-display font-extrabold text-4xl md:text-5xl leading-tight text-navy-950 mb-12">
          Conocimiento en movimiento.
        </h2>

        {/* 1. TARJETAS GRANDES (Universidad y WCO) */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {mainItems.map((item, idx) => (
            <motion.div 
              key={item.id || idx} 
              initial={{ opacity: 0, y: 30 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              viewport={{ once: true }} 
              transition={{ delay: idx * 0.1 }}
              className={`p-8 md:p-10 relative overflow-hidden group hover:shadow-2xl transition-shadow duration-500 ${
                item.type === 'Formación académica' 
                  ? 'bg-sky-300' 
                  : 'bg-white border border-navy-950/10'
              }`}
            >
              <span className={`font-mono text-xs uppercase tracking-wider mb-6 block ${
                item.type !== 'Formación académica' ? 'text-muted' : ''
              }`}>
                {item.type}
              </span>
              <h3 className="font-display font-extrabold text-2xl md:text-3xl leading-tight mb-4 relative z-10 max-w-xs">
                {item.title}
              </h3>
              <p className={`text-sm relative z-10 ${
                item.type === 'Formación académica' ? 'text-navy-950/80' : 'text-muted'
              }`}>
                {item.institution}
                {item.description && <><br/>{item.description}</>}
              </p>
              <span className={`font-mono text-xs mt-8 block relative z-10 ${
                item.type !== 'Formación académica' ? 'text-navy-700' : ''
              }`}>
                {item.period}
              </span>
              
              {/* Marca de agua de fondo */}
              <span className={`absolute -right-4 -bottom-8 font-display font-black leading-none group-hover:scale-110 transition-transform duration-500 ${
                item.type === 'Formación académica' ? 'text-[10rem] text-navy-950/5' : 'text-[6rem] text-navy-950/5 -right-2 bottom-2'
              }`}>
                {item.type === 'Formación académica' ? 'UV' : 'WCO'}
              </span>
            </motion.div>
          ))}
        </div>

        {/* 2. TARJETAS PEQUEÑAS (Cursos) */}
        {courses.length > 0 && (
          <div className="grid md:grid-cols-2 gap-6">
            {courses.map((course, idx) => (
              <motion.div 
                key={course.id || idx}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 + (idx * 0.1) }}
                className="bg-cream border border-navy-950/10 p-6 flex gap-4 items-start hover:border-navy-950/30 transition-colors cursor-default"
              >
                <div className="w-10 h-10 bg-navy-950 text-white flex items-center justify-center font-display font-bold shrink-0">
                  0{idx + 1}
                </div>
                <div>
                  <h4 className="font-bold text-sm mb-2 leading-snug">{course.title}</h4>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted">{course.institution}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}