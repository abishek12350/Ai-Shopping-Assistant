/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface QuickRepliesProps {
  replies: string[];
  onSelectReply: (reply: string) => void;
}

export default function QuickReplies({ replies, onSelectReply }: QuickRepliesProps) {
  if (!replies || replies.length === 0) return null;

  return (
    <div className="flex gap-2 py-1.5 px-1.5 overflow-x-auto scrollbar-none w-full text-gray-800">
      <div className="flex gap-1.5 flex-nowrap shrink-0">
        {replies.map((reply, i) => (
          <button
            key={i}
            onClick={() => onSelectReply(reply)}
            className="text-xs bg-white text-gray-700 hover:text-indigo-600 border border-gray-200 hover:border-indigo-300 px-3 py-1.5 rounded-full transition-all shadow-2xs hover:shadow-xs shrink-0 cursor-pointer active:scale-95"
          >
            {reply}
          </button>
        ))}
      </div>
    </div>
  );
}
