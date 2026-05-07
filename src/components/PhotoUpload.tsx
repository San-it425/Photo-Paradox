import React, { useState, useCallback } from 'react';
import { Upload, Camera, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzePhoto } from '../services/geminiService';
import { compressImage } from '../lib/imageUtils';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../AuthContext';

interface PhotoUploadProps {
  onComplete: () => void;
}

export const PhotoUpload: React.FC<PhotoUploadProps> = ({ onComplete }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>('');

  const processFile = async (file: File) => {
    if (!user) return;
    setLoading(true);
    setStatus('Developing negative...');

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        let base64 = e.target?.result as string;
        
        setStatus('Optimizing resolution...');
        try {
          // Compress to stay under 1MB limit (Firestore) 
          // 1200px is enough for Gemini analysis and UI display
          base64 = await compressImage(base64, 1200, 1200, 0.7);
        } catch (compErr) {
          console.warn('Compression failed, attempting original...', compErr);
        }

        setStatus('Archivist is analyzing details...');
        const analysis = await analyzePhoto(base64, file.type);
        
        setStatus('Storing in vault...');
        const photoData = {
          url: base64,
          userId: user.uid,
          timestamp: serverTimestamp(),
          takenAt: analysis.estimatedYear || '',
          location: analysis.location || '',
          description: analysis.description,
          tags: analysis.tags,
          people: analysis.people,
          restorationStatus: 'none',
          narrativeIds: []
        };

        const path = `users/${user.uid}/photos`;
        try {
          await addDoc(collection(db, path), photoData);
          setStatus('Archived successfully.');
          setTimeout(() => {
            setLoading(false);
            onComplete();
          }, 1500);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      setStatus('Failed to archiver.');
      setLoading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="relative group">
      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md"
          >
            <div className="text-center p-8">
              <Loader2 className="w-12 h-12 text-gold animate-spin mx-auto mb-4" />
              <motion.p 
                key={status}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-white font-mono text-sm tracking-widest uppercase"
              >
                {status}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <label className="flex flex-col items-center justify-center w-full h-80 border-2 border-dashed border-white/10 rounded-3xl cursor-pointer hover:bg-white/5 hover:border-gold/30 transition-all duration-500 group relative">
        <div className="absolute inset-4 border border-white/5 rounded-2xl pointer-events-none" />
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <div className="w-20 h-20 bg-[#121214] rounded-full flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#1A1A1E] transition-all duration-500 border border-white/10">
            <Upload className="w-8 h-8 text-slate-500 group-hover:text-gold" />
          </div>
          <p className="mb-2 text-sm text-slate-300 font-light uppercase tracking-[0.2em]">Digitize Fragment</p>
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Supports scans & remnants</p>
        </div>
        <input type="file" className="hidden" accept="image/*" onChange={onFileChange} disabled={loading} />
      </label>
    </div>
  );
};
