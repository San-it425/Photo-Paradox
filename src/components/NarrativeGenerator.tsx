import React, { useState } from 'react';
import { Sparkles, Loader2, BookOpen, Quote } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateNarrative } from '../services/geminiService';
import { Photo } from '../types';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../AuthContext';

interface NarrativeGeneratorProps {
  photos: Photo[];
  onComplete: () => void;
}

export const NarrativeGenerator: React.FC<NarrativeGeneratorProps> = ({ photos, onComplete }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [narrative, setNarrative] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!user || photos.length < 2) return;
    setLoading(true);
    
    try {
      const result = await generateNarrative(photos.map(p => ({ url: p.url, description: p.description })));
      setNarrative(result);
      
      const path = `users/${user.uid}/narratives`;
      await addDoc(collection(db, path), {
        userId: user.uid,
        title: `Paradox Echo: ${new Date().toLocaleDateString()}`,
        content: result,
        photoIds: photos.map(p => p.id),
        timestamp: serverTimestamp(),
        anchors: photos.flatMap(p => p.tags).slice(0, 5)
      });
      
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user?.uid}/narratives`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#121214] border border-white/10 rounded-3xl p-10 relative overflow-hidden shadow-2xl">
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <div className="w-64 h-64 border-8 border-gold rounded-full rotate-45 transform translate-x-1/2 -translate-y-1/2" />
      </div>

      <div className="relative z-10 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.2)]">
            <Sparkles className="w-6 h-6 text-black" />
          </div>
          <div>
            <h2 className="text-2xl font-light text-white tracking-widest uppercase">The Narrator</h2>
            <p className="text-[9px] text-slate-500 font-mono uppercase tracking-[0.4em]">Stitching Human Histories</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {narrative ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="relative pl-10 border-l border-gold/30">
                <Quote className="absolute top-0 left-3 w-6 h-6 text-gold opacity-30" />
                <p className="text-slate-300 font-serif leading-relaxed text-xl italic font-light">
                  {narrative}
                </p>
              </div>
              <button 
                onClick={() => { setNarrative(null); onComplete(); }}
                className="w-full py-5 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 transition-all font-bold uppercase tracking-[0.3em] text-[10px]"
              >
                Archive Memory
              </button>
            </motion.div>
          ) : (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
            >
              <p className="text-slate-400 text-sm leading-relaxed font-light font-serif italic border-l border-white/10 pl-6">
                "The archivist sees patterns where others see noise. By linking your fragments, we create a tapestry of intent."
              </p>
              <button 
                onClick={handleGenerate}
                disabled={loading || photos.length < 2}
                className="group relative w-full py-5 bg-white text-black rounded-lg hover:bg-gold active:scale-95 transition-all overflow-hidden flex items-center justify-center gap-3 font-bold uppercase text-[10px] tracking-[0.2em]"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Curate Life Narrative</span>
                  </>
                )}
                {photos.length < 2 && (
                  <span className="absolute inset-0 bg-black/80 cursor-not-allowed flex items-center justify-center text-[10px] font-mono uppercase tracking-widest text-slate-500">
                    Need 2+ fragments to stitch
                  </span>
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
