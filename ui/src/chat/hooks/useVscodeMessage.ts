import { useEffect, useState, useRef } from 'react';
import { ChatMessage, ExtensionMessage } from '../../../../shared/types';
import { vscode } from './vscode';

export function useVscodeMessage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [streamingContent, setStreamingContent] = useState<string>('');
  
  // Keep streaming content in a ref to avoid stale closure issues in the event listener
  const streamingContentRef = useRef('');
  
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const message: ExtensionMessage = event.data;
      if (!message || !message.type) return;

      switch (message.type) {
        case 'initHistory':
          setMessages(message.payload.messages);
          setStreamingMessageId(null);
          setStreamingContent('');
          streamingContentRef.current = '';
          break;

        case 'receiveMessage':
          // If this is a message we just finished streaming, we'll replace the streaming state with this real message.
          // Otherwise, we just append it.
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === message.payload.message.id);
            if (exists) {
              return prev.map((m) =>
                m.id === message.payload.message.id ? message.payload.message : m
              );
            }
            return [...prev, message.payload.message];
          });
          break;

        case 'startStreaming':
          setStreamingMessageId(message.payload.id);
          setStreamingContent('');
          streamingContentRef.current = '';
          break;

        case 'streamChunk':
          if (streamingMessageId && message.payload.id === streamingMessageId) {
            const nextContent = streamingContentRef.current + message.payload.chunk;
            streamingContentRef.current = nextContent;
            setStreamingContent(nextContent);
          } else {
            // Backup fallback if we missed startStreaming or IDs mismatch
            setStreamingMessageId(message.payload.id);
            const nextContent = streamingContentRef.current + message.payload.chunk;
            streamingContentRef.current = nextContent;
            setStreamingContent(nextContent);
          }
          break;

        case 'endStreaming':
          if (streamingMessageId && message.payload.id === streamingMessageId) {
            const finalMessageId = streamingMessageId;
            const finalContent = streamingContentRef.current;
            
            setMessages((prev) => [
              ...prev,
              {
                id: finalMessageId,
                role: 'assistant',
                content: finalContent,
                timestamp: Date.now()
              }
            ]);
            setStreamingMessageId(null);
            setStreamingContent('');
            streamingContentRef.current = '';
          }
          break;

        case 'error':
          setMessages((prev) => [
            ...prev,
            {
              id: `error-${Date.now()}`,
              role: 'assistant',
              content: `⚠️ Error: ${message.payload.message}`,
              timestamp: Date.now()
            }
          ]);
          break;
      }
    };

    window.addEventListener('message', handleMessage);
    
    // Notify VS Code that the Webview is ready to receive initial history
    vscode.postMessage({ type: 'ready' });

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [streamingMessageId]);

  const sendMessage = (text: string) => {
    vscode.postMessage({
      type: 'sendMessage',
      payload: { text }
    });
  };

  const resetChat = () => {
    vscode.postMessage({ type: 'resetChat' });
  };

  return {
    messages,
    streamingMessageId,
    streamingContent,
    sendMessage,
    resetChat
  };
}
