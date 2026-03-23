- 모든 API는 `Content-Type: application/json` 사용
- 인증 필요 API:
  - 헤더: `Authorization: Bearer <token>`
  - 회원가입(`/auth/signup`), 로그인(`/auth/login`)은 제외

# 스키마

### 1) Users

```
User
- id            (PK)
- name          (string)
- is_child      (boolean)
- password_hash (string)
- zodiac_sign   (string)
- created_at
- updated_at

```

---

### 2) Apps 

```
App
- id         (PK)
- name       (string)
- img_path   (string)   // 앱 아이콘 이미지 경로
- run_path   (string)   // 앱 실행 경로 (라우트 또는 실제 실행 파일 경로)
```



---

### **3) UserApp (사용자별 앱 순서)**

```
UserApp
- id         (PK)
- user_id    (FK → User.id)
- app_id     (FK → App.id)
- sort_order (int)
```

---

### **4) Memo** (Deprecated)

```
Memo
- id         (PK)
- user_id    (FK → User.id)
- memo_type  (int)     // 1 or 2
- title      (string)
- subtitle   (string)
- created_at
- updated_at

```