'use client';

import { User, Bot } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface MessageProps {
  message: Message;
  isLoading?: boolean;
}

export function Message({ message, isLoading }: MessageProps) {
  const isUser = message.role === 'user';

  return (
    <div className={isUser ? "bg-white" : "bg-gray-50 dark:bg-gray-900/50"}>
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex gap-4">
          {/* Avatar */}
          <div className={isUser ? "order-2" : "order-1"}>
            <div className={isUser 
              ? "w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center" 
              : "w-8 h-8 bg-gray-700 rounded-md flex items-center justify-center"
            }>
              {isUser ? (
                <User className="w-4 h-4 text-white" />
              ) : (
                <Bot className="w-4 h-4 text-white" />
              )}
            </div>
          </div>
          
          {/* Content */}
          <div className={`flex-1 ${isUser ? "order-1 text-right" : "order-2"}`}>
            <div className="text-sm font-medium text-gray-900 dark:text-white mb-2">
              {isUser ? "You" : "Infrastructure Assistant"}
            </div>
            
            <div className={`message-content text-gray-800 dark:text-gray-200 ${isUser ? "text-right" : ""}`}>
              {isLoading ? (
                <div className="flex gap-1 justify-center">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full loading-dot"></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full loading-dot"></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full loading-dot"></div>
                </div>
              ) : (
                <div dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatMessage(content: string) {
  // Basic markdown-like formatting
  return content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br />');
}