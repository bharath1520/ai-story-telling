/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { BookOpen, Sparkles, User, Clock, AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

type Genre = 'Horror' | 'Comedy' | 'Sci-Fi' | 'Fantasy';
type Length = 'Short' | 'Medium' | 'Long';

export default function App() {
  const [genre, setGenre] = useState<Genre>('Fantasy');
  const [characterName, setCharacterName] = useState('');
  const [length, setLength] = useState<Length>('Short');
  const [story, setStory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateStory = async () => {
    if (!characterName.trim()) {
      setError("Please enter a character name.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setStory(null);

    try {
      const lengthPrompt = {
        'Short': 'around 200 words',
        'Medium': 'around 500 words',
        'Long': 'around 1000 words'
      }[length];

      const prompt = `Write a creative ${genre} story featuring a character named ${characterName}. 
      The story should be ${lengthPrompt} in length. 
      Make it engaging, well-paced, and true to the ${genre} genre.`;

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const generatedText = response.text;
      if (generatedText) {
        setStory(generatedText);
      } else {
        throw new Error("No story was generated. Please try again.");
      }
    } catch (err: any) {
      console.error("Story generation error:", err);
      setError(err.message || "Failed to connect to the AI. Please check your API key or connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Header */}
      <header className="border-b border-[#141414] p-6 md:p-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#141414] p-2 rounded-sm">
              <BookOpen className="text-[#E4E3E0] w-6 h-6" />
            </div>
            <h1 className="text-2xl md:text-3xl font-serif italic tracking-tight">
              AI Story Generator using LLM
            </h1>
          </div>
          <div className="hidden md:block text-[10px] uppercase tracking-widest opacity-50 font-mono">
            Powered by Gemini 3 Flash
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-8 grid md:grid-cols-[350px_1fr] gap-8">
        {/* Controls Sidebar */}
        <aside className="space-y-8">
          <section className="space-y-6">
            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-widest opacity-50 font-mono flex items-center gap-2">
                <Sparkles size={12} /> Genre
              </label>
              <select 
                value={genre}
                onChange={(e) => setGenre(e.target.value as Genre)}
                className="w-full bg-transparent border border-[#141414] p-3 font-mono text-sm focus:outline-none focus:bg-[#141414] focus:text-[#E4E3E0] transition-colors appearance-none cursor-pointer"
              >
                <option value="Fantasy">Fantasy</option>
                <option value="Sci-Fi">Sci-Fi</option>
                <option value="Horror">Horror</option>
                <option value="Comedy">Comedy</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-widest opacity-50 font-mono flex items-center gap-2">
                <User size={12} /> Character Name
              </label>
              <input 
                type="text"
                placeholder="e.g. Arthur, Luna, X-42..."
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                className="w-full bg-transparent border border-[#141414] p-3 font-mono text-sm focus:outline-none focus:bg-white transition-colors"
                onKeyDown={(e) => e.key === 'Enter' && generateStory()}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-widest opacity-50 font-mono flex items-center gap-2">
                <Clock size={12} /> Story Length
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Short', 'Medium', 'Long'] as Length[]).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLength(l)}
                    className={`p-2 text-xs font-mono border border-[#141414] transition-all ${
                      length === l ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#141414]/5'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={generateStory}
              disabled={isLoading}
              className="w-full bg-[#141414] text-[#E4E3E0] p-4 font-mono text-sm flex items-center justify-center gap-3 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Generating...
                </>
              ) : (
                <>
                  <RefreshCw size={18} />
                  Generate Story
                </>
              )}
            </button>
          </section>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 p-4 flex gap-3 text-red-800"
            >
              <AlertCircle className="shrink-0" size={18} />
              <p className="text-xs font-mono leading-relaxed">{error}</p>
            </motion.div>
          )}
        </aside>

        {/* Story Display Area */}
        <article className="min-h-[400px] border border-[#141414] bg-white/50 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center"
              >
                <div className="w-12 h-12 border-2 border-[#141414] border-t-transparent rounded-full animate-spin mb-4" />
                <p className="font-serif italic text-lg">Weaving your tale...</p>
                <p className="text-[10px] font-mono uppercase tracking-widest opacity-40 mt-2">Consulting the stars</p>
              </motion.div>
            ) : story ? (
              <motion.div 
                key="story"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-8 md:p-12 space-y-6"
              >
                <div className="flex items-center justify-between border-b border-[#141414]/10 pb-4">
                  <h2 className="font-serif italic text-2xl">The Chronicles of {characterName}</h2>
                  <span className="text-[10px] font-mono bg-[#141414] text-[#E4E3E0] px-2 py-1 uppercase tracking-tighter">
                    {genre}
                  </span>
                </div>
                <div className="prose prose-stone max-w-none">
                  {story.split('\n').map((paragraph, i) => (
                    paragraph.trim() && (
                      <p key={i} className="font-serif text-lg leading-relaxed mb-6 text-[#141414]/90">
                        {paragraph}
                      </p>
                    )
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center opacity-20"
              >
                <BookOpen size={64} strokeWidth={1} />
                <p className="font-serif italic text-xl mt-4">Your story begins here.</p>
                <p className="text-xs font-mono uppercase tracking-widest mt-2">Enter details and click generate</p>
              </motion.div>
            )}
          </AnimatePresence>
        </article>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto p-8 border-t border-[#141414]/10 text-center">
        <p className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
          © {new Date().getFullYear()} AI Story Generator • Crafted with Gemini AI
        </p>
      </footer>
    </div>
  );
}
