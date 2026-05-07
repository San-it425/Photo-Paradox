import React from 'react';
import { motion } from 'motion/react';
import { Photo } from '../types';
import { MapPin, Calendar, Users, Hash } from 'lucide-react';

interface PhotoCardProps {
  photo: Photo;
}

export const PhotoCard: React.FC<PhotoCardProps> = ({ photo }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="bg-[#121214] border border-white/10 rounded-2xl overflow-hidden group hover:border-gold/50 transition-all duration-500 shadow-2xl"
    >
      <div className="relative aspect-square overflow-hidden bg-[#2A2A2E]">
        <div className="absolute top-3 left-3 z-10 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[8px] font-mono uppercase tracking-widest text-slate-300 border border-white/5">
          {photo.takenAt || 'Unknown Era'}
        </div>
        <img 
          src={photo.url} 
          alt={photo.description} 
          className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-110 group-hover:rotate-1 grayscale group-hover:grayscale-0 opacity-80 group-hover:opacity-100"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-5">
           <div className="bg-gold text-black text-[8px] px-2 py-0.5 self-start mb-2 uppercase tracking-widest font-bold">
             Neural Restore Active
           </div>
        </div>
      </div>
      
      <div className="p-5 space-y-4">
        <p className="text-slate-300 text-xs italic font-serif leading-relaxed line-clamp-2">
          "{photo.description}"
        </p>
        
        <div className="flex flex-wrap gap-1.5">
          {photo.tags.slice(0, 3).map(tag => (
            <span key={tag} className="px-2 py-0.5 bg-white/5 rounded text-[8px] uppercase tracking-tighter text-slate-500 font-mono border border-white/5">
              {tag}
            </span>
          ))}
        </div>

        <div className="pt-2 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-1 text-[9px] text-slate-500 uppercase tracking-widest font-mono">
            <Users className="w-3 h-3 text-gold" />
            <span>{photo.people.length} SUBJECTS</span>
          </div>
          {photo.location && (
            <div className="flex items-center gap-1 text-[9px] text-slate-500 uppercase tracking-widest font-mono">
              <MapPin className="w-3 h-3" />
              <span className="truncate max-w-[60px]">{photo.location}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
