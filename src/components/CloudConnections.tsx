import React, { useState } from 'react';
import { Share2, Globe, Cloud, Check, Loader2, Link as LinkIcon, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CloudConnections: React.FC = () => {
  const [connections, setConnections] = useState({
    googlePhotos: false,
    icloud: false,
    dropbox: false
  });
  
  const [connecting, setConnecting] = useState<string | null>(null);

  const handleConnect = (id: string) => {
    setConnecting(id);
    // Simulate OAuth cycle
    setTimeout(() => {
      setConnections(prev => ({ ...prev, [id]: true }));
      setConnecting(null);
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-light tracking-[0.2em] uppercase">Storage Vaults</h2>
        <p className="text-slate-500 text-sm font-light leading-relaxed max-w-lg mx-auto italic font-serif">
          "Link your digital graveyards. Our archivist will scan for fragments across all your storage entities."
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ConnectionCard 
          id="googlePhotos"
          name="Google Photos"
          icon={<Globe className="w-6 h-6 text-blue-400" />}
          connected={connections.googlePhotos}
          connecting={connecting === 'googlePhotos'}
          onConnect={() => handleConnect('googlePhotos')}
          description="Access your main cloud library for semantic indexing."
        />
        <ConnectionCard 
          id="icloud"
          name="Apple iCloud"
          icon={<Cloud className="w-6 h-6 text-purple-400" />}
          connected={connections.icloud}
          connecting={connecting === 'icloud'}
          onConnect={() => handleConnect('icloud')}
          description="Stitch memories from your primary mobile archive."
        />
        <ConnectionCard 
          id="dropbox"
          name="Dropbox"
          icon={<Share2 className="w-6 h-6 text-blue-600" />}
          connected={connections.dropbox}
          connecting={connecting === 'dropbox'}
          onConnect={() => handleConnect('dropbox')}
          description="Index long-term storage and legacy digital prints."
        />
      </div>

      <div className="bg-gold/5 border border-gold/10 rounded-2xl p-8 space-y-4">
        <div className="flex items-center gap-3 text-gold">
          <LinkIcon className="w-5 h-5" />
          <h3 className="text-xs font-bold uppercase tracking-[0.2em]">Cross-Platform Sync Utility</h3>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed font-mono uppercase tracking-widest leading-loose">
          Once linked, the Paradox Engine will automatically poll these sources for "Visual Anchors" every 24 hours. No data is duplicated; we only store the semantic metadata and thumbnails for narrative stitching.
        </p>
        <div className="pt-4 flex items-center gap-4">
          <button className="text-[10px] text-slate-500 hover:text-gold transition-colors flex items-center gap-2 uppercase tracking-widest font-bold">
            <ExternalLink className="w-3 h-3" />
            Developer API Access
          </button>
        </div>
      </div>
    </div>
  );
};

function ConnectionCard({ id, name, icon, connected, connecting, onConnect, description }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#121214] border border-white/10 rounded-2xl p-8 space-y-6 group hover:border-gold/30 transition-all duration-500"
    >
      <div className="flex items-center justify-between">
        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center border border-white/5 group-hover:bg-white/10 transition-colors">
          {icon}
        </div>
        {connected ? (
          <div className="bg-emerald-500/10 text-emerald-500 text-[9px] px-3 py-1 rounded-full border border-emerald-500/20 uppercase tracking-widest font-bold flex items-center gap-2">
            <Check className="w-3 h-3" />
            Active
          </div>
        ) : (
          <div className="bg-slate-500/10 text-slate-500 text-[9px] px-3 py-1 rounded-full border border-slate-500/20 uppercase tracking-widest font-bold">
            Disconnected
          </div>
        )}
      </div>

      <div>
        <h3 className="text-lg font-light tracking-widest uppercase text-white mb-2">{name}</h3>
        <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
      </div>

      <button 
        onClick={onConnect}
        disabled={connected || connecting}
        className={`w-full py-4 text-[10px] font-bold uppercase tracking-[0.3em] rounded-lg border transition-all duration-500 flex items-center justify-center gap-3 ${
          connected 
          ? 'bg-transparent border-white/5 text-slate-600 cursor-default' 
          : 'bg-white text-black hover:bg-gold border-transparent'
        }`}
      >
        {connecting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Verifying Protocol...
          </>
        ) : connected ? (
          'Secured Connection'
        ) : (
          <>
            <LinkIcon className="w-3 h-3" />
            Link Storage
          </>
        )}
      </button>
    </motion.div>
  );
}
