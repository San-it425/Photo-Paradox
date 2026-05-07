import React from 'react';
import { LogIn, Image, Sparkles, BookOpen } from 'lucide-react';
import { signIn } from '../lib/firebase';
import { motion } from 'motion/react';

export const Welcome: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
        <div className="grid grid-cols-6 gap-8 p-12 transform rotate-12 scale-150">
           {Array.from({ length: 24 }).map((_, i) => (
             <div key={i} className="aspect-square border border-white/20 rounded-3xl" />
           ))}
        </div>
      </div>

      <div className="relative z-10 text-center space-y-16 max-w-2xl">
        <motion.div
           initial={{ opacity: 0, y: -20 }}
           animate={{ opacity: 1, y: 0 }}
           className="space-y-6"
        >
          <div className="flex flex-col items-center gap-6">
             <div className="w-16 h-16 bg-gold rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.3)]">
                <div className="w-8 h-8 border-2 border-black rounded-sm rotate-45" />
             </div>
             <h1 className="text-5xl md:text-7xl font-light tracking-[0.3em] uppercase">Photo Paradox</h1>
          </div>
          <p className="text-slate-400 font-mono text-xs uppercase tracking-[0.5em] font-medium px-4 border-l border-r border-gold/30">Digital Archivist & Narrative Engine</p>
        </motion.div>

        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ delay: 0.2 }}
           className="space-y-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="p-8 bg-white/5 border border-white/10 rounded-3xl space-y-4 hover:bg-white/10 transition-colors duration-500">
                <Image className="w-6 h-6 text-gold" />
                <h3 className="text-xs uppercase tracking-widest font-semibold">Restoration</h3>
                <p className="text-[10px] text-slate-500 leading-relaxed uppercase tracking-widest">GFPGAN & DeOldify Pipeline</p>
             </div>
             <div className="p-8 bg-white/5 border border-white/10 rounded-3xl space-y-4 hover:bg-white/10 transition-colors duration-500">
                <Sparkles className="w-6 h-6 text-blue-400" />
                <h3 className="text-xs uppercase tracking-widest font-semibold">Intelligence</h3>
                <p className="text-[10px] text-slate-500 leading-relaxed uppercase tracking-widest">Semantic Context Extraction</p>
             </div>
             <div className="p-8 bg-white/5 border border-white/10 rounded-3xl space-y-4 hover:bg-white/10 transition-colors duration-500">
                <BookOpen className="w-6 h-6 text-emerald-400" />
                <h3 className="text-xs uppercase tracking-widest font-semibold">Narratives</h3>
                <p className="text-[10px] text-slate-500 leading-relaxed uppercase tracking-widest">Linked Human Histories</p>
             </div>
          </div>

          <button 
            onClick={signIn}
            className="group relative px-16 py-6 bg-white text-black font-bold rounded-lg hover:bg-gold transition-all duration-500 text-xs uppercase tracking-[0.3em] overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-4 justify-center">
              <LogIn className="w-4 h-4" />
              Begin Excavation
            </span>
          </button>
        </motion.div>

        <p className="text-slate-500 text-[9px] uppercase font-mono max-w-sm mx-auto leading-loose tracking-[0.2em] opacity-60 italic">
          "Connecting generations through the lens of semantic wisdom."
        </p>
      </div>
    </div>
  );
};
