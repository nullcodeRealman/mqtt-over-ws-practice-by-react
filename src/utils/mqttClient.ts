import mqtt, { type MqttClient } from 'mqtt';
import type { MqttConnectionConfig, MqttMessage } from '../types/mqtt.types';

/**
 * MQTT 클라이언트 연결 옵션 타입
 * mqtt.js의 IClientOptions를 직접 import하지 않고 필요한 속성만 정의
 */
interface MqttClientOptions {
  clientId?: string;
  clean?: boolean;
  reconnectPeriod?: number;
  connectTimeout?: number;
  username?: string;
  password?: string;
}

/**
 * MQTT 클라이언트 인스턴스 관리 클래스
 * 싱글톤 패턴으로 클라이언트 재사용 및 리소스 관리
 */
class MqttClientManager {
  private client: MqttClient | null = null;
  private messageCallbacks: Set<(message: MqttMessage) => void> = new Set();
  private errorCallbacks: Set<(error: Error) => void> = new Set();
  private isDisconnecting: boolean = false; // 연결 해제 중 플래그
  private isConnecting: boolean = false; // 연결 중 플래그

  /**
   * MQTT 브로커에 연결
   */
  connect(config: MqttConnectionConfig): Promise<void> {
    return new Promise((resolve, reject) => {
      // 이미 연결 중이면 무시
      if (this.isConnecting) {
        console.log('이미 연결 중이므로 연결 요청을 무시합니다');
        reject(new Error('이미 연결 중입니다'));
        return;
      }

      // 이미 연결되어 있으면 먼저 정리 (콜백은 유지)
      if (this.client && this.client.connected) {
        console.log('기존 연결이 있어 먼저 해제합니다');
        this.isDisconnecting = true;
        // 모든 이벤트 리스너 제거하여 재연결 방지
        this.client.removeAllListeners();
        this.client.end(true);
        this.client = null;
        this.isDisconnecting = false;
      }

      this.isConnecting = true;

      const options: MqttClientOptions = {
        clientId: config.clientId || `mqtt_client_${Math.random().toString(16).substr(2, 8)}`,
        clean: true,
        reconnectPeriod: 5000,
        connectTimeout: 30000,
      };

      // 인증 정보가 있으면 추가
      if (config.username) {
        options.username = config.username;
      }
      if (config.password) {
        options.password = config.password;
      }

      try {
        // WebSocket 프로토콜로 연결
        const protocol = config.brokerUrl.startsWith('ws://') ? 'ws' : 'wss';
        const url = config.brokerUrl.replace(/^wss?:\/\//, '');
        const connectionUrl = `${protocol}://${url}`;

        this.client = mqtt.connect(connectionUrl, options);

        // 메시지 수신 시 (클라이언트 생성 직후 등록)
        this.client.on('message', (topic, message, packet) => {
          const mqttMessage: MqttMessage = {
            topic,
            payload: message.toString(),
            timestamp: new Date(),
            qos: packet.qos,
          };

          // 등록된 모든 콜백 호출
          this.messageCallbacks.forEach(callback => {
            try {
              callback(mqttMessage);
            } catch (error) {
              console.error('메시지 콜백 실행 중 오류:', error);
            }
          });
        });

        // 연결 성공 시
        this.client.on('connect', () => {
          console.log('MQTT 브로커에 연결되었습니다');

          // 토픽 구독 (ISubscriptionMap 형식으로 변환)
          const subscriptionMap: Record<string, { qos: 0 | 1 | 2 }> = {};
          config.topics.forEach(topic => {
            subscriptionMap[topic] = { qos: (config.qos || 0) as 0 | 1 | 2 };
          });

          console.log('토픽 구독 시도:', Object.keys(subscriptionMap));

          this.client?.subscribe(subscriptionMap, (err, granted) => {
            this.isConnecting = false; // 연결 완료

            if (err) {
              console.error('토픽 구독 실패:', err);
              reject(err);
              return;
            }

            // 구독 성공 확인 및 로깅
            if (granted && granted.length > 0) {
              console.log('토픽 구독 결과:', granted);
              let hasFailure = false;
              
              granted.forEach((grant) => {
                if (grant.qos === 128) {
                  console.warn(`토픽 구독 실패: ${grant.topic} (QoS: 128 - 서버가 거부함)`);
                  hasFailure = true;
                } else {
                  console.log(`✓ 토픽 구독 성공: ${grant.topic} (QoS: ${grant.qos})`);
                }
              });

              // 일부 토픽 구독 실패 시 경고만 출력하고 계속 진행
              if (hasFailure) {
                console.warn('일부 토픽 구독에 실패했지만 연결은 유지됩니다');
              }
            } else {
              console.log('토픽 구독 요청 완료 (granted 정보 없음)');
            }

            resolve();
          });
        });

        // 에러 발생 시
        this.client.on('error', (error) => {
          this.isConnecting = false; // 연결 실패
          console.error('MQTT 에러:', error);
          this.errorCallbacks.forEach(callback => {
            try {
              callback(error);
            } catch (err) {
              console.error('에러 콜백 실행 중 오류:', err);
            }
          });
          reject(error);
        });

        // 연결 종료 시
        this.client.on('close', () => {
          if (this.isDisconnecting) {
            console.log('MQTT 연결이 종료되었습니다');
          }
          // 클라이언트 참조 제거
          // disconnect()에서 이미 null로 설정했을 수 있으므로 확인
          if (this.client) {
            this.client = null;
          }
        });

        // 재연결 시도 시 (정상적인 재연결만 허용)
        this.client.on('reconnect', () => {
          // 연결 해제 중이면 재연결 방지
          if (this.isDisconnecting) {
            console.log('연결 해제 중이므로 재연결을 중단합니다');
            if (this.client) {
              this.client.removeAllListeners();
              this.client.end(true);
              this.client = null;
            }
            return;
          }
          console.log('MQTT 재연결 시도 중...');
        });

      } catch (error) {
        this.isConnecting = false; // 연결 실패
        reject(error instanceof Error ? error : new Error('연결 실패'));
      }
    });
  }

  /**
   * MQTT 브로커 연결 해제
   * 콜백은 유지하여 재연결 시에도 사용할 수 있도록 함
   */
  disconnect(): void {
    // 연결 중 플래그 리셋
    this.isConnecting = false;

    if (this.client) {
      // 재연결 방지 플래그 설정
      this.isDisconnecting = true;
      
      // 모든 이벤트 리스너를 제거하여 재연결 방지
      // removeAllListeners()를 호출하면 재연결 이벤트도 제거됨
      this.client.removeAllListeners();
      
      // 연결 종료 (force: true로 즉시 종료)
      // 이벤트 리스너를 제거한 후 end()를 호출하여 재연결 방지
      this.client.end(true);
      
      // 클라이언트 참조를 즉시 null로 설정
      this.client = null;
      
      // 플래그 리셋
      this.isDisconnecting = false;
    }
    // 콜백은 유지 (재연결 시 재사용 가능)
    // 필요시 명시적으로 clearCallbacks() 호출
  }

  /**
   * 등록된 모든 콜백 제거
   */
  clearCallbacks(): void {
    this.messageCallbacks.clear();
    this.errorCallbacks.clear();
  }

  /**
   * 메시지 수신 콜백 등록
   */
  onMessage(callback: (message: MqttMessage) => void): () => void {
    this.messageCallbacks.add(callback);
    // 구독 해제 함수 반환
    return () => {
      this.messageCallbacks.delete(callback);
    };
  }

  /**
   * 에러 콜백 등록
   */
  onError(callback: (error: Error) => void): () => void {
    this.errorCallbacks.add(callback);
    // 구독 해제 함수 반환
    return () => {
      this.errorCallbacks.delete(callback);
    };
  }

  /**
   * 현재 연결 상태 확인
   */
  isConnected(): boolean {
    return this.client?.connected ?? false;
  }

  /**
   * 토픽 구독 추가
   */
  subscribe(topic: string, qos: 0 | 1 | 2 = 0): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.client || !this.client.connected) {
        reject(new Error('MQTT 클라이언트가 연결되지 않았습니다'));
        return;
      }

      this.client.subscribe(topic, { qos }, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  /**
   * 토픽 구독 해제
   */
  unsubscribe(topic: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.client || !this.client.connected) {
        reject(new Error('MQTT 클라이언트가 연결되지 않았습니다'));
        return;
      }

      this.client.unsubscribe(topic, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }
}

// 싱글톤 인스턴스 export
export const mqttClientManager = new MqttClientManager();

