import { motion } from 'framer-motion'
import { useState } from 'react'
import type { FormEvent } from 'react'

export default function Contact() {
  const [result, setResult] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    setResult("")

    // Guardamos el formulario en una variable antes del await
    const form = event.currentTarget
    const formData = new FormData(form)
    
    formData.append("access_key", "8368ec26-197b-4930-b30f-125ce251740e")
    formData.append("subject", "Nuevo mensaje desde tu portafolio web")
    formData.append("from_name", "Portafolio Vicente Ríos")

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      })

      // Le decimos a TypeScript qué forma tiene la respuesta
      const data = await response.json() as { success: boolean }

      if (data.success) {
        setResult("¡Mensaje enviado con éxito! Te contactaré a la brevedad.")
        form.reset()
      } else {
        setResult("Hubo un error al enviar. Por favor, intenta de nuevo.")
      }
    } catch (error) {
      setResult("Error de conexión. Revisa tu internet e intenta de nuevo.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="contacto" className="py-24 md:py-32 bg-navy-950 text-white relative overflow-hidden">
      {/* Marca de agua gigante */}
      <motion.div 
        initial={{ opacity: 0, x: 100 }}
        whileInView={{ opacity: 0.03, x: 0 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        viewport={{ once: true }}
        className="absolute -right-10 -bottom-20 font-display font-black text-[15rem] md:text-[25rem] leading-none pointer-events-none select-none z-0"
      >
        VRV
      </motion.div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          {/* Lado Izquierdo: Texto y Links */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-4 text-sky-300 font-mono text-xs uppercase tracking-widest mb-6">
              05 / Próximo capítulo <span className="w-12 h-px bg-sky-300"></span>
            </div>
            <h2 className="font-display font-black text-4xl md:text-6xl lg:text-7xl leading-[0.95] tracking-tight mb-8">
              Las buenas oportunidades <span className="text-sky-300">no conocen fronteras.</span>
            </h2>
            <p className="text-white/70 text-lg md:text-xl max-w-lg leading-relaxed mb-10">
              Vicente Ríos Valdivia · Ingeniero en Negocios Internacionales. Un perfil orientado a conectar conocimientos, personas y procesos en un entorno global.
            </p>

            <div className="flex flex-col gap-4">
              <a 
                href="mailto:vriosvaldivia@gmail.com" 
                className="flex items-center gap-4 text-white/80 hover:text-sky-300 transition-colors w-fit"
              >
                <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center">
                  @
                </div>
                <span className="font-mono text-sm">vriosvaldivia@gmail.com</span>
              </a>
              
              <a 
                href="https://www.linkedin.com/in/vriosvaldivia/" 
                target="_blank" 
                rel="noreferrer" 
                className="flex items-center gap-4 text-white/80 hover:text-sky-300 transition-colors w-fit"
              >
                <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-xs">
                  in
                </div>
                <span className="font-mono text-sm">linkedin.com/in/vriosvaldivia</span>
              </a>
            </div>
          </motion.div>

          {/* Lado Derecho: Formulario */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="bg-white/5 backdrop-blur-md border border-white/10 p-8 md:p-10"
          >
            <h3 className="font-display font-bold text-2xl mb-6">Envíame un mensaje</h3>
            
            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <label htmlFor="name" className="block font-mono text-xs uppercase tracking-wider text-white/60 mb-2">Nombre completo</label>
                <input 
                  type="text" 
                  name="name" 
                  id="name" 
                  required 
                  className="w-full bg-navy-950/50 border border-white/10 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-sky-300 transition-colors"
                  placeholder="Ej. Juan Pérez"
                />
              </div>
              <div>
                <label htmlFor="email" className="block font-mono text-xs uppercase tracking-wider text-white/60 mb-2">Correo electrónico</label>
                <input 
                  type="email" 
                  name="email" 
                  id="email" 
                  required 
                  className="w-full bg-navy-950/50 border border-white/10 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-sky-300 transition-colors"
                  placeholder="juan@ejemplo.com"
                />
              </div>
              <div>
                <label htmlFor="message" className="block font-mono text-xs uppercase tracking-wider text-white/60 mb-2">Mensaje</label>
                <textarea 
                  name="message" 
                  id="message" 
                  required 
                  rows={4}
                  className="w-full bg-navy-950/50 border border-white/10 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-sky-300 transition-colors resize-none"
                  placeholder="¿En qué puedo ayudarte?"
                ></textarea>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-sky-300 text-navy-950 font-bold px-8 py-4 hover:bg-white transition-colors flex items-center justify-center gap-2 text-sm uppercase tracking-wide disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Enviando..." : "Enviar mensaje ↗"}
              </button>

              {result && (
                <div className={`p-4 text-sm text-center font-mono ${result.includes("éxito") ? "bg-green-500/20 text-green-300 border border-green-500/30" : "bg-red-500/20 text-red-300 border border-red-500/30"}`}>
                  {result}
                </div>
              )}
            </form>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
