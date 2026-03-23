# 프론트엔드 아키텍처

## 개요

webOS Home Screen을 위한 Flutter 기반 모바일 애플리케이션입니다. Feature-based 아키텍처와 3-Layer 구조를 채택하여 기능별로 독립적으로 개발 및 유지보수할 수 있도록 설계되었습니다.

## 기술 스택

- **프레임워크**: Flutter (Dart)
- **상태 관리**: Provider
- **HTTP 클라이언트**: http
- **폰트**: Pretendard (Custom Font)
- **비디오 플레이어**: video_player, video_player_webos
- **webOS 통합**: webos_service_bridge (LGE-Univ-Sogang/flutter-webos-sdk)
- **UI 프레임워크**: Material Design 3

## 아키텍처 패턴

### Feature-based Architecture

기능 단위로 모듈을 구성하여 각 기능을 독립적으로 개발하고 테스트할 수 있습니다.

```
┌─────────────────────────────────────┐
│         Feature Module              │
│  ┌─────────┬─────────┬──────────┐  │
│  │Presentation│ Logic │  Data   │  │
│  │  Layer     │ Layer │  Layer  │  │
│  └─────────┴─────────┴──────────┘  │
└─────────────────────────────────────┘
```

### 3-Layer Architecture

각 Feature는 다음 3가지 레이어로 구성됩니다:

1. **Presentation Layer**: UI 위젯 및 화면
2. **Logic Layer**: 비즈니스 로직 및 상태 관리 (Controller, Service)
3. **Data Layer**: 데이터 소스 접근 (Repository, Model)

## 디렉토리 구조

```
lib/
├── main.dart                    # 앱 진입점
├── app.dart                     # MaterialApp 설정, 테마 정의
├── home_screen.dart             # 메인 홈 화면
├── core/                        # 핵심 서비스
│   └── services/
│       ├── webos_luna_service.dart    # webOS Luna Service 통신
│       └── webos_database_service.dart # webOS 데이터베이스 접근
├── features/                    # 기능 모듈
│   ├── app_manager/            # 앱 실행 및 관리
│   ├── user_login/             # 사용자 인증
│   ├── weather_clock_display/  # 날씨 및 시계
│   ├── media_control/          # 미디어 재생 제어
│   ├── memo/                   # 메모 기능
│   ├── fortune/                # 운세 기능
│   ├── system/                 # 시스템 자원 모니터링
│   └── system_volume/          # 볼륨 제어
├── routes/                      # 라우팅 (향후 확장)
│   └── app_router.dart
└── webos_service_helper/        # webOS 서비스 헬퍼
    ├── webos_service_helper.dart
    ├── custom_webos_service_bridge.dart
    └── utils.dart
```

## 주요 컴포넌트

### 1. Presentation Layer

**역할**:

- UI 위젯 및 화면 구성
- 사용자 인터랙션 처리
- 상태 변화에 따른 UI 업데이트

**구성 요소**:

- `Screen`: 전체 화면 위젯 (예: `InitialScreen`, `HomeScreen`)
- `Widget`: 재사용 가능한 UI 컴포넌트

**예시**: `features/user_login/presentation/initial_screen.dart`

### 2. Logic Layer

**역할**:

- 비즈니스 로직 처리
- 상태 관리 (ChangeNotifier 기반)
- Repository 호출 및 데이터 가공

**주요 패턴**:

- **Controller Pattern**: `ChangeNotifier`를 상속하여 상태 관리

  ```dart
  class MemoController extends ChangeNotifier {
    // 상태 변수
    List<MemoModel> memos = [];
    bool isLoading = false;

    // 비즈니스 로직
    Future<void> loadMemos() async { ... }
  }
  ```

- **Service Pattern**: 외부 시스템과의 통신 (webOS, API)

**예시**: `features/memo/logic/memo_controller.dart`

### 3. Data Layer

**역할**:

- 데이터 소스 접근 (API, 로컬 스토리지, webOS DB)
- 데이터 모델 정의
- 데이터 변환 (JSON ↔ Model)

**주요 패턴**:

- **Repository Pattern**: 데이터 소스 추상화
  ```dart
  class AuthRepository {
    Future<UserModel> login({...}) async { ... }
    Future<void> saveUserToLocalStorage(UserModel user) async { ... }
  }
  ```
- **Model**: 데이터 구조 정의

**예시**: `features/weather_clock_display/data/weather_repository.dart`

## 상태 관리

### Provider 패턴

Flutter의 `provider` 패키지를 사용하여 상태 관리를 구현합니다.

**사용 방법**:

```dart
// Controller 제공
ChangeNotifierProvider(
  create: (_) => MemoController(),
  child: Consumer<MemoController>(
    builder: (context, controller, _) {
      // UI 구성
    },
  ),
)
```

**장점**:

- 간단하고 직관적인 API
- 위젯 트리와 상태 생명주기 자동 관리
- 메모리 누수 방지

## webOS 통합

### Luna Service Bridge

webOS의 네이티브 서비스와 통신하기 위해 `webos_service_bridge`를 사용합니다.

**주요 기능**:

- **Luna Service 호출**: `WebOSLunaService.callOneReply()`를 통해 webOS API 호출
- **Method Channel**: Flutter ↔ 네이티브 코드 간 통신
- **서비스 추상화**: `MediaService`, `VolumeService` 등 인터페이스 기반 구현

**사용 예시**:

```dart
final result = await WebOSLunaService.callOneReply(
  uri: 'luna://com.palm.db',
  method: 'find',
  parameters: {...},
);
```

### 플랫폼별 구현

- **webOS**: 실제 Luna Service 호출
- **Web/Desktop**: Stub 구현으로 대체 (개발 환경)

## 주요 Feature 모듈

### 1. User Login (`features/user_login/`)

- 회원가입 및 로그인
- JWT 토큰 관리
- 로컬 스토리지에 사용자 정보 저장

### 2. App Manager (`features/app_manager/`)

- webOS 앱 목록 조회
- 앱 실행
- 사용자별 앱 순서 관리

### 3. Weather & Clock Display (`features/weather_clock`)

- 현재 날씨 정보 표시
- 실시간 시계
- 위치 기반 날씨 조회

### 4. Media Control (`features/media_control/`)

- 비디오 재생 제어
- webOS 네이티브 미디어 플레이어 연동
- 미디어 세션 관리

### 5. Memo (`features/memo/`)

- 메모 생성, 수정, 삭제
- webOS 키보드 서비스 연동
- 백엔드 API 연동

### 6. Fortune (`features/fortune/`)

- 운세 조회 (OpenAI API 연동)
- 사용자별 운세 제공

### 7. System (`features/cpu_memory`)

- 시스템 자원 모니터링 (CPU, 메모리)
- 프로세스 정보 조회

### 8. System Volume (`features/system_volume/`)

- 시스템 볼륨 제어
- webOS 볼륨 서비스 연동

## 네비게이션

현재는 `MaterialApp`의 `home` 속성과 `Navigator`를 사용하여 간단한 네비게이션을 구현합니다.

**주요 화면 전환**:

- `InitialScreen` → `HomeScreen` (로그인 성공 시)
- `HomeScreen` → `SystemResourceScreen` (시스템 정보 확인)

향후 확장을 위해 `routes/app_router.dart`를 통해 라우팅 시스템을 구축할 예정입니다.


## 백엔드 통신

### HTTP 클라이언트

`http` 패키지를 사용하여 RESTful API와 통신합니다.

**인증**:

- JWT 토큰을 `Authorization: Bearer <token>` 헤더에 포함
- 토큰은 webOS 데이터베이스의 `UserModel`로서 저장

**에러 처리**:

- HTTP 상태 코드 확인
- 예외 처리 및 사용자 친화적 에러 메시지 표시


## 테스트

- **위젯 테스트**: `flutter_test` 사용
- **api 연동 테스트**: Swagger
- **단위 테스트**: 각 feature의 `logic` 레이어 테스트
- **통합 테스트**: 주요 사용자 플로우 테스트
