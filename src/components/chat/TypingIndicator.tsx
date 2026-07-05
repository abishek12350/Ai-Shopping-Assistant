/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Sparkles, Terminal } from 'lucide-react';

interface TypingIndicatorProps {
  statusText?: string;
}

export default function TypingIndicator({ statusText }: TypingIndicatorProps) {
  return (
    <div className="flex flex-col gap-1 w-full max-w-sm self-start my-1 text-gray-800">
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100 flex-shrink-0 animate-pulse text-indigo-600">
          <Sparkles size={14} className="animate-spin duration-3000" />
        </div>
        
        <div className="bg-gray-50 border border-gray-100/70 p-3 rounded-2xl rounded-tl-sm shadow-xs flex flex-col gap-2 flex-1">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce delay-100"></span>
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce delay-200"></span>
            <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce delay-300"></span>
          </div>
          
          {statusText && (
            <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-mono bg-gray-100/50 px-2 py-1 rounded-md mt-1 border border-gray-100/50">
              <Terminal size={10} className="text-gray-400" />
              <span className="animate-pulse">{statusText}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
