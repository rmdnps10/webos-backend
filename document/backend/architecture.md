# 백엔드 아키텍처

## 개요

webOS Home Screen을 위한 RESTful API 서버입니다. Express.js와 TypeScript 기반으로 구성되어 있으며, 계층형 아키텍처 패턴을 따릅니다.

## 기술 스택

- **런타임**: Node.js
- **프레임워크**: Express.js
- **언어**: TypeScript
- **데이터베이스**: PostgreSQL (Supabase)
- **인증**: JWT (JSON Web Token)
- **문서화**: OpenAPI/Swagger
- **로깅**: Pino
- **보안**: Helmet, CORS, Rate Limiting

## 아키텍처 패턴

### 계층 구조 (Layered Architecture)

```
┌─────────────────┐
│   Router Layer  │  - API 엔드포인트 정의, OpenAPI 스키마 등록
├─────────────────┤
│ Controller Layer│  - HTTP 요청/응답 처리, 요청 검증
├─────────────────┤
│  Service Layer  │  - 비즈니스 로직 처리
├─────────────────┤
│Repository Layer │  - 데이터베이스 접근, 쿼리 실행
└─────────────────┘
```

### 디렉토리 구조

```
src/
├── api/                    # API 모듈 (기능별)
│   ├── auth/              # 인증 (회원가입, 로그인)
│   ├── apps/              # 앱 관리
│   ├── luck/              # 운세 서비스
│   └── memo/              # 메모 관리
│       ├── *Router.ts     # 라우팅 정의
│       ├── *Controller.ts # 컨트롤러
│       ├── *Service.ts    # 서비스 로직
│       └── *Repository.ts # 데이터 접근
├── api-docs/              # OpenAPI 문서 생성 및 라우팅
├── common/                # 공통 모듈
│   ├── middleware/        # 미들웨어 (인증, 에러 핸들링 등)
│   ├── models/           # 공통 모델
│   ├── types/            # 타입 정의
│   └── utils/            # 유틸리티 함수
├── server.ts              # Express 앱 설정
└── index.ts               # 서버 진입점
```

## 주요 컴포넌트

### 1. Router Layer

- **역할**: HTTP 엔드포인트 정의 및 OpenAPI 스키마 등록
- **기술**: Express Router, Zod, OpenAPI Registry
- **예시**: `/auth/signup`, `/auth/login`, `/apps`, `/luck`, `/memos`

### 2. Controller Layer

- **역할**:
  - HTTP 요청 파라미터 파싱
  - Service 호출
  - HTTP 응답 생성
- **특징**: 비즈니스 로직은 Service에 위임

### 3. Service Layer

- **역할**:
  - 비즈니스 로직 구현
  - 데이터 검증 및 변환
  - Repository 호출
  - 에러 처리
- **특징**: `ServiceResponse` 타입으로 표준화된 응답 반환

### 4. Repository Layer

- **역할**:
  - 데이터베이스 쿼리 실행
  - 데이터 매핑
- **특징**: PostgreSQL connection pool 사용

## 미들웨어

### 보안 미들웨어

- **Helmet**: HTTP 헤더 보안 설정
- **CORS**: Cross-Origin 요청 처리
- **Rate Limiter**: 요청 속도 제한

### 기능 미들웨어

- **Request Logger**: 요청/응답 로깅 (Pino HTTP)
- **Error Handler**: 전역 에러 처리
- **Auth Middleware**: JWT 토큰 검증 (필요한 엔드포인트에 적용)

## 데이터베이스

### 연결 관리

- **Connection Pool**: pg 라이브러리 사용, 최대 20개 연결
- **초기화**: `INIT_DB=true` 환경 변수로 테이블 자동 생성

### 주요 테이블

- `users`: 사용자 정보
- `apps`: 앱 정보
- `user_apps`: 사용자별 앱 순서
- `memos`: 메모 데이터

자세한 스키마는 [schema.md](./schema.md) 참조

## 인증 및 보안

### JWT 인증

- **토큰 발급**: 로그인 성공 시 JWT 토큰 생성
- **토큰 검증**: `Authorization: Bearer <token>` 헤더로 인증
- **만료 시간**: 환경 변수로 설정 가능 (기본 24시간)

### 비밀번호 보안

- **해싱**: bcryptjs 사용 (salt rounds: 10)
- **검증**: 로그인 시 해시 비교

## API 문서화

### Swagger UI

- **경로**: `/swagger`
- **자동 생성**: OpenAPI 스키마 기반
- **스키마 정의**: Zod를 사용한 런타임 검증 및 문서화

## 환경 설정

주요 환경 변수 (`envConfig.ts`):

- `DATABASE_URL`: PostgreSQL 연결 문자열 (필수)
- `JWT_SECRET`: JWT 서명 키 (필수)
- `OPENAI_API_KEY`: OpenAI API 키 (운세 서비스용)
- `PORT`: 서버 포트 (기본: 8080)
- `NODE_ENV`: 실행 환경 (development/production/test)

## 서버 시작

### 개발 모드

```bash
pnpm start:dev
```

### 프로덕션 모드

```bash
pnpm build
pnpm start:prod
```

### Graceful Shutdown

- SIGINT/SIGTERM 신호 처리
- 데이터베이스 연결 풀 정리
- 10초 타임아웃 후 강제 종료

## 로깅

- **라이브러리**: Pino
- **포맷**: 개발 환경은 `pretty`, 프로덕션은 `json`
- **레벨**: 개발 환경은 `debug`, 프로덕션은 `info`

## 에러 처리

- **ServiceResponse**: 표준화된 응답 형식
- **Error Handler**: 전역 에러 핸들러로 처리되지 않은 에러 캐치
- **HTTP Status Codes**: 적절한 상태 코드 반환
