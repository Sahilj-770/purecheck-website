'use client';

import React, { useState, useEffect } from 'react';
import { X, Database, Check, AlertCircle, Save, Trash2 } from 'lucide-react';
import {
  getActiveFirebaseConfig,
  saveStoredFirebaseConfig,
  clearStoredFirebaseConfig,
  isFirebaseConfigured,
  FirebaseConfigOptions,
} from '@/lib/firebase';

interface FirebaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigUpdated: () => void;
}

export function FirebaseConfigModal({
  isOpen,
  onClose,
  onConfigUpdated,
}: FirebaseConfigModalProps) {
  const [databaseURL, setDatabaseURL] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [projectId, setProjectId] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const active = getActiveFirebaseConfig();
      setDatabaseURL(active.databaseURL || '');
      setApiKey(active.apiKey || '');
      setProjectId(active.projectId || '');
      setIsSaved(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newConfig: FirebaseConfigOptions = {
      databaseURL: databaseURL.trim(),
      apiKey: apiKey.trim() || 'demo-api-key',
      projectId: projectId.trim() || 'purecheck-rtdb',
      authDomain: `${projectId.trim() || 'purecheck'}.firebaseapp.com`,
    };
    saveStoredFirebaseConfig(newConfig);
    setIsSaved(true);
    onConfigUpdated();
    setTimeout(() => {
      onClose();
    }, 900);
  };

  const handleClear = () => {
    clearStoredFirebaseConfig();
    setDatabaseURL('');
    setApiKey('');
    setProjectId('');
    onConfigUpdated();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Firebase RTDB Configuration"
    >
      <div className="relative w-full max-w-lg border border-white/20 bg-[#0A0A0C] p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 size-8 rounded-full border border-white/15 flex items-center justify-center text-[#8A8F98] hover:text-white hover:border-white/50 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="flex items-center justify-center size-10 border border-white/15 bg-black text-white">
            <Database className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Firebase RTDB Config
            </h2>
            <p className="text-[11px] font-mono text-[#8A8F98] uppercase">
              Path: /devices/nodemcu_01
            </p>
          </div>
        </div>

        <div className="mb-6 p-3 border border-white/[0.12] bg-black flex items-center justify-between text-xs font-mono">
          <span className="text-[#8A8F98] uppercase">State:</span>
          {isFirebaseConfigured() ? (
            <span className="text-white font-semibold flex items-center space-x-2 uppercase">
              <span className="size-1.5 rounded-full bg-white" />
              <span>Configured &amp; Active</span>
            </span>
          ) : (
            <span className="text-[#8A8F98] font-semibold flex items-center space-x-1.5 uppercase">
              <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Simulation Active</span>
            </span>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block font-bold text-[#8A8F98] uppercase tracking-wider mb-1.5">
              Database URL *
            </label>
            <input
              type="url"
              required
              placeholder="https://your-project-default-rtdb.firebaseio.com"
              value={databaseURL}
              onChange={(e) => setDatabaseURL(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black border border-white/[0.16] text-white focus:outline-none focus:border-white transition-colors placeholder:text-white/25"
            />
          </div>

          <div>
            <label className="block font-bold text-[#8A8F98] uppercase tracking-wider mb-1.5">
              Project ID
            </label>
            <input
              type="text"
              placeholder="purecheck-water-monitor"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black border border-white/[0.16] text-white focus:outline-none focus:border-white transition-colors placeholder:text-white/25"
            />
          </div>

          <div>
            <label className="block font-bold text-[#8A8F98] uppercase tracking-wider mb-1.5">
              API Key (Optional)
            </label>
            <input
              type="text"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black border border-white/[0.16] text-white focus:outline-none focus:border-white transition-colors placeholder:text-white/25"
            />
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-full border border-white/15 text-[#8A8F98] hover:text-white hover:border-white/40 transition-colors uppercase"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Reset</span>
            </button>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full border border-white/15 text-[#8A8F98] hover:text-white transition-colors uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center space-x-1.5 px-5 py-2 rounded-full bg-white text-black font-semibold hover:bg-white/90 transition-colors uppercase"
              >
                {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                <span>{isSaved ? 'Saved' : 'Save & Connect'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
