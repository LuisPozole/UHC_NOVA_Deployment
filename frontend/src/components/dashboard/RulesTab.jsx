import { ScrollText, Trophy } from 'lucide-react';

export default function RulesTab() {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto py-4">
      <h1 className="text-2xl md:text-4xl font-black italic uppercase text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400 mb-6 md:mb-8 text-center">
        El Códex Oficial
      </h1>

      <div className="space-y-8">
        {/* Rules Section */}
        <section className="glass-panel p-4 md:p-8 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
          
          <div className="flex items-center gap-4 mb-6 border-b border-gray-700/50 pb-4 relative z-10">
            <ScrollText className="w-8 h-8 text-blue-400" />
            <h2 className="text-2xl font-bold text-white uppercase tracking-wider">Reglamento del Torneo</h2>
          </div>

          <div className="space-y-4 text-gray-300 relative z-10">
            <div className="flex gap-4 items-start">
              <span className="text-blue-400 font-bold mt-1">01.</span>
              <div>
                <h4 className="text-white font-bold uppercase text-sm mb-1">Estructura del Mapa</h4>
                <p className="text-sm">El borde inicial será de <strong>2000x2000</strong> bloques. Y se reducirá a 100x100 en el Episodio 6. (Cada episodio dura 20 minutos).</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <span className="text-blue-400 font-bold mt-1">02.</span>
              <div>
                <h4 className="text-white font-bold uppercase text-sm mb-1">Mecánicas de Juego</h4>
                <p className="text-sm">El daño por caída está <strong>desactivado</strong>. La regeneración natural está <span className="text-red-400 font-bold">DESACTIVADA</span> (UHC). El Nether está bloqueado permanentemente.</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <span className="text-blue-400 font-bold mt-1">03.</span>
              <div>
                <h4 className="text-white font-bold uppercase text-sm mb-1">Alianzas y Combate</h4>
                <p className="text-sm">Prohibido formar alianzas (Crossteaming) con otros escuadrones. El combate o PvP se activará al inicio del Episodio 2. El fuego amigo está habilitado.</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <span className="text-blue-400 font-bold mt-1">04.</span>
              <div>
                <h4 className="text-white font-bold uppercase text-sm mb-1">Drop de Manzanas</h4>
                <p className="text-sm">Las hojas de roble y roble oscuro tienen un <strong>5% de probabilidad</strong> de soltar una manzana al romperse o decaer.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Prizes Section */}
        <section className="glass-panel p-4 md:p-8 rounded-2xl relative overflow-hidden border border-emerald-500/20">
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-600/10 rounded-full blur-2xl -ml-20 -mb-20 pointer-events-none" />
          
          <div className="flex items-center gap-4 mb-6 border-b border-gray-700/50 pb-4 relative z-10">
            <Trophy className="w-8 h-8 text-emerald-400" />
            <h2 className="text-2xl font-bold text-white uppercase tracking-wider">Bolsa de Premios</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 text-center shadow-lg relative overflow-hidden order-2 md:order-1 mt-4 md:mt-8">
              <div className="text-gray-400 font-black text-xl mb-2">2º LUGAR</div>
              <p className="text-3xl text-white font-mono font-bold">$100 <span className="text-sm text-gray-500">USD</span></p>
            </div>

            <div className="bg-gradient-to-b from-yellow-500/20 to-gray-800/80 border border-yellow-500/50 rounded-xl p-8 text-center shadow-[0_0_30px_rgba(234,179,8,0.15)] relative overflow-hidden order-1 md:order-2 transform scale-105 z-10">
              <div className="absolute top-0 inset-x-0 h-1 bg-yellow-500" />
              <div className="text-yellow-400 font-black text-2xl mb-2">🏆 CAMPEONES</div>
              <p className="text-5xl text-white font-mono font-bold">$300 <span className="text-xl text-yellow-500/70">USD</span></p>
              <p className="text-xs text-yellow-200/50 mt-4 uppercase tracking-widest">+ Rango Permanente</p>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 text-center shadow-lg relative overflow-hidden order-3 mt-4 md:mt-8">
              <div className="text-orange-400/80 font-black text-xl mb-2">3º LUGAR</div>
              <p className="text-3xl text-white font-mono font-bold">$50 <span className="text-sm text-gray-500">USD</span></p>
            </div>

          </div>
        </section>
      </div>
    </div>
  );
}
