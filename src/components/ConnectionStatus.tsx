import type { ConnectionStatus } from '../types/mqtt.types';
import './ConnectionStatus.css';

interface ConnectionStatusProps {
  status: ConnectionStatus;
  error?: string;
  subscribedTopics: string[];
}

/**
 * 연결 상태를 표시하는 컴포넌트
 * 현재 연결 상태와 구독 중인 토픽 목록을 표시
 */
export const ConnectionStatusIndicator = ({
  status,
  error,
  subscribedTopics,
}: ConnectionStatusProps) => {
  const get_status_text = (): string => {
    switch (status) {
      case 'connected':
        return '연결됨';
      case 'connecting':
        return '연결 중...';
      case 'error':
        return '오류';
      default:
        return '연결 안 됨';
    }
  };

  const get_status_class = (): string => {
    return `status-indicator status-${status}`;
  };

  return (
    <div className="connection-status">
      <div className="status-header">
        <div className={get_status_class()}>
          <span className="status-dot"></span>
          <span className="status-text">{get_status_text()}</span>
        </div>
        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}
      </div>

      {subscribedTopics.length > 0 && (
        <div className="subscribed-topics">
          <strong>구독 중인 토픽:</strong>
          <div className="topics-list">
            {subscribedTopics.map((topic, index) => (
              <span key={index} className="topic-badge">
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

