# AGENTS.md — 업무 말투 변환기 (biztalk_antigravity)

이 문서는 **업무 말투 변환기(`biztalk_antigravity`)** 프로젝트에서 Antigravity 에이전트가 작업을 수행할 때 반드시 참고하고 준수해야 하는 프로젝트 개요, 아키텍처, 개발 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **프로젝트명**: 업무 말투 변환기 (`biztalk_antigravity`)
- **목적**: 사용자가 입력한 일상적인 문장을 수신 대상에 맞는 적절한 비즈니스 업무 말투로 자동 변환해주는 웹 서비스 (One Day 바이브 코딩 실습 프로젝트)
- **수신 대상 (4종)**:
  - `boss` (상사 / 임원): 격식 있고 공손한 경어체
  - `colleague` (타팀 동료): 정중하면서도 협조적인 업무 어조
  - `client` (고객 / 외부): 친절하고 신뢰감을 주는 서비스 어조
  - `team` (팀 내 동료): 간결하고 실무적인 어조
- **참고 문서**:
  - [개요서_업무말투변환기.md](./개요서_업무말투변환기.md): 서비스 목적, 사용자, 실습 흐름 요약
  - [PRD_업무말투변환기.md](./PRD_업무말투변환기.md): 완료 기준, 기술 스택, API 명세, 구현 순서

---

## 2. 기술 스택 및 아키텍처

| 영역 | 기술 | 비고 |
|---|---|---|
| **프론트엔드** | HTML5 / CSS3 / Vanilla JS (ES6+) | 프레임워크 없음 (`frontend/`) |
| **백엔드** | Python 3.11+ / FastAPI / Uvicorn / Pydantic | REST API 및 정적 페이지 서빙 (`backend/`) |
| **AI 연동** | `langchain`, `langchain-upstage` | Upstage Solar-Pro4 모델 호출 |
| **환경 변수** | `python-dotenv` | `.env` 내 `UPSTAGE_API_KEY` 관리 |
| **버전 관리 / 배포** | Git / GitHub / Vercel | 프론트엔드 및 백엔드 배포 |

### 목표 디렉토리 구조

```text
biztalk_antigravity/
├── .agents/                    # 에이전트 스킬 및 MCP 설정
│   ├── mcp_config.json
│   └── skills/
├── .venv/                      # Python 가상환경 (Git 제외)
├── backend/
│   ├── main.py                 # FastAPI 앱, CORS, 정적 파일(index.html) 라우팅
│   ├── routers/
│   │   └── convert.py          # POST /api/convert 라우터
│   ├── services/
│   │   └── tone_converter.py   # LangChain + Upstage Solar-Pro4 연동
│   ├── prompts/
│   │   └── templates.py        # 수신 대상별 프롬프트 템플릿
│   ├── models/
│   │   └── schemas.py          # Pydantic 요청/응답 스키마
│   └── requirements.txt        # 의존성 목록 (최신 버전 명시)
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── .env                        # API 키 (Git 제외, 읽기/출력 금지)
├── .gitignore
├── AGENTS.md                   # 현재 문서
├── PRD_업무말투변환기.md
└── 개요서_업무말투변환기.md
```

### API 명세 요약

- `GET /health` → `{ "status": "ok" }`
- `GET /docs` → FastAPI Swagger UI
- `POST /api/convert`
  - 요청: `{ "text": string (1자 이상), "target_audience": "boss" | "colleague" | "client" | "team" }`
  - 응답 (200): `{ "converted_text": string, "target_audience": string, "original_text": string }`
  - 오류: `422` (유효성 검증 실패), `500` (LLM API 호출 오류)

---

## 3. Antigravity 필수 준수 규칙

### 3-1. 바이브 코딩 3원칙 (PRD 기준)

1. **완료 기준 우선 & 범위 엄수**
   - [PRD_업무말투변환기.md](./PRD_업무말투변환기.md)의 완료 체크리스트와 필수 기능(`F-01` ~ `F-06`)에만 집중합니다.
   - **제외 기능 임의 구현 금지**: 로그인/회원 기능, DB 기반 변환 이력 저장, 과도한 에러 재시도 로직 등 PRD에서 제외한 기능은 사용자가 명시적으로 요청하지 않는 한 추가하지 않습니다.
2. **조사 먼저, 구현 나중**
   - `langchain-upstage`, Upstage `Solar-Pro4`, `FastAPI` 등 외부 API나 패키지를 연동하기 전에 반드시 최신 공식 문서 또는 `context7` MCP를 통해 정확한 패키지 버전, 임포트 경로, 모델명, 사용법을 먼저 확인한 뒤 코드를 작성합니다.
3. **버그는 분석 먼저, 수정 나중**
   - 에러가 발생하면 임의로 코드를 추측해 수정하지 않습니다. 먼저 원인을 분석해 사용자에게 설명하고, 해결 방향을 확인한 뒤 수정합니다.

### 3-2. 코딩 및 변경 원칙 (`karpathy-guidelines` 연계)

- **Think Before Coding**: 요구사항이 모호하거나 여러 해석이 가능하면 임의로 결정하지 말고 가정 사항을 명시하거나 사용자에게 질문합니다.
- **Simplicity First**: 요청된 문제를 해결하는 최소한의 명확한 코드를 작성합니다. 단일 사용 코드에 대한 불필요한 추상화나 과도한 설정 옵션 추가를 피합니다.
- **Surgical Changes**: 요청과 직접 관련된 파일과 코드만 수정합니다. 기존 문서나 인접 코드를 임의로 리팩토링하지 않습니다.
- **Goal-Driven Execution**: 구현 후에는 검증 가능한 기준(예: `uvicorn` 실행, `/health` 및 `/docs` 응답 확인, `/api/convert` 테스트, 프론트엔드 UI 동작 확인)을 통해 동작을 확인합니다.

### 3-3. 프론트엔드 디자인 원칙 (`frontend-design` 연계)

- 별도 프론트엔드 프레임워크 없이 HTML5 / CSS3 / Vanilla JS로 구현합니다.
- 템플릿 티가 나는 과도한 장식을 피하고, 입력 → 수신 대상 선택(4종) → 변환 → 결과 확인 및 복사라는 핵심 사용자 흐름이 직관적이고 반응형으로 동작하도록 구성합니다.

### 3-4. 보안 및 환경 관리 규칙

- **민감 정보 보호**: `.env` 파일의 내용을 읽거나, 출력하거나, 코드/문서에 하드코딩하지 않습니다.
- **`.gitignore` 유지**: `.env`, `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/` 등이 Git 추적에서 제외되도록 유지합니다.
- **가상환경 사용**: Python 패키지 설치 및 백엔드 실행은 프로젝트 루트의 `.venv` 가상환경을 기준으로 진행하며, `backend/requirements.txt`에 패키지와 버전을 명확히 기록합니다.

### 3-5. 프로젝트 내 도구 및 스킬 활용

- **스킬(`.agents/skills/`)**:
  - 코드 작성·리뷰·리팩토링 시 `karpathy-guidelines`를 따릅니다.
  - UI/UX 설계 및 CSS/HTML 구현 시 `frontend-design`을 참고합니다.
- **MCP 서버(`.agents/mcp_config.json`)**:
  - `context7`: `fastapi`, `langchain`, `langchain-upstage`, `pydantic` 등 최신 라이브러리 문서 조회 시 활용합니다.
  - `playwright`: 프론트엔드 화면 렌더링, 버튼 동작, API 연동 E2E 검증 시 활용합니다.
  - `github`: 레포지토리 작업 시 활용하되, 커밋/푸시 등 변경 사항 반영 전 사용자 확인을 거칩니다.

---

## 4. 로컬 실행 및 검증 참고

```powershell
# 백엔드 실행 (backend/ 디렉토리 기준)
uvicorn main:app --reload --port 8000

# API 문서 확인
# http://localhost:8000/docs

# 헬스 체크
# GET http://localhost:8000/health
```

---

## 5. 문서 최신화 규칙

- [PRD_업무말투변환기.md](./PRD_업무말투변환기.md)와 [AGENTS.md](./AGENTS.md) 문서는 프로젝트의 현재 상태(기술 스택, 디렉토리 구조, API 명세, 구현 진행도, 작업 규칙 등)와 항상 일치하도록 최신 상태로 유지합니다.
- 모든 변경사항(기능/요구사항 변경, 화면명세 변경, Source Code 변경, 라이브러리 버전 변경 등)이 발생하면 관련된 Markdown 문서들도 반드시 함께 업데이트합니다.
- 구현이 완료된 항목은 [PRD_업무말투변환기.md](./PRD_업무말투변환기.md)의 **2. 완료 체크리스트**에 체크표시(`[x]`)를 하여 완료되었음을 반드시 표시합니다.
- [PRD_업무말투변환기.md](./PRD_업무말투변환기.md)의 **8. 단계별 구현 순서**에서도 각 단계(`STEP 1` ~ `STEP 4`)의 구현이 완료되면 체크표시(`[x]`)를 하여 완료되었음을 반드시 표시합니다.
## 6. Plan 수립결과를 plans/ 폴더에 md 형식으로 저장하세요
* 단계별 구현을 요청하면 먼저 단계별 plan markdown문서를 @plans/ 폴더 아래에 작성하세요.
*Plan를 작성하고 확인을 받으세요.