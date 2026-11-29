import { profileData } from '@/lib/data'

interface HeroProps {
  profile: {
    hero_name: string
    hero_surname: string
    hero_role: string
    hero_tags: string[]
    avatar_url?: string
  } | null
}

export default function Hero({ profile }: HeroProps) {
  // Datos dinámicos con respaldo estático por si falla la BD
  const name = profile?.hero_name || profileData.hero.name
  const surname = profile?.hero_surname || profileData.hero.surname
  const role = profile?.hero_role || profileData.hero.role
  const tags = profile?.hero_tags || profileData.hero.tags
  // Usamos la foto de la base de datos, o la que está en public como respaldo
  const imageUrl = profile?.avatar_url || "/Vicente1.png"

  return (
    <header className="relative min-h-screen bg-navy-950 flex items-center overflow-hidden pt-24 pb-0">
      {/* Fondo geométrico */}
      <div className="absolute inset-0 z-0 opacity-40">
        <div className="absolute inset-0 bg-gradient-to-br from-navy-800 to-navy-950"></div>
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-sky-300 rounded-full blur-[120px] opacity-10 translate-x-1/3 -translate-y-1/3"></div>
      </div>

      {/* COLUMNA DE IMAGEN (Posicionada de forma absoluta) */}
      <div className="absolute right-0 bottom-0 w-[55%] h-[85vh] lg:h-[90vh] z-10 flex justify-end items-end pointer-events-none">
        {/* Resplandor de fondo */}
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-sky-300 rounded-full blur-[120px] opacity-20"></div>
        
        <img
          src={imageUrl}
          alt={`${name} ${surname}`}
          className="relative z-10 h-full w-auto max-w-none object-contain object-bottom drop-shadow-2xl animate-[float_6s_ease-in-out_infinite]"
        />
      </div>

      {/* CONTENEDOR DE TEXTO */}
      <div className="relative z-20 w-full max-w-[1500px] mx-auto px-6 pointer-events-none">
        <div className="w-full lg:w-1/2 pointer-events-auto">
          <div className="flex items-center gap-3 mb-6 text-sky-300 font-mono text-xs tracking-widest uppercase">
            <span className="w-10 h-[2px] bg-sky-300"></span>
            Negocios sin fronteras · Chile
          </div>
          
          <h1 className="text-white font-display font-black leading-[0.9] tracking-tighter text-[clamp(3.5rem,6vw,6rem)]">
            {name} <br />
            <span className="text-sky-300">{surname}</span>
          </h1>
          
          <p className="mt-8 text-slate-300 text-lg md:text-xl max-w-lg leading-relaxed">
            {role}
          </p>
          
          <div className="flex flex-wrap gap-2 mt-8 max-w-lg">
            {tags.map((tag) => (
              <span key={tag} className="px-3 py-1.5 border border-white/30 text-white font-mono text-[10px] uppercase tracking-wider backdrop-blur-sm">
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6">
            <a href="#perfil" className="bg-sky-300 text-navy-950 font-bold px-6 py-3.5 hover:bg-white transition-colors flex items-center gap-2 text-sm uppercase tracking-wide whitespace-nowrap">
              Conoce mi perfil <span>↘</span>
            </a>
            <span className="hidden md:block text-white/50 font-mono text-xs uppercase tracking-widest">
              Ingeniería en Negocios Internacionales · UV
            </span>
          </div>
        </div>
      </div>

      {/* Sello VRV */}
      <div className="hidden xl:grid absolute right-[3%] bottom-[10%] w-32 h-32 border-2 border-sky-300 rounded-full place-items-center text-center text-sky-300 rotate-12 z-20 opacity-80 pointer-events-none">
        <div className="font-mono text-[10px] leading-tight tracking-widest">
          <b className="block font-display text-2xl mb-1">VRV</b>
          PERFIL<br/>PROFESIONAL<br/>2026
        </div>
      </div>
    </header>
  )
}