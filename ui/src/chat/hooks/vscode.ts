import { WebviewMessage } from '../../../../shared/types';

class VSCodeWrapper {
  private vscodeApi: VsCodeApi | null = null;

  constructor() {
    if (typeof acquireVsCodeApi !== 'undefined') {
      try {
        this.vscodeApi = acquireVsCodeApi();
      } catch (err) {
        console.warn('acquireVsCodeApi failed, likely already acquired.', err);
      }
    }
  }

  public postMessage(message: WebviewMessage) {
    if (this.vscodeApi) {
      this.vscodeApi.postMessage(message);
    } else {
      console.log('[Mock VS Code Send]:', message);
      // If we are developing in a browser, we can simulate responses back
      if (message.type === 'sendMessage') {
        setTimeout(() => {
          window.postMessage(
            {
              type: 'startStreaming',
              payload: { id: 'mock-assistant' }
            },
            '*'
          );

          let count = 0;
          const interval = setInterval(() => {
            window.postMessage(
              {
                type: 'streamChunk',
                payload: { id: 'mock-assistant', chunk: ` chunk-${count}` }
              },
              '*'
            );
            count++;
            if (count > 5) {
              clearInterval(interval);
              window.postMessage(
                {
                  type: 'endStreaming',
                  payload: { id: 'mock-assistant' }
                },
                '*'
              );
              window.postMessage(
                {
                  type: 'receiveMessage',
                  payload: {
                    message: {
                      id: 'mock-assistant',
                      role: 'assistant',
                      content: `Esto es una simulación de respuesta local en navegador para: "${message.payload.text}"`,
                      timestamp: Date.now()
                    }
                  }
                },
                '*'
              );
            }
          }, 300);
        }, 500);
      } else if (message.type === 'resetChat') {
        window.postMessage(
          {
            type: 'initHistory',
            payload: {
              messages: [
                {
                  id: 'welcome',
                  role: 'assistant',
                  content: '¡Conversación reiniciada en modo simulado!',
                  timestamp: Date.now()
                }
              ]
            }
          },
          '*'
        );
      }
    }
  }

  public getState() {
    return this.vscodeApi ? this.vscodeApi.getState() : null;
  }

  public setState(state: any) {
    if (this.vscodeApi) {
      this.vscodeApi.setState(state);
    }
  }
}

export const vscode = new VSCodeWrapper();
