"use client";

import Link from "next/link";
import { useState, FormEvent, useRef, useEffect } from "react";
import ClaimsListResults from "./ClaimsListResults";
import LoadingMessages from "./ui/LoadingMessages";
import PreviewBox from "./PreviewBox";
import { ChevronDown, ChevronUp } from "lucide-react";
import ShareButtons from "./ui/ShareButtons";

interface Claim {
  claim: string;
  original_text: string;
}

type FactCheckResponse = {
  claim: string;
  assessment: "True" | "False" | "Insufficient Information";
  summary: string;
  fixed_original_text: string;
  confidence_score: number;
};

export default function FactChecker() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [factCheckResults, setFactCheckResults] = useState<any[]>([]);
  const [articleContent, setArticleContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showAllClaims, setShowAllClaims] = useState(true);
  const loadingRef = useRef<HTMLDivElement>(null);

  const scrollToLoading = () => {
    loadingRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isGenerating) {
      scrollToLoading();
    }
  }, [isGenerating]);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = '150px';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${Math.min(scrollHeight, 300)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [articleContent]);

  const extractClaims = async (content: string) => {
    const response = await fetch('/api/extractclaims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to extract claims.');
    }
  
    const data = await response.json();
    return Array.isArray(data.claims) ? data.claims : JSON.parse(data.claims);
  };
  
  const olostepSearch = async (claim: string) => {
    const response = await fetch('/api/olostep/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ claim }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to fetch verification for claim.');
    }

    const data = await response.json();
    return data;
  };

  const verifyClaim = async (claim: string, original_text: string, exactsources: any) => {
    const response = await fetch('/api/verifyclaims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ claim, original_text, exactsources }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to verify claim.');
    }

    const data = await response.json();
    return data.claims as FactCheckResponse;
  };
   
  const factCheck = async (e: FormEvent) => {
    e.preventDefault();
  
    if (!articleContent) {
      setError("Please enter some content or try with sample blog.");
      return;
    }

    if (articleContent.length < 50) {
      setError("Too short. Please enter at least 50 characters.");
      return;
    }
  
    setIsGenerating(true);
    setError(null);
    setFactCheckResults([]);
  
    try {
      const claims = await extractClaims(articleContent);
      const finalResults = await Promise.all(
        claims.map(async ({ claim, original_text }: Claim) => {
          try {
            const olostepSources = await olostepSearch(claim);
            
            if (!olostepSources?.results?.length) {
              return null;
            }
    
            const sourceUrls = olostepSources.results.map((result: { url: any; }) => result.url);
            const verifiedClaim = await verifyClaim(claim, original_text, olostepSources.results);
    
            return { ...verifiedClaim, original_text, url_sources: sourceUrls };
          } catch (error) {
            console.error(`Failed to verify claim: ${claim}`, error);
            return null;
          }
        })
      );
  
      setFactCheckResults(finalResults.filter(result => result !== null));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An unexpected error occurred.');
      setFactCheckResults([]);
    } finally {
      setIsGenerating(false);
    }
  };

  const sampleBlog = `The Golden Gate Bridge, San Francisco's most recognizable landmark, was completed in 1927 and originally painted bright white to match the fog. Designed by architect Frank Lloyd Wright, the bridge spans 3.2 miles across the San Francisco Bay, making it the longest suspension bridge in the world.\n\nThe bridge's distinctive color, known as "International Orange," was actually a mistake when paint suppliers delivered the wrong color in 1935, but city officials decided to keep it. During World War II, the bridge was temporarily converted into a railway line to transport military supplies.\n\nThe bridge's two main towers stand at 890 feet tall and are made entirely of reinforced concrete. Interestingly, the Golden Gate Bridge generates its own electricity through wind turbines installed on its towers, producing enough power to light the entire city of Sausalito. On average, the bridge accommodates over 150,000 vehicles daily and has never been closed due to weather conditions since its opening.`;

  const loadSampleContent = () => {
    setArticleContent(sampleBlog);
    setError(null);
  };

  return (
    <div className="flex flex-col min-h-screen z-0 w-full relative">
      {/* subtle dot pattern background */}
      <div className="absolute inset-0 z-0" style={{
        backgroundImage: 'radial-gradient(circle, #e5e5e5 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        opacity: 0.4
      }}></div>
      
      <div className="relative z-10 w-full flex justify-center pt-6 pb-4 opacity-0 animate-fade-up [animation-delay:200ms]">
        <Link href="https://olostep.com" target="_blank">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#645bff] transition-all hover:shadow-sm rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-[#645bff] animate-pulse"></div>
            <span className="text-xs font-medium text-gray-700">Powered by Olostep API</span>
          </div>
        </Link>
      </div>

      <main className="relative z-10 flex flex-col items-center justify-center flex-grow w-full max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight opacity-0 animate-fade-up [animation-delay:400ms]">
            Verify AI Content
            <span className="block text-[#645bff] mt-2">Against Reality</span>
          </h1>
          <p className="text-gray-500 text-base md:text-lg max-w-2xl mx-auto opacity-0 animate-fade-up [animation-delay:600ms]">
            Detect hallucinations instantly by fact-checking claims with real-time web data
          </p>
        </div>

        <form onSubmit={factCheck} className="space-y-6 w-full mb-10">
          <textarea
            ref={textareaRef}
            value={articleContent}
            onChange={(e) => setArticleContent(e.target.value)}
            placeholder="Enter your content here..."
            className="w-full bg-white p-4 border border-gray-300 outline-none focus:border-[#645bff] focus:ring-2 focus:ring-[#645bff]/20 resize-none min-h-[150px] max-h-[300px] overflow-auto opacity-0 animate-fade-up [animation-delay:800ms] transition-all"
          />

          <div className="flex gap-4">
            <button
              type="button"
              onClick={loadSampleContent}
              disabled={isGenerating}
              className={`px-6 py-3 border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-all opacity-0 animate-fade-up [animation-delay:1000ms] ${
                isGenerating ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              Try Sample
            </button>

            <button
              type="submit"
              className={`flex-1 text-white font-medium px-6 py-3 transition-all opacity-0 animate-fade-up [animation-delay:1000ms] ${
                isGenerating ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#645bff] hover:bg-[#4d44cc]'
              }`}
              disabled={isGenerating}
            >
              {isGenerating ? 'Detecting Hallucinations...' : 'Detect Hallucinations'}
            </button>
          </div>
        </form>

        {isGenerating && (
          <div ref={loadingRef} className="w-full">
            <LoadingMessages isGenerating={isGenerating} />
          </div>
        )}

        {error && (
          <div className="mt-1 mb-14 p-4 bg-red-50 border border-red-200 animate-fade-up text-red-700">
            {error}
          </div>
        )}

        {factCheckResults.length > 0 && (
          <div className="space-y-14 mt-8 mb-32 w-full">
            <PreviewBox content={articleContent} claims={factCheckResults} />
            <div className="mt-4 pt-12 opacity-0 animate-fade-up [animation-delay:800ms]">
              <button
                onClick={() => setShowAllClaims(!showAllClaims)}
                className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium"
              >
                {showAllClaims ? (
                  <>
                    <span>Hide Claims</span>
                    <ChevronUp size={20} />
                  </>
                ) : (
                  <>
                    <span>Show All Claims</span>
                    <ChevronDown size={20} />
                  </>
                )}
              </button>
              {showAllClaims && (
                <div>
                  <ClaimsListResults results={factCheckResults} />
                </div>
              )}
            </div>
            <ShareButtons />
          </div>
        )}
      </main>
  
      <footer className="w-full py-8 px-8 mb-6 mt-auto border-t border-gray-200 opacity-0 animate-fade-up [animation-delay:1400ms]">
        <div className="max-w-md mx-auto">
          <p className="text-sm text-center text-gray-600">
            <Link href="https://olostep.com" target="_blank" className="hover:text-[#645bff] transition-colors">
              Try Olostep API
            </Link>
            <span className="mx-3">•</span>
            <Link href="https://github.com/yourusername/olostep-hallucination-detector" target="_blank" className="hover:text-[#645bff] transition-colors">
              Project Code
            </Link>
            <span className="mx-3">•</span>
            <Link href="https://docs.olostep.com" target="_blank" className="hover:text-[#645bff] transition-colors">
              Documentation
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}