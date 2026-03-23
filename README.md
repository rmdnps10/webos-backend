# webOS Home Screen Project

> LG 서강대학교 캡스톤 프로젝트 - webOS의 첫 화면을 디자인하라
> <img width="1313" height="662" alt="image" src="https://github.com/user-attachments/assets/41349037-d12e-46c0-a47e-a2e4dffdd232" />

## 🖼️ 프로젝트 설명
이 프로젝트는 webOS TV에서 동작하는 새로운 홈 화면(UI/UX) 을 설계하고 구현하는 것을 목표로 한다.<br/> 앱 실행, 미디어 제어, 시계,날씨 표시 등 필수 기능을 제공하면서, 공유 메모장, 캐릭터 빈버드 인터랙션 등 개인화 기능과 상호작용 요소를 추가해 기존 TV 홈 화면보다 더 직관적이고 사용자 친화적인 경험을 제공한다. <br/>
프론트엔드는 Flutter, 백엔드는 Express와 PostgreSQL로 구성되어 있으며, webOS Luna API와 연동해 실제 기기에서 동작 가능한 스마트 홈 화면을 구현했다.

## 📚 문서

- **[프로젝트 제안서](https://github.com/LGE-Univ-Sogang/2025_sogang_6_lghandsome/blob/main/document/planning/%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8_%EC%A0%9C%EC%95%88%EC%84%9C.md)**
- **[최종 기능 명세서](https://github.com/LGE-Univ-Sogang/2025_sogang_6_lghandsome/blob/main/document/functional-specification.md)**
- **[API 명세서](https://github.com/LGE-Univ-Sogang/2025_sogang_6_lghandsome/blob/main/document/api-docs.md)**
- **[테스트 계획 및 테스트 케이스](https://github.com/LGE-Univ-Sogang/2025_sogang_6_lghandsome/blob/main/document/test-plan-case-docs.md)**
- **[프론트엔드 아키텍쳐](https://github.com/LGE-Univ-Sogang/2025_sogang_6_lghandsome/blob/main/document/frontend/architecture.md)**
- **[백엔드 아키텍쳐](https://github.com/LGE-Univ-Sogang/2025_sogang_6_lghandsome/blob/main/document/backend/architecture.md)**

## 🗃️ 프로젝트 구조
```
├── README.md                                # 프로젝트 개요, 실행 방법, 문서 링크
│
├── demo
│   └── final                                # 최종 데모 산출물
│
├── document                                 # 전체 문서 및 설계 자료 모음
│   ├── api-docs.md                          # API 스펙(OpenAPI 기반)
│   ├── backend                              # 백엔드 구조, 아키텍처 문서
│   ├── for-context-injection                # webOS Luna API 관련 문서/레퍼런스
│   ├── frontend                             # 프론트 UI 설계 문서
│   ├── functional-specification.md          # FSD(기능 명세서)
│   ├── planning                             # 프로젝트 제안서 및 일정/기획 문서
│   └── test-plan-case-docs.md               # 테스트 케이스/전략 문서
│
├── src                                      # 실제 앱 소스 코드
│   ├── backend                              # Express + TS 기반 API 서버
│   └── frontend                             # Flutter(webOS UI) 클라이언트
│  
└── test.sh                                  # 테스트 자동 실행 스크립트
```

## 👥 팀원

| 이름   | 역할                           | GitHub                                   |
| ------ | ------------------------------ | ---------------------------------------- |
| 김경우 | 풀스택 / CICD / 팀장           | [@shu07002](https://github.com/shu07002) |
| 정인영 | 풀스택 / 테스트 / 발표 | [@rmdnps10](https://github.com/rmdnps10) |
| 주현수 | 프론트 / 디자인 / 발표자료             | [@zhys12o7](https://github.com/zhys12o7) |
| 조효원 | 프론트 / 이미지 생성      | [@hyo-ovo](https://github.com/hyo-ovo)   |

### ☝️ 필수 기능
| 기능 영역      | 기능명            | 설명                                   | 담당자 |
| ---------- | -------------- | ------------------------------------ | --- |
| **시스템 연동** | webOS App 실행   | webOS의 앱 ID를 기반으로 앱 실행 (Luna API 호출) | 김경우 |
|            | App List 조회/정렬 | 설치된 앱 목록 조회 + 사용자 커스텀 순서 저장          | 김경우 |
| **미디어 제어** | 미디어 재생         | 영상/음악 재생 제어 (Luna Media API)         | 조효원 |
|            | 볼륨 조절          | 리모컨 없이 UI로 볼륨 제어                     | 조효원 |
| **사용자 계정** | 로그인            | TV에 저장된 계정 목록에서 선택하여 로그인                        | 정인영 |
| **시스템 자원 시각화** | 자원 시각화 | CPU, Memory의 사용량을 시각화 | 정인영 |
| **정보 표시**  | 시계 표시          | 홈 화면의 상단 정보 UI                       | 주현수 |
|            | 날씨 표시          | API 데이터 기반 날씨 표시          | 주현수 |

### 🚀 심화 기능
| 기능 영역          | 기능명          | 설명                               | 담당자 |
| -------------- | ------------ | -------------------------------- | --- |
| **AI 활용** | 오늘의 운세 | 사용자의 별자리에 맞는 오늘의 운세 노출 | 정인영, 주현수 |
| **가정 내 소통 기능** | 메모장          | 사용자 간 공유 가능한 플로팅 메모 UI           | 조효원 |
| **UX 인터랙션**    | 캐릭터 빈버드 인터랙션 | 홈 화면 안내, 반응형 애니메이션, 감정 표현        | 김경우 |

## 💻 시스템 아키텍쳐
<img width="1440" height="740" alt="image" src="https://github.com/user-attachments/assets/82b37142-7ef0-4f4a-b34e-27c3f5338c61" />

## 📋 협업 규칙

1. **이슈 생성**: GitHub Issue 템플릿 사용
2. **PR 작성**: PR 템플릿 사용, Lessons Learned 권장
3. **API 변경**: 프론트-백엔드 간 사전 통보 필수

## 🛠️ 기술 스택

**Frontend**: Flutter (webOS) | **Backend**: Express (TypeScript) | **DB**: PostgreSQL | **AI**: OpenAI - gpt 4o

## 📞 연락처

- **Discord**: 팀 회의 및 일상 소통
- **GitHub**: 코드 리뷰 및 이슈 관리
