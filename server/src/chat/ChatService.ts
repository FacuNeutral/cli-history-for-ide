import { ChatMessage } from '../../../shared/types';

export class ChatService {
  private messages: ChatMessage[] = [];

  constructor() {
    // Start with a welcoming message
    this.messages = [
      {
        id: 'welcome',
        role: 'assistant',
        content: '¡Hola! Soy tu asistente de chat lateral. ¿En qué te puedo ayudar hoy?',
        timestamp: Date.now()
      }
    ];
  }

  public getMessages(): ChatMessage[] {
    return this.messages;
  }

  public addMessage(role: 'user' | 'assistant', content: string): ChatMessage {
    const newMessage: ChatMessage = {
      id: `${role}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      role,
      content,
      timestamp: Date.now()
    };
    this.messages.push(newMessage);
    return newMessage;
  }

  public reset(): ChatMessage[] {
    this.messages = [
      {
        id: 'welcome',
        role: 'assistant',
        content: '¡Conversación reiniciada! ¿Qué más te gustaría saber?',
        timestamp: Date.now()
      }
    ];
    return this.messages;
  }

  /**
   * Generates a streaming mock response to demonstrate streaming chunk by chunk.
   */
  public async generateStreamingResponse(
    userText: string,
    onStart: (id: string) => void,
    onChunk: (id: string, chunk: string) => void,
    onEnd: (id: string, fullMessage: ChatMessage) => void
  ): Promise<void> {
    const id = `assistant-${Date.now()}`;
    onStart(id);

    const responses = [
      `He recibido tu consulta: "${userText}". Esta es una respuesta simulada por streaming desde el backend en Node.js de la extensión de VS Code.`,
      `Entiendo que estás probando la arquitectura del chat lateral. Con este diseño, cada mensaje fluye a través del WebviewViewProvider.`,
      `El backend procesa la petición de manera asíncrona, enviando partes de la respuesta con eventos postMessage para lograr una experiencia fluida.`
    ];

    const chosenResponse = responses[Math.floor(Math.random() * responses.length)] + 
      '\n\nLa arquitectura está dividida en tres módulos principales:\n1. **`ui`**: React + Vite + TypeScript (con HMR).\n2. **`server`**: Lógica de VS Code / Node.js.\n3. **`shared`**: Tipos y contratos comunes.';

    // Simulate streaming word by word
    const words = chosenResponse.split(' ');
    let currentText = '';
    
    for (let i = 0; i < words.length; i++) {
      const chunk = words[i] + (i === words.length - 1 ? '' : ' ');
      currentText += chunk;
      onChunk(id, chunk);
      // Wait a short time between words to simulate network/LLM latency
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    const finalMessage: ChatMessage = {
      id,
      role: 'assistant',
      content: currentText,
      timestamp: Date.now()
    };
    
    // Save to history
    this.messages.push(finalMessage);
    onEnd(id, finalMessage);
  }
}
