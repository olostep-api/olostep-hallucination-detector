import React from 'react';
import { ExternalLink } from 'lucide-react';

interface ClaimsListResult {
  claim: string;
  assessment: string;
  summary: string;
  fixed_original_text: string;
  confidence_score: number;
  url_sources?: string[];
}

interface ClaimsListResultsProps {
  results: ClaimsListResult[];
}

const ClaimsListResults: React.FC<ClaimsListResultsProps> = ({ results }) => {
  const getStatusBadge = (assessment: string) => {
    const isTrue = assessment.toLowerCase().includes('true');
    return (
      <span
        className={`inline-flex items-center px-3 py-1 text-sm font-medium ${
          isTrue
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}
      >
        {isTrue ? '✓ Supported' : '✗ Refuted'}
      </span>
    );
  };

  return (
    <div className="mt-6 w-full bg-white border border-gray-200 divide-y divide-gray-200">
      {results
        .filter((result) => result.assessment.toLowerCase() !== 'insufficient information')
        .map((result, index) => (
          <div key={index} className="p-6 space-y-4">
            <h3 className="font-semibold text-lg text-gray-900">{result.claim}</h3>
            <div className="flex items-center gap-3">
              {getStatusBadge(result.assessment)}
              <span className="text-gray-500 text-sm">
                {result.confidence_score}% confidence
              </span>
            </div>
            <p className="text-gray-700 leading-relaxed">{result.summary}</p>
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700">Sources</div>
              <ul className="space-y-2">
                {result.url_sources && result.url_sources.length > 0 ? (
                  result.url_sources.map((source, idx) => (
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
                  ))
                ) : (
                  <li className="text-gray-500 text-sm italic">No sources available</li>
                )}
              </ul>
            </div>
          </div>
        ))}
    </div>
  );
};

export default ClaimsListResults;