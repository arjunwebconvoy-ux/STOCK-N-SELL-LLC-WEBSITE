import { useState, type FormEvent } from 'react';
import { Download, Image as ImageIcon, Loader2 } from 'lucide-react';

type ImageSize = '1K' | '2K' | '4K';
type AspectRatio = '16:9' | '4:3' | '1:1' | '3:4';

const PRESETS = [
  'Industrial cassava starch processing line in a clean modern factory, stainless steel hoppers and conveyors, overhead lighting',
  'Commercial private-label retail product packaging prototype on a neutral studio table, clean industrial design',
  'Heavy-duty hydraulic concrete brick manufacturing plant inside a steel-frame industrial facility',
];

export function AiImageStudio() {
  const [prompt, setPrompt] = useState(PRESETS[0]);
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          imageSize,
          aspectRatio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to generate concept visual.');
      } else {
        setGeneratedUrl(data.imageUrl);
      }
    } catch {
      setError('Network error while generating visual.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-semibold text-[#EA580C]">Sourcing Concept Visualizer</p>
          <h3 className="font-display text-xl font-bold text-slate-900">
            Generate Factory, Packaging &amp; Product Reference Visuals
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Create high-resolution visual briefs for supplier RFQs and industrial planning in 1K,
            2K, or 4K output.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
          1K · 2K · 4K Output
        </span>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Visual Brief Prompt
          </label>
          <textarea
            rows={3}
            required
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the factory line, industrial machine, or custom product packaging..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#0B192C]"
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {PRESETS.map((preset, i) => (
              <button
                key={preset}
                type="button"
                onClick={() => setPrompt(preset)}
                className="text-xs text-slate-600 hover:text-[#EA580C] underline underline-offset-2"
              >
                Sample Brief {i + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Image Size Selector: 1K, 2K, 4K */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Output Resolution (Image Size)
            </span>
            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl">
              {(['1K', '2K', '4K'] as ImageSize[]).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setImageSize(size)}
                  className={`py-2 text-xs font-mono font-semibold rounded-lg transition-colors ${
                    imageSize === size
                      ? 'bg-[#0B192C] text-white'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio Selector */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Aspect Ratio
            </span>
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl">
              {(['16:9', '4:3', '1:1', '3:4'] as AspectRatio[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspectRatio(ratio)}
                  className={`py-2 text-xs font-mono font-semibold rounded-lg transition-colors ${
                    aspectRatio === ratio
                      ? 'bg-[#0B192C] text-white'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-[#EA580C] hover:bg-[#c2410c] disabled:opacity-60 text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Rendering {imageSize} Concept Visual...</span>
            </>
          ) : (
            <>
              <ImageIcon className="w-4 h-4" />
              <span>Generate {imageSize} Concept Image</span>
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          {error}
        </div>
      )}

      {generatedUrl && (
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
          <img
            src={generatedUrl}
            alt="Generated sourcing concept visual"
            referrerPolicy="no-referrer"
            className="w-full max-h-[460px] object-contain bg-[#071224]"
          />
          <div className="px-4 py-3 flex items-center justify-between text-xs border-t border-slate-200 bg-white">
            <span className="font-mono text-slate-600">
              Resolution: {imageSize} · Aspect: {aspectRatio}
            </span>
            <a
              href={generatedUrl}
              download={`stocknsell-concept-${imageSize.toLowerCase()}.png`}
              className="inline-flex items-center gap-1.5 font-semibold text-[#0B192C] hover:text-[#EA580C]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Image</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
