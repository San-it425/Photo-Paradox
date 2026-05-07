import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Welcome } from './components/Welcome';
import { PhotoUpload } from './components/PhotoUpload';
import { PhotoCard } from './components/PhotoCard';
import { NarrativeGenerator } from './components/NarrativeGenerator';
import { CloudConnections } from './components/CloudConnections';
import { Photo, Narrative } from './types';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, logout } from './lib/firebase';
import { LogOut, Sparkles, Image as ImageIcon, BookOpen, Clock, Settings, User as UserIcon, Link2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { user, profile, loading } = useAuth();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [narratives, setNarratives] = useState<Narrative[]>([]);
  const [view, setView] = useState<'photos' | 'narratives' | 'upload' | 'connections'>('photos');

  useEffect(() => {
    if (!user) return;

    const photosPath = `users/${user.uid}/photos`;
    const qPhotos = query(collection(db, photosPath), orderBy('timestamp', 'desc'));
    const unsubPhotos = onSnapshot(qPhotos, (snapshot) => {
      setPhotos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Photo)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, photosPath));

    const narrativesPath = `users/${user.uid}/narratives`;
    const qNarratives = query(collection(db, narrativesPath), orderBy('timestamp', 'desc'));
    const unsubNarratives = onSnapshot(qNarratives, (snapshot) => {
      setNarratives(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Narrative)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, narrativesPath));

    return () => {
      unsubPhotos();
      unsubNarratives();
    };
  }, [user]);

  if (loading) {
     return (
       <div className="min-h-screen bg-black flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.4em] text-zinc-500">
          Decrypting paradox...
       </div>
     );
  }

  if (!user) return <Welcome />;

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-100 font-sans selection:bg-gold/30">
      {/* Sidebar / Navigation */}
      <nav className="fixed left-0 top-0 h-full w-20 md:w-24 border-r border-white/10 bg-[#0E0E10] flex flex-col items-center py-10 z-40">
        <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center mb-16 shadow-[0_0_20px_rgba(212,175,55,0.2)]">
          <div className="w-6 h-6 border-2 border-black rounded-sm rotate-45" />
        </div>

        <div className="flex-1 space-y-12">
          <NavIcon 
            icon={<ImageIcon />} 
            active={view === 'photos'} 
            onClick={() => setView('photos')} 
            label="Archive" 
          />
          <NavIcon 
            icon={<BookOpen />} 
            active={view === 'narratives'} 
            onClick={() => setView('narratives')} 
            label="Essays" 
          />
          <NavIcon 
            icon={<Sparkles className={view === 'upload' ? 'text-black' : 'text-gold'} />} 
            active={view === 'upload'} 
            onClick={() => setView('upload')} 
            label="Restore" 
          />
          <NavIcon 
            icon={<Link2 />} 
            active={view === 'connections'} 
            onClick={() => setView('connections')} 
            label="Vaults" 
          />
        </div>

        <div className="space-y-8">
          <button 
            onClick={logout}
            className="p-3 text-slate-600 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10 p-0.5 bg-gradient-to-tr from-gold to-transparent">
            <img src={profile?.photoURL || 'https://via.placeholder.com/40'} alt="Profile" className="w-full h-full object-cover rounded-full" />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pl-20 md:pl-24 min-h-screen pb-24">
        <header className="px-8 md:px-16 py-12 md:py-20 sticky top-0 bg-[#0A0A0B]/80 backdrop-blur-2xl z-30 border-b border-white/5">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-3">
              <h1 className="text-4xl md:text-6xl font-light tracking-widest uppercase">
                {view === 'photos' && 'Archives'}
                {view === 'narratives' && 'Narratives'}
                {view === 'upload' && 'Excavation'}
                {view === 'connections' && 'Vaults'}
              </h1>
              <div className="flex items-center gap-4">
                <span className="h-px w-8 bg-gold" />
                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-[0.4em]">
                  Segmenting {profile?.displayName}'s Timeline
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-8 text-[9px] font-mono uppercase tracking-[0.2em] text-slate-400 bg-white/5 px-8 py-4 rounded-lg border border-white/10">
              <div className="flex items-center gap-3">
                <span className="w-1.5 h-1.5 bg-gold rounded-full" />
                <span>{photos.length} Fragments Found</span>
              </div>
              <div className="flex items-center gap-3 border-l border-white/10 pl-8">
                <span className="w-1.5 h-1.5 bg-white/40 rounded-full" />
                <span>{narratives.length} Histories Cured</span>
              </div>
            </div>
          </div>
        </header>

        <section className="px-8 md:px-16 py-16 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {view === 'photos' && (
              <motion.div 
                key="archive"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
              >
                {photos.length === 0 ? (
                   <div className="col-span-full py-40 text-center space-y-8">
                      <div className="w-24 h-24 border border-dashed border-white/10 rounded-full flex items-center justify-center mx-auto">
                        <ImageIcon className="w-10 h-10 text-slate-800" />
                      </div>
                      <p className="text-slate-500 uppercase tracking-[0.3em] text-[10px] font-mono italic">"The paradox awaits its first entry."</p>
                      <button 
                        onClick={() => setView('upload')}
                        className="px-12 py-4 border border-white/10 hover:border-gold hover:text-gold text-slate-300 text-[10px] font-bold rounded-lg uppercase tracking-[0.2em] transition-all"
                      >
                        Initiate Excavation
                      </button>
                   </div>
                ) : (
                  photos.map(photo => (
                    <PhotoCard key={photo.id} photo={photo} />
                  ))
                )}
              </motion.div>
            )}

            {view === 'narratives' && (
              <motion.div 
                key="narratives"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-16 max-w-4xl mx-auto"
              >
                <NarrativeGenerator 
                  photos={photos.slice(0, 5)} 
                  onComplete={() => setView('narratives')} 
                />
                
                <div className="mt-24 space-y-20">
                   <div className="flex items-center gap-6">
                     <h3 className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.5em] whitespace-nowrap">
                       Narrative Sequence
                     </h3>
                     <div className="h-px w-full bg-white/10" />
                   </div>
                   {narratives.map(narr => (
                     <motion.article 
                        key={narr.id}
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        className="grid grid-cols-1 md:grid-cols-12 gap-8 group"
                     >
                        <div className="md:col-span-3 space-y-2">
                           <time className="text-[10px] text-gold font-mono uppercase tracking-[0.2em] block">
                             {new Date(narr.timestamp?.seconds * 1000).toLocaleDateString()}
                           </time>
                           <h4 className="text-xl font-light uppercase tracking-widest text-slate-300 group-hover:text-gold transition-colors">
                             {narr.title}
                           </h4>
                        </div>
                        <div className="md:col-span-9 space-y-6">
                           <p className="text-slate-400 font-serif leading-relaxed text-lg italic font-light border-l border-white/10 pl-8 transition-colors group-hover:border-gold/50">
                              {narr.content}
                           </p>
                           <div className="flex flex-wrap gap-6 pl-8">
                              {narr.anchors.map(anchor => (
                                <span key={anchor} className="text-[9px] uppercase tracking-[0.3em] font-mono text-slate-600 font-medium">#{anchor}</span>
                              ))}
                           </div>
                        </div>
                     </motion.article>
                   ))}
                </div>
              </motion.div>
            )}

            {view === 'upload' && (
              <motion.div 
                key="upload"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="max-w-2xl mx-auto space-y-16"
              >
                <div className="text-center space-y-6">
                   <h2 className="text-4xl font-light tracking-[0.2em] uppercase">Fragment Excavation</h2>
                   <p className="text-slate-500 text-sm font-light leading-relaxed max-w-lg mx-auto">
                     "Old photos suffer from noise and sepia-fade. Our archivist reconstructs these digital graveyards into studio-quality memories."
                   </p>
                </div>
                <div className="space-y-6">
                  <PhotoUpload onComplete={() => setView('photos')} />
                  <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-white/5" />
                    <span className="text-[9px] font-mono text-slate-700 uppercase tracking-widest">or</span>
                    <div className="h-px flex-1 bg-white/5" />
                  </div>
                  <button 
                    onClick={() => setView('connections')}
                    className="w-full py-5 bg-white/5 border border-white/5 hover:border-gold/30 hover:bg-gold/5 text-slate-400 hover:text-gold rounded-2xl transition-all duration-500 uppercase text-[10px] tracking-[0.2em] flex items-center justify-center gap-3"
                  >
                    <Link2 className="w-4 h-4" />
                    Import from Storage Vaults (Google/iCloud)
                  </button>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-6">
                   <div className="flex items-center justify-between">
                     <p className="text-[10px] uppercase tracking-[0.3em] text-gold font-bold flex items-center gap-3">
                       <Sparkles className="w-4 h-4" />
                       Restoration Pipeline Active
                     </p>
                     <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest">v2.4.0-GFPGAN</span>
                   </div>
                   <div className="space-y-4">
                      <RestoreStep label="Neural In-painting" progress={100} />
                      <RestoreStep label="Semantic Anchor Mapping" progress={85} />
                      <RestoreStep label="Contextual Narrative Stitching" progress={92} />
                   </div>
                </div>
              </motion.div>
            )}

            {view === 'connections' && (
              <motion.div 
                key="connections"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <CloudConnections />
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}

function RestoreStep({ label, progress }: { label: string, progress: number }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[8px] uppercase tracking-widest text-slate-500 font-mono">
        <span>{label}</span>
        <span>{progress}%</span>
      </div>
      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-gold shadow-[0_0_10px_rgba(212,175,55,0.5)]"
        />
      </div>
    </div>
  );
}

function NavIcon({ icon, active, onClick, label }: { icon: React.ReactNode, active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`group relative flex flex-col items-center gap-3 transition-all duration-500 ${active ? 'text-gold' : 'text-slate-600 hover:text-slate-300'}`}
    >
      <div className={`p-5 rounded-full transition-all duration-500 ${active ? 'bg-gold shadow-[0_0_20px_rgba(212,175,55,0.3)] text-black' : 'bg-transparent border border-white/5'}`}>
        {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-5 h-5' })}
      </div>
      <span className={`text-[8px] uppercase tracking-[0.4em] font-mono font-bold transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
        {label}
      </span>
      {active && (
        <motion.div 
          layoutId="nav-indicator"
          className="absolute -left-10 md:-left-12 top-1/2 -translate-y-1/2 w-1 h-10 bg-gold rounded-r-full shadow-[0_0_10px_rgba(212,175,55,0.5)]"
        />
      )}
    </button>
  );
}
