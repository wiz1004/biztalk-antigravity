# STEP 3. 프론트엔드 구현 계획 (Plan)

> **참고 문서**: [PRD_업무말투변환기.md](../PRD_업무말투변환기.md), [AGENTS.md](../AGENTS.md)  
> **스킬 연계**: `frontend-design` (HTML5 / CSS3 / Vanilla JS 기반의 간결하고 실용적인 UI 구성)  
> **목표**: 입력 → 수신 대상 선택(4종) → 변환 요청(로딩 표시) → 결과 출력 및 클립보드 복사가 가능한 반응형 웹 화면 구현

---

## 1. 구현 범위 (PRD 준수)

- **포함 기능 (`F-01` ~ `F-06`)**:
  - `F-01`: 원문 텍스트 입력창 (`textarea`)
  - `F-02`: 수신 대상 선택 버튼 4종 (`boss`, `colleague`, `client`, `team`) — 단일 선택(`active` 토글)
  - `F-03`: `[변환하기]` 버튼 클릭 시 `POST /api/convert` 호출
  - `F-04`: 변환 결과 출력 영역
  - `F-05`: API 호출 중 로딩 상태 표시 및 버튼 비활성화
  - `F-06`: `[복사하기]` 버튼 클릭 시 클립보드 복사 및 복사 완료 피드백
- **제외 기능**: 로그인/회원, 변환 이력 저장, 과도한 애니메이션/장식.

---

## 2. 디자인 및 UX 방향 (`frontend-design` 적용)

- **컬러 팔레트**:
  - 배경: `#F6F7F9` (차분한 쿨 그레이)
  - 카드/표면: `#FFFFFF` / 테두리 `#E2E8F0`
  - 주 텍스트: `#1E293B` / 보조 텍스트: `#64748B`
  - 강조(Primary): `#1D4ED8` (신뢰감 있는 비즈니스 블루), 호버 `#1E40AF`
- **타이포그래피 & 레이아웃**:
  - 시스템 산세리프 + 가독성 높은 줄간격(`1.6`), 최대 너비 `720px` 단일 컬럼 중앙 정렬, 모바일 반응형 대응.
  - 키보드 포커스(`:focus-visible`) 및 `aria-live` 상태 안내로 접근성 확보.

---

## 3. 파일별 구현 계획

1. **[frontend/index.html](../frontend/index.html)**
   - 시맨틱 HTML5 구조 (`header`, `main`, `section`)
   - 수신 대상 4종 버튼 (`data-target="boss" | "colleague" | "client" | "team"`), 기본 선택(`boss`) 또는 명시적 선택 안내
   - 원문 입력 `textarea#inputText`, 변환 버튼 `button#convertBtn`, 로딩 표시 영역, 결과 출력 `textarea#outputText` (readonly), 복사 버튼 `button#copyBtn`
2. **[frontend/css/style.css](../frontend/css/style.css)**
   - CSS 변수 기반 토큰 정의, 4종 대상 버튼 그리드(데스크톱 4열 / 모바일 2열), `.target-btn.active` 강조 스타일
   - 로딩 스피너 및 상태 메시지 스타일, 반응형 미디어 쿼리
3. **[frontend/js/app.js](../frontend/js/app.js)**
   - 수신 대상 버튼 클릭 시 단일 `active` 상태 전환
   - `convertTone()`: 입력값·대상 검증 → 로딩 상태 ON → `fetch("/api/convert")` 호출(로컬 `file://` 직접 열기 시 `http://localhost:8000` fallback) → 결과 출력 또는 오류 안내 → 로딩 상태 OFF
   - `copyResult()`: `navigator.clipboard.writeText()`로 결과 복사 및 버튼 텍스트 피드백

---

## 4. 검증 및 문서 최신화 계획

1. **E2E 동작 검증**:
   - FastAPI 서버(`http://127.0.0.1:8000/`) 기동 후 **Playwright MCP**로 페이지 접속, 렌더링/레이아웃 확인, 수신 대상 버튼 전환, 실제 문장 변환(`POST /api/convert`) 및 결과 출력, 복사 버튼 동작 확인.
2. **문서 최신화**:
   - [PRD_업무말투변환기.md](../PRD_업무말투변환기.md)의 **2. 완료 체크리스트(프론트엔드)** 6개 항목 및 **8. 단계별 구현 순서(`STEP 3. 프론트엔드 구현`)**에 `[x]` 표시.
