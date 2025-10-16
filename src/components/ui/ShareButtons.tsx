"use client";
import { useState } from 'react';
import { Twitter, Linkedin, Link2 } from 'lucide-react';

export default function ShareButtons() {
  const [copyMessage, setCopyMessage] = useState('');
  const toolUrl = 'https://hallucination-detector.olostep.com/';
  const shareText = `Check out this AI hallucination detector built with Olostep API 🚀\n\n${toolUrl}`;

  const shareOnTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(twitterUrl, '_blank');
  };

  const shareOnLinkedIn = () => {
    const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(toolUrl)}`;
    window.open(linkedinUrl, '_blank');
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(toolUrl);
      setCopyMessage('Link copied to clipboard!');
      setTimeout(() => setCopyMessage(''), 3000);
    } catch (err) {
      setCopyMessage('Failed to copy');
    }
  };

  return (
    <div className="my-12 pt-12 border-t border-gray-200 space-y-6 opacity-0 animate-fade-up">
      <h3 className="text-lg text-center text-gray-900 font-medium">
        Share this tool
      </h3>
      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <button
          onClick={shareOnTwitter}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-[#1DA1F2] text-white hover:bg-[#1a8cd8] transition-colors"
        >
          <Twitter size={18} />
          <span>Twitter</span>
        </button>

        <button
          onClick={shareOnLinkedIn}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-[#0A66C2] text-white hover:bg-[#094d92] transition-colors"
        >
          <Linkedin size={18} />
          <span>LinkedIn</span>
        </button>

        <button
          onClick={copyToClipboard}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-800 text-white hover:bg-gray-700 transition-colors"
        >
          <Link2 size={18} />
          <span>Copy Link</span>
        </button>
      </div>

      {copyMessage && (
        <div className="text-center text-[#645bff] font-medium mt-4 animate-fade-up">
          {copyMessage}
        </div>
      )}
    </div>
  );
}