import { useEffect, useRef } from 'react';
import type { MqttMessage } from '../types/mqtt.types';
import './MessageLog.css';

interface MessageLogProps {
  messages: MqttMessage[];
  onClear: () => void;
  isConnected: boolean;
}

/**
 * MQTT 메시지 로그를 표시하는 컴포넌트
 * 수신된 메시지를 시간순으로 표시하고 자동 스크롤 기능 제공
 */
export const MessageLog = ({ messages, onClear, isConnected }: MessageLogProps) => {
  const logContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);

  /**
   * 메시지가 추가될 때 자동 스크롤
   */
  useEffect(() => {
    if (shouldAutoScrollRef.current && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [messages]);

  /**
   * 스크롤 위치에 따라 자동 스크롤 여부 결정
   */
  const handle_scroll = () => {
    if (!logContainerRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = logContainerRef.current;
    // 사용자가 맨 아래에 있으면 자동 스크롤 유지
    shouldAutoScrollRef.current = scrollTop + clientHeight >= scrollHeight - 10;
  };

  /**
   * 로그 초기화 핸들러
   */
  const handle_clear = () => {
    if (window.confirm('모든 메시지 로그를 삭제하시겠습니까?')) {
      onClear();
    }
  };

  /**
   * 메시지 포맷팅
   */
  const format_message = (message: MqttMessage): string => {
    const timestamp = message.timestamp.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3,
    });

    return `[${timestamp}] ${message.topic} (QoS: ${message.qos ?? 0})\n${message.payload}`;
  };

  return (
    <div className="message-log-container">
      <div className="message-log-header">
        <h2>메시지 로그</h2>
        <div className="message-log-controls">
          <span className="message-count">
            총 {messages.length}개 메시지
          </span>
          <button
            onClick={handle_clear}
            className="btn btn-secondary"
            disabled={messages.length === 0}
          >
            로그 초기화
          </button>
        </div>
      </div>

      <div
        ref={logContainerRef}
        className="message-log-content"
        onScroll={handle_scroll}
      >
        {messages.length === 0 ? (
          <div className="message-log-empty">
            {isConnected
              ? '메시지를 기다리는 중...'
              : '연결 후 메시지가 여기에 표시됩니다'}
          </div>
        ) : (
          messages.map((message, index) => (
            <div key={index} className="message-item">
              <pre className="message-text">{format_message(message)}</pre>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

