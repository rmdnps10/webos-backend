# API 명세서

## 개요

본 문서는 webOS Home Screen 백엔드 RESTful API의 상세 명세를 제공합니다.

**기본 사항:**

- 모든 API는 `Content-Type: application/json` 사용
- 인증이 필요한 API는 `Authorization: Bearer <token>` 헤더 필요
- 회원가입(`/auth/signup`), 로그인(`/auth/login`)은 인증 불필요

---

## 1. 인증 (Authentication)

### 1.1 회원가입

**엔드포인트:** `POST /auth/signup`

**설명:** 새 사용자 계정을 생성합니다.

#### Request

**요청 본문:**

```json
{
  "name": "홍길동",
  "password": "plain-password",
  "zodiacSign": "Aries",
  "isChild": false
}
```

**Request Schema:**

| 필드         | 타입    | 필수 | 설명                           |
| ------------ | ------- | ---- | ------------------------------ |
| `name`       | string  | ✅   | 사용자 이름 (최소 1자)         |
| `password`   | string  | ✅   | 비밀번호 (최소 4자)            |
| `zodiacSign` | string  | ✅   | 별자리 정보                    |
| `isChild`    | boolean | ❌   | 자녀 계정 여부 (기본값: false) |

#### Response (201 Created)

**응답 본문:**

```json
{
  "success": true,
  "message": "User created successfully",
  "responseObject": {
    "id": 1,
    "name": "홍길동",
    "zodiacSign": "Aries",
    "isChild": false,
    "createdAt": "2025-11-14T10:00:00Z"
  },
  "statusCode": 201
}
```

**Response Schema:**

| 필드                        | 타입    | 설명                 |
| --------------------------- | ------- | -------------------- |
| `success`                   | boolean | 요청 성공 여부       |
| `message`                   | string  | 응답 메시지          |
| `responseObject`            | object  | 실제 데이터          |
| `responseObject.id`         | number  | 사용자 ID            |
| `responseObject.name`       | string  | 사용자 이름          |
| `responseObject.zodiacSign` | string  | 별자리 정보          |
| `responseObject.isChild`    | boolean | 자녀 계정 여부       |
| `responseObject.createdAt`  | string  | 생성 일시 (ISO 8601) |
| `statusCode`                | number  | HTTP 상태 코드       |

#### Error Responses

**400 Bad Request**

```json
{
  "success": false,
  "message": "Password must be at least 4 characters",
  "responseObject": null,
  "statusCode": 400
}
```

**409 Conflict**

```json
{
  "success": false,
  "message": "Name already exists",
  "responseObject": null,
  "statusCode": 409
}
```

**500 Internal Server Error**

```json
{
  "success": false,
  "message": "Failed to create user",
  "responseObject": null,
  "statusCode": 500
}
```

---

### 1.2 로그인

**엔드포인트:** `POST /auth/login`

**설명:** 로그인 후 JWT 액세스 토큰을 발급받습니다.

#### Request

**요청 본문:**

```json
{
  "name": "홍길동",
  "password": "plain-password"
}
```

**Request Schema:**

| 필드       | 타입   | 필수 | 설명                   |
| ---------- | ------ | ---- | ---------------------- |
| `name`     | string | ✅   | 사용자 이름 (최소 1자) |
| `password` | string | ✅   | 비밀번호 (최소 1자)    |

#### Response (200 OK)

**응답 본문:**

```json
{
  "success": true,
  "message": "Login successful",
  "responseObject": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "홍길동",
      "zodiacSign": "Aries",
      "isChild": false
    }
  },
  "statusCode": 200
}
```

**Response Schema:**

| 필드                             | 타입    | 설명                          |
| -------------------------------- | ------- | ----------------------------- |
| `success`                        | boolean | 요청 성공 여부                |
| `message`                        | string  | 응답 메시지                   |
| `responseObject`                 | object  | 실제 데이터                   |
| `responseObject.token`           | string  | JWT 액세스 토큰 (24시간 유효) |
| `responseObject.user`            | object  | 사용자 정보                   |
| `responseObject.user.id`         | number  | 사용자 ID                     |
| `responseObject.user.name`       | string  | 사용자 이름                   |
| `responseObject.user.zodiacSign` | string  | 별자리 정보                   |
| `responseObject.user.isChild`    | boolean | 자녀 계정 여부                |
| `statusCode`                     | number  | HTTP 상태 코드                |

#### Error Responses

**401 Unauthorized**

```json
{
  "success": false,
  "message": "Invalid name or password",
  "responseObject": null,
  "statusCode": 401
}
```

**500 Internal Server Error**

```json
{
  "success": false,
  "message": "Failed to login",
  "responseObject": null,
  "statusCode": 500
}
```

---

## 2. 앱 관리 (App Management)

### 스키마 요약

```
App
- id (PK)
- name
- img_path
- run_path

UserApp
- id (PK)
- user_id (FK → User.id)
- app_id (FK → App.id)
- sort_order
```

> **참고:** 모든 앱 API는 인증이 필요합니다.  
> `Authorization: Bearer <token>` 헤더를 포함해야 합니다.

---

### 2.1 사용자별 앱 목록 조회

**엔드포인트:** `GET /apps`

**설명:** 현재 로그인한 사용자의 앱 목록과 순서를 반환합니다.

**인증:** ✅ 필요

#### Response (200 OK)

**응답 본문:**

```json
{
  "success": true,
  "message": "User apps retrieved successfully",
  "responseObject": [
    {
      "appId": 3,
      "name": "YouTube",
      "imgPath": "/images/youtube.png",
      "runPath": "app://youtube",
      "order": 1
    },
    {
      "appId": 1,
      "name": "Browser",
      "imgPath": "/images/browser.png",
      "runPath": "webos://browser/index",
      "order": 2
    }
  ],
  "statusCode": 200
}
```

**Response Schema:**

| 필드                       | 타입    | 설명                                    |
| -------------------------- | ------- | --------------------------------------- |
| `success`                  | boolean | 요청 성공 여부                          |
| `message`                  | string  | 응답 메시지                             |
| `responseObject`           | array   | 앱 배열 (sort_order 기준 오름차순 정렬) |
| `responseObject[].appId`   | number  | 앱 ID                                   |
| `responseObject[].name`    | string  | 앱 이름                                 |
| `responseObject[].imgPath` | string  | 앱 아이콘 이미지 경로                   |
| `responseObject[].runPath` | string  | 앱 실행 경로                            |
| `responseObject[].order`   | number  | 정렬 순서 (1부터 시작)                  |
| `statusCode`               | number  | HTTP 상태 코드                          |

#### Error Responses

**401 Unauthorized**

```json
{
  "success": false,
  "message": "Authorization token required",
  "responseObject": null,
  "statusCode": 401
}
```

또는

```json
{
  "success": false,
  "message": "Invalid token",
  "responseObject": null,
  "statusCode": 401
}
```

**500 Internal Server Error**

```json
{
  "success": false,
  "message": "Failed to retrieve user apps",
  "responseObject": null,
  "statusCode": 500
}
```

---

### 2.2 사용자별 앱 순서/목록 업데이트

**엔드포인트:** `PUT /apps/order`

**설명:** 사용자의 앱 목록과 순서를 한 번에 업데이트합니다.

**인증:** ✅ 필요

**동작 방식:**

- `apps` 배열의 순서대로 `sort_order`를 1, 2, 3... 으로 부여
- 배열의 첫 번째 앱이 `order: 1`, 두 번째 앱이 `order: 2`가 됩니다
- `id`가 있으면 기존 앱을 사용하고, 없으면 새 앱을 생성합니다

#### Request

**요청 본문:**

```json
{
  "apps": [
    {
      "id": 3,
      "name": "YouTube",
      "imgPath": "/images/youtube.png",
      "runPath": "app://youtube"
    },
    {
      "id": 1,
      "name": "Browser",
      "imgPath": "/images/browser.png",
      "runPath": "webos://browser/index"
    },
    {
      "name": "New App",
      "imgPath": "/images/newapp.png",
      "runPath": "app://newapp"
    }
  ]
}
```

**Request Schema:**

| 필드             | 타입   | 필수 | 설명                                                |
| ---------------- | ------ | ---- | --------------------------------------------------- |
| `apps`           | array  | ✅   | 앱 배열 (최소 1개 이상 필요)                        |
| `apps[].id`      | number | ❌   | 기존 앱 ID (있으면 기존 앱 사용, 없으면 새 앱 생성) |
| `apps[].name`    | string | ✅   | 앱 이름 (최소 1자)                                  |
| `apps[].imgPath` | string | ✅   | 앱 아이콘 이미지 경로 (최소 1자)                    |
| `apps[].runPath` | string | ✅   | 앱 실행 경로 (최소 1자)                             |

#### Response (200 OK)

**응답 본문:**

```json
{
  "success": true,
  "message": "App order updated successfully",
  "responseObject": {
    "success": true
  },
  "statusCode": 200
}
```

**Response Schema:**

| 필드                     | 타입    | 설명               |
| ------------------------ | ------- | ------------------ |
| `success`                | boolean | 요청 성공 여부     |
| `message`                | string  | 응답 메시지        |
| `responseObject`         | object  | 실제 데이터        |
| `responseObject.success` | boolean | 업데이트 성공 여부 |
| `statusCode`             | number  | HTTP 상태 코드     |

#### Error Responses

**400 Bad Request**

```json
{
  "success": false,
  "message": "apps must be a non-empty array",
  "responseObject": null,
  "statusCode": 400
}
```

또는

```json
{
  "success": false,
  "message": "Each app must have name, imgPath, and runPath",
  "responseObject": null,
  "statusCode": 400
}
```

**401 Unauthorized**

```json
{
  "success": false,
  "message": "Authorization token required",
  "responseObject": null,
  "statusCode": 401
}
```

또는

```json
{
  "success": false,
  "message": "Invalid token",
  "responseObject": null,
  "statusCode": 401
}
```

**500 Internal Server Error**

```json
{
  "success": false,
  "message": "Failed to update app order",
  "responseObject": null,
  "statusCode": 500
}
```

---

## 3. 운세 조회 (Fortune/Luck)

### 3.1 사용자별 운세 조회

**엔드포인트:** `GET /luck`

**설명:** 현재 로그인한 사용자의 별자리 기반 운세를 조회합니다.

**인증:** ✅ 필요

> **참고:** OpenAI API를 사용하여 운세를 생성합니다.

#### Response (200 OK)

**응답 본문:**

```json
{
  "success": true,
  "message": "Get Luck Success",
  "responseObject": {
    "luck": "오늘은 새로운 기회가 찾아올 것입니다. 긍정적인 마음가짐으로 하루를 시작하세요."
  },
  "statusCode": 200
}
```

**Response Schema:**

| 필드                  | 타입    | 설명           |
| --------------------- | ------- | -------------- |
| `success`             | boolean | 요청 성공 여부 |
| `message`             | string  | 응답 메시지    |
| `responseObject`      | object  | 실제 데이터    |
| `responseObject.luck` | string  | 운세 정보      |
| `statusCode`          | number  | HTTP 상태 코드 |

#### Error Responses

**401 Unauthorized**

```json
{
  "success": false,
  "message": "Authorization token required",
  "responseObject": null,
  "statusCode": 401
}
```

또는

```json
{
  "success": false,
  "message": "Invalid token",
  "responseObject": null,
  "statusCode": 401
}
```

**500 Internal Server Error**

```json
{
  "success": false,
  "message": "Failed to retrieve luck",
  "responseObject": null,
  "statusCode": 500
}
```

---

## 부록

### 공통 응답 형식

모든 API 응답은 다음 형식을 따릅니다:

```json
{
  "success": boolean,
  "message": string,
  "responseObject": object | array | null,
  "statusCode": number
}
```

### HTTP 상태 코드

| 코드 | 의미                  | 설명                        |
| ---- | --------------------- | --------------------------- |
| 200  | OK                    | 요청 성공                   |
| 201  | Created               | 리소스 생성 성공            |
| 400  | Bad Request           | 잘못된 요청                 |
| 401  | Unauthorized          | 인증 실패                   |
| 409  | Conflict              | 리소스 충돌 (예: 중복 이름) |
| 500  | Internal Server Error | 서버 내부 오류              |
