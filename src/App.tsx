import { useCallback } from 'react';
import { useMqttConnection } from './hooks/useMqttConnection';
import { MqttConnectionForm } from './components/MqttConnectionForm';
import { MessageLog } from './components/MessageLog';
import { ConnectionStatusIndicator } from './components/ConnectionStatus';
import './App.css';

/**
 * MQTT over WebSocket 테스트 애플리케이션 메인 컴포넌트
 */
function App() {
  const {
    connectionState,
    messages,
    connect,
    disconnect,
    clearMessages,
  } = useMqttConnection();

  /**
   * 연결 핸들러
   */
  const handle_connect = useCallback((config: Parameters<typeof connect>[0]) => {
    connect(config);
  }, [connect]);

  /**
   * 연결 해제 핸들러
   */
  const handle_disconnect = useCallback(() => {
    disconnect();
  }, [disconnect]);

  /**
   * 메시지 로그 초기화 핸들러
   */
  const handle_clear_messages = () => {
    clearMessages();
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>MQTT over WebSocket 테스트</h1>
        <p className="app-description">
          MQTT 브로커에 WebSocket을 통해 연결하고 메시지를 구독할 수 있습니다
        </p>
      </header>

      <main className="app-main">
        <ConnectionStatusIndicator
          status={connectionState.status}
          error={connectionState.error}
          subscribedTopics={connectionState.subscribedTopics}
        />

        <MqttConnectionForm
          isConnected={connectionState.status === 'connected'}
          isConnecting={connectionState.status === 'connecting'}
          onConnect={handle_connect}
          onDisconnect={handle_disconnect}
        />

        <MessageLog
          messages={messages}
          onClear={handle_clear_messages}
          isConnected={connectionState.status === 'connected'}
        />
      </main>
    </div>
  );
}

export default App;
