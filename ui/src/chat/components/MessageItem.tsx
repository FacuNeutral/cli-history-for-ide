import React from 'react';
import { ChatMessage } from '../../../../shared/types';

interface MessageItemProps {
  message: ChatMessage;
}

export const MessageItem: React.FC<MessageItemProps> = ({ message }) => {
  const isUser = message.role === 'user';

  // Simple Markdown Parser to render basic formatting beautifully
  const renderFormattedContent = (content: string) => {
    if (!content) return null;

    // Split by triple backticks for code blocks
    const parts = content.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      // Check if it's a code block
      if (part.startsWith('```') && part.endsWith('```')) {
        const lines = part.slice(3, -3).trim().split('\n');
        // Extract language if present
        let lang = '';
        let codeLines = lines;
        if (lines[0] && !lines[0].includes(' ') && lines[0].length < 15) {
          lang = lines[0];
          codeLines = lines.slice(1);
        }
        const code = codeLines.join('\n');

        return (
          <div key={index} style={{ margin: '8px 0', borderRadius: '4px', overflow: 'hidden' }}>
            {lang && (
              <div style={{
                backgroundColor: 'var(--vscode-editor-background, #1e1e1e)',
                padding: '4px 8px',
                fontSize: '11px',
                color: 'var(--vscode-descriptionForeground, #888888)',
                borderBottom: '1px solid var(--vscode-panel-border, #333333)',
                fontFamily: 'monospace',
                textTransform: 'uppercase'
              }}>
                {lang}
              </div>
            )}
            <pre style={{
              margin: 0,
              padding: '10px',
              backgroundColor: 'var(--vscode-textCodeBlock-background, #2d2d2d)',
              overflowX: 'auto',
              fontFamily: 'var(--vscode-editor-font-family, monospace)',
              fontSize: '12px'
            }}>
              <code style={{ color: 'var(--vscode-editor-foreground, #d4d4d4)' }}>{code}</code>
            </pre>
          </div>
        );
      }

      // Handle normal text which might contain bold, inline code, or line breaks
      const textLines = part.split('\n');
      return (
        <span key={index}>
          {textLines.map((line, lIdx) => {
            // Check if it's a list item
            const isBulletList = line.trim().startsWith('* ') || line.trim().startsWith('- ');
            const isNumberedList = /^\d+\.\s/.test(line.trim());

            let lineContent = line;
            if (isBulletList) {
              lineContent = line.trim().substring(2);
            } else if (isNumberedList) {
              lineContent = line.trim().replace(/^\d+\.\s/, '');
            }

            // Inline markdown formatting for bold (**text**) and inline code (`code`)
            const inlineParts = lineContent.split(/(\*\*.*?\*\*|`.*?`)/g);
            const formattedLine = inlineParts.map((subPart, sIdx) => {
              if (subPart.startsWith('**') && subPart.endsWith('**')) {
                return <strong key={sIdx} style={{ fontWeight: '600' }}>{subPart.slice(2, -2)}</strong>;
              }
              if (subPart.startsWith('`') && subPart.endsWith('`')) {
                return (
                  <code key={sIdx} style={{
                    padding: '2px 4px',
                    borderRadius: '3px',
                    backgroundColor: 'var(--vscode-textCodeBlock-background, rgba(255,255,255,0.08))',
                    fontFamily: 'var(--vscode-editor-font-family, monospace)',
                    fontSize: '11px',
                    color: 'var(--vscode-textLink-foreground, #3794ff)'
                  }}>
                    {subPart.slice(1, -1)}
                  </code>
                );
              }
              return subPart;
            });

            if (isBulletList) {
              return (
                <ul key={lIdx} style={{ margin: '4px 0', paddingLeft: '20px', listStyleType: 'disc' }}>
                  <li>{formattedLine}</li>
                </ul>
              );
            }

            if (isNumberedList) {
              // Extract the number
              const num = line.trim().match(/^(\d+)\.\s/)?.[1] || '1';
              return (
                <ol key={lIdx} start={parseInt(num)} style={{ margin: '4px 0', paddingLeft: '20px' }}>
                  <li>{formattedLine}</li>
                </ol>
              );
            }

            return (
              <span key={lIdx} style={{ display: 'block', marginBottom: line.trim() === '' ? '12px' : '4px' }}>
                {formattedLine}
              </span>
            );
          })}
        </span>
      );
    });
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '16px',
        width: '100%'
      }}
    >
      <div
        style={{
          maxWidth: '90%',
          padding: '10px 14px',
          borderRadius: '8px',
          borderTopRightRadius: isUser ? '2px' : '8px',
          borderTopLeftRadius: isUser ? '8px' : '2px',
          backgroundColor: isUser
            ? 'var(--vscode-menu-selectionBackground, #007acc)'
            : 'var(--vscode-editorWidget-background, #252526)',
          color: isUser
            ? 'var(--vscode-menu-selectionForeground, #ffffff)'
            : 'var(--vscode-editorWidget-foreground, #cccccc)',
          border: '1px solid var(--vscode-widget-border, rgba(255,255,255,0.05))',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          fontSize: '13px',
          lineHeight: '1.5',
          wordBreak: 'break-word',
          whiteSpace: 'pre-wrap'
        }}
      >
        <div style={{
          fontSize: '10px',
          fontWeight: 'bold',
          opacity: 0.7,
          marginBottom: '6px',
          display: 'flex',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <span>{isUser ? 'Tú' : 'Asistente'}</span>
          <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div className="message-content" style={{ fontFamily: 'var(--vscode-font-family, sans-serif)' }}>
          {renderFormattedContent(message.content)}
        </div>
      </div>
    </div>
  );
};
