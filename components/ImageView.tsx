import React, { useState } from 'react';
import { generateImageContent } from '../services/geminiService';

export const ImageView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError(null);
    setImage(null);

    try {
      const result = await generateImageContent(prompt);
      setImage(result);
    } catch (err) {
      setError("Failed to generate image. Please try a different prompt.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full bg-slate-950 p-6 flex flex-col items-center justify-center overflow-y-auto">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-100 mb-2">Image Studio</h2>
            <p className="text-slate-400">Generate visuals with Gemini 2.5 Flash Image</p>
        </div>

        <div className="bg-slate-900 p-2 rounded-xl border border-slate-800 shadow-xl">
            <form onSubmit={handleGenerate} className="flex gap-2">
                <input 
                    type="text" 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe the image you want to see..."
                    className="flex-1 bg-transparent border-none text-slate-200 px-4 py-3 focus:outline-none placeholder-slate-600"
                />
                <button 
                    type="submit"
                    disabled={loading || !prompt.trim()}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                    {loading ? 'Dreaming...' : 'Generate'}
                </button>
            </form>
        </div>

        <div className="w-full aspect-square bg-slate-900 rounded-2xl border-2 border-dashed border-slate-800 flex items-center justify-center overflow-hidden relative group">
            {image ? (
                <>
                    <img src={image} alt={prompt} className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <a 
                            href={image} 
                            download={`gemini-${Date.now()}.png`}
                            className="bg-white text-black px-4 py-2 rounded-full font-bold hover:bg-slate-200 transition-colors"
                        >
                            Download Image
                        </a>
                    </div>
                </>
            ) : (
                <div className="text-center p-8">
                     {loading ? (
                         <div className="flex flex-col items-center">
                             <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                             <p className="text-purple-400 animate-pulse">Synthesizing pixels...</p>
                         </div>
                     ) : (
                         <div className="text-slate-600">
                             <span className="text-6xl block mb-4">🖼️</span>
                             <p>Your imagination will appear here</p>
                         </div>
                     )}
                </div>
            )}
            {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90 p-6 text-center">
                    <p className="text-red-400">{error}</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
