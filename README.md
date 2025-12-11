# MQTT over WebSocket 테스트 애플리케이션

MQTT 브로커에 WebSocket 프로토콜을 통해 연결하고 메시지를 구독할 수 있는 React 기반 테스트 도구입니다.

## 주요 기능

- **WebSocket 기반 MQTT 연결**: `ws://` 또는 `wss://` 프로토콜을 통한 MQTT 브로커 연결
- **다중 토픽 구독**: 쉼표 또는 줄바꿈으로 구분하여 여러 토픽 동시 구독
- **실시간 메시지 수신**: 구독한 토픽에서 수신된 메시지를 실시간으로 표시
- **연결 상태 모니터링**: 연결 상태, 에러 메시지, 구독 중인 토픽 목록 표시
- **QoS 레벨 설정**: 0, 1, 2 레벨의 QoS 설정 지원
- **라이트/다크 모드**: 시스템 설정에 따른 자동 테마 전환

## 기술 스택

- **React 19** - UI 프레임워크
- **TypeScript** - 타입 안정성
- **Vite** - 빌드 도구 및 개발 서버
- **mqtt.js** - MQTT 클라이언트 라이브러리

## 설치 및 실행

### 사전 요구사항

- Node.js 18 이상
- npm 또는 yarn

### 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173` (또는 표시된 포트)로 접속하세요.

### 프로덕션 빌드

```bash
npm run build
```

빌드된 파일은 `dist` 폴더에 생성됩니다.

## 사용 방법

### 1. MQTT 브로커 준비

로컬 또는 원격 MQTT 브로커가 WebSocket을 지원해야 합니다. 예시:

- **EMQX**: `ws://localhost:8083/mqtt` (기본 설정, `/mqtt` 경로 필수)

### 2. 연결 설정

1. **브로커 URL 입력**
   - WebSocket 프로토콜을 포함한 브로커 주소 입력
   - **EMQX 사용 시**: `/mqtt` 경로를 포함해야 합니다
   - 예: `ws://localhost:8083/mqtt` 또는 `wss://broker.example.com/mqtt`
   - 참고: EMQX의 기본 WebSocket 경로는 `/mqtt`입니다

2. **선택 사항 설정**
   - **Client ID**: 클라이언트 식별자 (미입력 시 자동 생성)
   - **사용자명/비밀번호**: 브로커 인증이 필요한 경우 입력
   - **QoS**: 메시지 전달 품질 레벨 선택 (0, 1, 2)

3. **구독할 토픽 입력**
   - 구독할 토픽을 입력 (예: `test/topic`)
   - 여러 토픽은 쉼표 또는 줄바꿈으로 구분
   - 예: `sensor/temperature, sensor/humidity` 또는
     ```
     sensor/temperature
     sensor/humidity
     sensor/pressure
     ```

4. **연결 버튼 클릭**
   - 연결이 성공하면 상태 표시기가 "연결됨"으로 변경됩니다
   - 구독 중인 토픽 목록이 표시됩니다

### 3. 메시지 수신 확인

- 연결 후 해당 토픽으로 발행된 메시지가 자동으로 표시됩니다
- 각 메시지는 다음 정보를 포함합니다:
  - 수신 시간 (밀리초 단위)
  - 토픽 이름
  - QoS 레벨
  - 메시지 페이로드

### 4. 연결 해제

- "연결 해제" 버튼을 클릭하여 MQTT 브로커와의 연결을 종료합니다

### 5. 메시지 로그 관리

- "로그 초기화" 버튼을 클릭하여 수신된 메시지 로그를 삭제할 수 있습니다
- 로그 영역은 자동 스크롤되며, 사용자가 위로 스크롤하면 자동 스크롤이 일시 중지됩니다

## 프로젝트 구조

```
src/
├── components/          # React 컴포넌트
│   ├── MqttConnectionForm.tsx    # 연결 설정 폼
│   ├── MessageLog.tsx            # 메시지 로그 표시
│   └── ConnectionStatus.tsx      # 연결 상태 표시
├── hooks/               # 커스텀 훅
│   └── useMqttConnection.ts      # MQTT 연결 관리 훅
├── types/               # TypeScript 타입 정의
│   └── mqtt.types.ts             # MQTT 관련 타입
├── utils/               # 유틸리티 함수
│   └── mqttClient.ts             # MQTT 클라이언트 관리
├── styles/              # 스타일 파일
│   └── themes.css                # 테마 변수 정의
├── App.tsx             # 메인 애플리케이션 컴포넌트
└── main.tsx            # 애플리케이션 진입점
```

## 주요 컴포넌트 설명

### `MqttConnectionForm`
MQTT 브로커 연결을 위한 설정 폼 컴포넌트. 브로커 URL, 인증 정보, 구독할 토픽을 입력받습니다.

### `MessageLog`
수신된 MQTT 메시지를 시간순으로 표시하는 컴포넌트. 자동 스크롤 및 로그 초기화 기능을 제공합니다.

### `ConnectionStatusIndicator`
현재 연결 상태, 에러 메시지, 구독 중인 토픽 목록을 시각적으로 표시하는 컴포넌트.

### `useMqttConnection`
MQTT 연결 상태와 메시지를 관리하는 커스텀 훅. 연결, 해제, 메시지 수신 등의 로직을 캡슐화합니다.

### `mqttClientManager`
MQTT 클라이언트 인스턴스를 싱글톤 패턴으로 관리하는 유틸리티 클래스. 연결, 구독, 메시지 콜백 관리를 담당합니다.

## 테스트 예시

### 로컬 EMQX 브로커 사용

1. **EMQX 설치 및 실행**
   ```bash
   # Docker를 사용한 실행 (권장)
   docker run -d --name emqx -p 1883:1883 -p 8083:8083 -p 8084:8084 -p 8883:8883 -p 18083:18083 emqx/emqx:latest
   
   # 또는 직접 다운로드
   # https://www.emqx.io/downloads 에서 다운로드
   ```

2. **EMQX WebSocket 설정**
   - 기본적으로 WebSocket은 포트 `8083`에서 활성화되어 있습니다
   - 관리 콘솔: `http://localhost:18083` (기본 계정: admin/public)

3. **애플리케이션에서 연결**
   - 브로커 URL: `ws://localhost:8083/mqtt` (EMQX는 `/mqtt` 경로 필수)
   - 토픽: `test/topic`

4. **메시지 발행 테스트**
   - EMQX 관리 콘솔의 "WebSocket" 탭에서 테스트하거나
   - MQTT 클라이언트 도구를 사용하여 메시지 발행
   - 예: `mosquitto_pub -h localhost -p 1883 -t test/topic -m "Hello MQTT!"`

### 공개 MQTT 브로커 사용

- **EMQX Public Broker**
  - URL: `wss://broker.emqx.io:8084/mqtt` (EMQX 공개 브로커, `/mqtt` 경로 필수)
  - 인증 불필요
  - 토픽 예시: `test/your-topic-name`

- **HiveMQ Public Broker**
  - URL: `wss://broker.hivemq.com:8000`
  - 인증 불필요
  - 토픽 예시: `test/your-topic-name`

## 문제 해결

### 연결 실패

1. **브로커 URL 확인**
   - `ws://` 또는 `wss://` 프로토콜이 포함되어 있는지 확인
   - 포트 번호가 올바른지 확인
   - **EMQX 사용 시**: `/mqtt` 경로가 포함되어 있는지 확인 (예: `ws://localhost:8083/mqtt`)

2. **CORS 문제**
   - 브라우저 콘솔에서 CORS 관련 에러 확인
   - 브로커 설정에서 CORS 허용 확인

3. **네트워크 연결**
   - 브로커가 실행 중인지 확인
   - 방화벽 설정 확인

### 메시지가 수신되지 않음

1. **토픽 이름 확인**
   - 발행하는 토픽과 구독하는 토픽이 정확히 일치하는지 확인
   - 와일드카드 사용 시 브로커 설정 확인

2. **QoS 레벨 확인**
   - 발행 시 QoS와 구독 시 QoS가 호환되는지 확인

## 라이선스

이 프로젝트는 개인 사용 및 학습 목적으로 자유롭게 사용할 수 있습니다.

## 참고 자료

- [MQTT 공식 문서](https://mqtt.org/)
- [mqtt.js 문서](https://github.com/mqttjs/MQTT.js)
- [EMQX 공식 문서](https://www.emqx.io/docs)
- [EMQX 다운로드](https://www.emqx.io/downloads)
