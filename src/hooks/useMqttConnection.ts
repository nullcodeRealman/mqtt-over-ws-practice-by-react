import { useState, useEffect, useCallback, useRef } from 'react';
import { mqttClientManager } from '../utils/mqttClient';
import type {
  MqttMessage,
  MqttConnectionConfig,
  MqttConnectionState,
} from '../types/mqtt.types';

/**
 * MQTT 연결을 관리하는 커스텀 훅
 * 연결 상태, 메시지 수신, 에러 처리 등을 담당
 */
export const useMqttConnection = () => {
  const [connectionState, setConnectionState] = useState<MqttConnectionState>({
    status: 'disconnected',
    subscribedTopics: [],
  });
  const [messages, setMessages] = useState<MqttMessage[]>([]);
  const messageUnsubscribeRef = useRef<(() => void) | null>(null);
  const errorUnsubscribeRef = useRef<(() => void) | null>(null);

  // 연결 중인지 추적하는 ref
  const isConnectingRef = useRef(false);

  /**
   * MQTT 브로커에 연결
   */
  const connect = useCallback(async (config: MqttConnectionConfig) => {
    // 이미 연결 중이면 무시
    if (isConnectingRef.current) {
      console.log('이미 연결 중이므로 연결 요청을 무시합니다');
      return;
    }

    try {
      isConnectingRef.current = true;
      setConnectionState(prev => ({ ...prev, status: 'connecting', error: undefined }));

      // 메시지 수신 콜백 등록
      messageUnsubscribeRef.current = mqttClientManager.onMessage((message) => {
        setMessages(prev => [...prev, message]);
      });

      // 에러 콜백 등록
      errorUnsubscribeRef.current = mqttClientManager.onError((error) => {
        setConnectionState(prev => ({
          ...prev,
          status: 'error',
          error: error.message,
        }));
      });

      // 연결 시도
      await mqttClientManager.connect(config);

      setConnectionState({
        status: 'connected',
        subscribedTopics: config.topics,
        error: undefined,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다';
      setConnectionState({
        status: 'error',
        error: errorMessage,
        subscribedTopics: [],
      });

      // 콜백 정리
      if (messageUnsubscribeRef.current) {
        messageUnsubscribeRef.current();
        messageUnsubscribeRef.current = null;
      }
      if (errorUnsubscribeRef.current) {
        errorUnsubscribeRef.current();
        errorUnsubscribeRef.current = null;
      }
    } finally {
      isConnectingRef.current = false;
    }
  }, []);

  /**
   * MQTT 브로커 연결 해제
   */
  const disconnect = useCallback(() => {
    // 연결 중 플래그 리셋
    isConnectingRef.current = false;

    // 먼저 상태를 업데이트하여 UI가 즉시 반응하도록 함
    setConnectionState({
      status: 'disconnected',
      subscribedTopics: [],
      error: undefined,
    });

    // 메시지 로그도 함께 초기화
    setMessages([]);

    // MQTT 클라이언트 연결 해제
    mqttClientManager.disconnect();

    // 콜백 정리
    if (messageUnsubscribeRef.current) {
      messageUnsubscribeRef.current();
      messageUnsubscribeRef.current = null;
    }
    if (errorUnsubscribeRef.current) {
      errorUnsubscribeRef.current();
      errorUnsubscribeRef.current = null;
    }
  }, []);

  /**
   * 메시지 로그 초기화
   */
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  /**
   * 토픽 추가 구독
   */
  const subscribeToTopic = useCallback(async (topic: string, qos: 0 | 1 | 2 = 0) => {
    try {
      await mqttClientManager.subscribe(topic, qos);
      setConnectionState(prev => ({
        ...prev,
        subscribedTopics: [...prev.subscribedTopics, topic],
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '토픽 구독 실패';
      setConnectionState(prev => ({
        ...prev,
        error: errorMessage,
      }));
    }
  }, []);

  // 컴포넌트 언마운트 시에만 정리
  useEffect(() => {
    return () => {
      // 언마운트 시에만 연결 해제
      isConnectingRef.current = false;
      mqttClientManager.disconnect();
      
      // 콜백 정리
      if (messageUnsubscribeRef.current) {
        messageUnsubscribeRef.current();
        messageUnsubscribeRef.current = null;
      }
      if (errorUnsubscribeRef.current) {
        errorUnsubscribeRef.current();
        errorUnsubscribeRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 빈 배열로 언마운트 시에만 실행

  return {
    connectionState,
    messages,
    connect,
    disconnect,
    clearMessages,
    subscribeToTopic,
  };
};

