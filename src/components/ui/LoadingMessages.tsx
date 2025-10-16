import { useEffect, useState } from "react";
import { Skeleton } from "./skeleton";

type LoadingMessagesProps = {
  isGenerating: boolean;
};

const loadingMessages = [
  "Extracting claims from content...",
  "Searching for verification sources...",
  "Analyzing claim accuracy...",
  "Cross-referencing with web data...",
  "Generating verification report...",
  "Finalizing results...",
];

const LoadingMessages: React.FC<LoadingMessagesProps> = ({ isGenerating }) => {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    if (isGenerating) {
      setCurrentMessageIndex(0);
      intervalId = setInterval(() => {
        setCurrentMessageIndex((prevIndex) => {
          const nextIndex = prevIndex + 1;
          if (nextIndex < loadingMessages.length) {
            return nextIndex;
          } else {
            clearInterval(intervalId);
            return prevIndex;
          }
        });
      }, Math.floor(Math.random() * 9000) + 3000);
    } else {
      setCurrentMessageIndex(0);
    }

    return () => clearInterval(intervalId);
  }, [isGenerating]);

  return (
    <div className="w-full mt-20 mb-40">
      <div className="text-[#645bff] text-lg font-medium mb-6 opacity-0 animate-fade-up [animation-delay:200ms]">
        {isGenerating ? loadingMessages[currentMessageIndex] : ""}
      </div>
      <div className="flex flex-col space-y-4">
        <Skeleton className="h-[100px] bg-gray-200 opacity-0 animate-fade-up [animation-delay:400ms]" />
        <div className="space-y-3">
          <Skeleton className="h-4 bg-gray-200 opacity-0 animate-fade-up [animation-delay:500ms]" />
          <Skeleton className="h-4 bg-gray-200 opacity-0 animate-fade-up [animation-delay:600ms]" />
          <Skeleton className="h-4 w-3/4 bg-gray-200 opacity-0 animate-fade-up [animation-delay:700ms]" />
        </div>
      </div>
    </div>
  );
};

export default LoadingMessages;