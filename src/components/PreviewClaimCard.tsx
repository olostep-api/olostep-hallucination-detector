import React from 'react';
import { ExternalLink } from 'lucide-react';

interface Claim {
  claim: string;
  assessment: string;
  summary: string;
  original_text: string;
  fixed_original_text: string;
  confidence_score: number;
  url_sources?: string[];
}

interface PreviewClaimCardProps {
  claim: Claim;
  onAcceptFix: (claim: Claim) => void;
}

export const PreviewClaimCard: React.FC<PreviewClaimCardProps> = ({ claim, onAcceptFix }) => {
  const isTrue = claim.assessment.toLowerCase().includes('true');
  const hasFix = claim.fixed_original_text !== claim.original_text;

  return (
    <div className="bg-white border border-gray-200 p-6 space-y-6 opacity-0 animate-fade-up [animation-delay:600ms]">
      <div>
        <h3 className="font-semibold text-xl text-gray-900 mb-3">{claim.claim}</h3>
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center px-3 py-1 text-sm font-medium ${
              isTrue
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {isTrue ? '✓ Supported' : '✗ Refuted'}
          </span>
          <span className="text-gray-500 text-sm">
            {claim.confidence_score}% confidence
          </span>
        </div>
      </div>

      <p className="text-gray-700 leading-relaxed">{claim.summary}</p>

      {claim.url_sources && claim.url_sources.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm font-medium text-gray-700">Sources</div>
          <ul className="space-y-2">
            {claim.url_sources.map((source, idx) => (
              <li key={idx}>
                <a
                  href={source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-[#645bff] hover:text-[#4d44cc] transition-colors group"
                >
                  <ExternalLink size={14} className="flex-shrink-0" />
                  <span className="truncate group-hover:underline">{source}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasFix && (
        <div className="pt-4 border-t border-gray-200 space-y-3">
          <div className="text-sm font-medium text-gray-700">Suggested Fix</div>
          <div className="space-y-2 p-4 bg-gray-50">
            <p className="text-gray-500 line-through text-sm">{claim.original_text}</p>
            <p className="text-green-700 text-sm font-medium">{claim.fixed_original_text}</p>
          </div>
          <button
            onClick={() => onAcceptFix(claim)}
            className="w-full px-4 py-3 bg-[#645bff] text-white font-medium hover:bg-[#4d44cc] transition-colors"
          >
            Accept Fix
          </button>
        </div>
      )}
    </div>
  );
};