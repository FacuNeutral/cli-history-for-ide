import React, { useState, KeyboardEvent, useRef, useEffect } from 'react';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, disabled }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (text.trim() && !disabled) {
      onSendMessage(text);
      setText('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea to fit content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  return (
    <div className="chat-input-container" style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      padding: '12px',
      borderTop: '1px solid var(--vscode-panel-border, #333333)',
      backgroundColor: 'var(--vscode-sideBar-background, #1e1e1e)'
    }}>
      <div style={{ display: 'flex', gap: '8px', position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe un mensaje..."
          disabled={disabled}
          rows={1}
          style={{
            flex: 1,
            resize: 'none',
            padding: '8px 12px',
            borderRadius: '4px',
            border: '1px solid var(--vscode-input-border, #3c3c3c)',
            backgroundColor: 'var(--vscode-input-background, #252526)',
            color: 'var(--vscode-input-foreground, #cccccc)',
            fontFamily: 'var(--vscode-font-family, sans-serif)',
            fontSize: '13px',
            outline: 'none',
            minHeight: '20px',
            maxHeight: '120px',
            lineHeight: '1.4'
          }}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          style={{
            padding: '0 16px',
            borderRadius: '4px',
            border: 'none',
            backgroundColor: 'var(--vscode-button-background, #0e639c)',
            color: 'var(--vscode-button-foreground, #ffffff)',
            cursor: text.trim() && !disabled ? 'pointer' : 'default',
            opacity: text.trim() && !disabled ? 1 : 0.6,
            fontWeight: 'bold',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 'auto'
          }}
        >
          Enviar
        </button>
      </div>
      <div style={{
        fontSize: '10px',
        color: 'var(--vscode-descriptionForeground, #888888)',
        textAlign: 'right',
        paddingRight: '4px'
      }}>
        Presiona Enter para enviar, Shift+Enter para nueva línea
      </div>
    </div>
  );
};
