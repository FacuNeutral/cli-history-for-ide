import React from 'react';
import { useVscodeMessage } from '../hooks/useVscodeMessage';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

export const ChatContainer: React.FC = () => {
  const {
    messages,
    streamingMessageId,
    streamingContent,
    sendMessage,
    resetChat
  } = useVscodeMessage();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        width: '100%',
        backgroundColor: 'var(--vscode-editor-background, #1e1e1e)',
        color: 'var(--vscode-editor-foreground, #cccccc)',
        fontFamily: 'var(--vscode-font-family, sans-serif)',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    >
      {/* Header Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 16px',
          borderBottom: '1px solid var(--vscode-panel-border, #333333)',
          backgroundColor: 'var(--vscode-sideBar-background, #252526)',
          zIndex: 10
        }}
      >
        <span style={{
          fontSize: '11px',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          color: 'var(--vscode-sideBarTitle-foreground, #ffffff)'
        }}>
          CLI History Chat
        </span>
        <button
          onClick={resetChat}
          title="Reiniciar chat"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--vscode-textLink-foreground, #3794ff)',
            cursor: 'pointer',
            fontSize: '11px',
            padding: '4px 8px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            outline: 'none',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--vscode-toolbar-hoverBackground, rgba(255,255,255,0.05))';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          🗑️ Reiniciar
        </button>
      </div>

      {/* Message List */}
      <MessageList
        messages={messages}
        streamingMessageId={streamingMessageId}
        streamingContent={streamingContent}
      />

      {/* Chat Input */}
      <ChatInput
        onSendMessage={sendMessage}
        disabled={streamingMessageId !== null}
      />
    </div>
  );
};
