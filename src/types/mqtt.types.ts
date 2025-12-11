// MQTT 연결 상태 타입
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

// MQTT 메시지 타입
export interface MqttMessage {
  topic: string;
  payload: string;
  timestamp: Date;
  qos?: 0 | 1 | 2;
}

// MQTT 연결 설정 타입
export interface MqttConnectionConfig {
  brokerUrl: string;
  clientId?: string;
  username?: string;
  password?: string;
  topics: string[];
  qos?: 0 | 1 | 2;
}

// MQTT 연결 상태 정보 타입
export interface MqttConnectionState {
  status: ConnectionStatus;
  error?: string;
  subscribedTopics: string[];
}

