import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '../../../../shared/types';
import { MessageItem } from './MessageItem';

interface MessageListProps {
  messages: ChatMessage[];
  streamingMessageId: string | null;
  streamingContent: string;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  streamingMessageId,
  streamingContent
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages or active streaming content
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  return (
    <div
      ref={containerRef}
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--vscode-editor-background, #1e1e1e)',
        scrollBehavior: 'smooth'
      }}
    >
      {messages.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}

      {/* Renders the message that is currently streaming */}
      {streamingMessageId && streamingContent && (
        <MessageItem
          message={{
            id: streamingMessageId,
            role: 'assistant',
            content: streamingContent,
            timestamp: Date.now()
          }}
        />
      )}
      
      {streamingMessageId && !streamingContent && (
        <div style={{
          display: 'flex',
          gap: '6px',
          alignItems: 'center',
          color: 'var(--vscode-descriptionForeground, #888888)',
          fontSize: '12px',
          padding: '8px',
          fontStyle: 'italic'
        }}>
          <span className="dot-pulse">Escribiendo...</span>
        </div>
      )}
    </div>
  );
};
