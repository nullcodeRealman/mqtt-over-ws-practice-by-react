import { useState } from 'react';
import type { FormEvent } from 'react';
import type { MqttConnectionConfig } from '../types/mqtt.types';
import './MqttConnectionForm.css';

interface MqttConnectionFormProps {
  isConnected: boolean;
  isConnecting: boolean;
  onConnect: (config: MqttConnectionConfig) => void;
  onDisconnect: () => void;
}

/**
 * MQTT 연결 설정 폼 컴포넌트
 * 브로커 URL, 인증 정보, 구독할 토픽을 입력받음
 */
export const MqttConnectionForm = ({
  isConnected,
  isConnecting,
  onConnect,
  onDisconnect,
}: MqttConnectionFormProps) => {
  const [brokerUrl, setBrokerUrl] = useState('ws://localhost:8083/mqtt');
  const [clientId, setClientId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [topicsInput, setTopicsInput] = useState('test/topic');
  const [qos, setQos] = useState<0 | 1 | 2>(0);

  /**
   * 폼 제출 핸들러
   */
  const handle_submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // 토픽 문자열을 배열로 변환 (쉼표 또는 줄바꿈으로 구분)
    const topics = topicsInput
      .split(/[,\n]/)
      .map(topic => topic.trim())
      .filter(topic => topic.length > 0);

    if (topics.length === 0) {
      alert('최소 하나의 토픽을 입력해주세요');
      return;
    }

    const config: MqttConnectionConfig = {
      brokerUrl: brokerUrl.trim(),
      topics,
      qos,
    };

    // 선택적 필드 추가
    if (clientId.trim()) {
      config.clientId = clientId.trim();
    }
    if (username.trim()) {
      config.username = username.trim();
    }
    if (password.trim()) {
      config.password = password.trim();
    }

    onConnect(config);
  };

  /**
   * 연결 해제 핸들러
   */
  const handle_disconnect = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault(); // 폼 제출 방지
    e.stopPropagation(); // 이벤트 전파 방지
    onDisconnect();
  };

  return (
    <form className="mqtt-connection-form" onSubmit={handle_submit}>
      <div className="form-group">
        <label htmlFor="broker-url">브로커 URL</label>
        <input
          id="broker-url"
          type="text"
          value={brokerUrl}
          onChange={(e) => setBrokerUrl(e.target.value)}
          placeholder="ws://localhost:9001 또는 wss://broker.example.com"
          disabled={isConnected || isConnecting}
          required
        />
        <small>WebSocket 프로토콜을 사용한 MQTT 브로커 주소</small>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="client-id">Client ID (선택)</label>
          <input
            id="client-id"
            type="text"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            placeholder="자동 생성됨"
            disabled={isConnected || isConnecting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="qos">QoS</label>
          <select
            id="qos"
            value={qos}
            onChange={(e) => setQos(Number(e.target.value) as 0 | 1 | 2)}
            disabled={isConnected || isConnecting}
          >
            <option value={0}>0 - At most once</option>
            <option value={1}>1 - At least once</option>
            <option value={2}>2 - Exactly once</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="username">사용자명 (선택)</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isConnected || isConnecting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">비밀번호 (선택)</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isConnected || isConnecting}
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="topics">구독할 토픽</label>
        <textarea
          id="topics"
          value={topicsInput}
          onChange={(e) => setTopicsInput(e.target.value)}
          placeholder="토픽을 입력하세요 (쉼표 또는 줄바꿈으로 구분)"
          rows={3}
          disabled={isConnected || isConnecting}
          required
        />
        <small>여러 토픽은 쉼표 또는 줄바꿈으로 구분</small>
      </div>

      <div className="form-actions">
        {isConnected ? (
          <button
            type="button"
            onClick={handle_disconnect}
            className="btn btn-danger"
          >
            연결 해제
          </button>
        ) : (
          <button
            type="submit"
            disabled={isConnecting}
            className="btn btn-primary"
          >
            {isConnecting ? '연결 중...' : '연결'}
          </button>
        )}
      </div>
    </form>
  );
};

