export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export type WebviewMessage =
  | { type: 'ready' }
  | { type: 'sendMessage'; payload: { text: string } }
  | { type: 'resetChat' };

export type ExtensionMessage =
  | { type: 'initHistory'; payload: { messages: ChatMessage[] } }
  | { type: 'receiveMessage'; payload: { message: ChatMessage } }
  | { type: 'startStreaming'; payload: { id: string } }
  | { type: 'streamChunk'; payload: { id: string; chunk: string } }
  | { type: 'endStreaming'; payload: { id: string } }
  | { type: 'error'; payload: { message: string } };
