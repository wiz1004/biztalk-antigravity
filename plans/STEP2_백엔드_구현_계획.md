# STEP 2. 백엔드 구현 계획 (Plan)

> **참고 문서**: [PRD_업무말투변환기.md](../PRD_업무말투변환기.md), [AGENTS.md](../AGENTS.md)  
> **목표**: FastAPI + LangChain(`langchain-upstage`) + Upstage `solar-pro4` 기반의 백엔드 API 서버 및 정적 파일 라우팅 구현

---

## 1. 사전 조사 결과 (`context7` 확인)

- **Upstage 모델명**: Upstage 공식 문서 기준 채팅 모델 ID는 소문자 **`"solar-pro4"`** 사용 (PRD 예시의 대소문자 혼용 `solar-Pro4` 대신 공식 ID 적용).
- **LangChain 연동 (`langchain-upstage==0.7.7`)**:
  - `from langchain_upstage import ChatUpstage`
  - `from langchain_core.messages import SystemMessage, HumanMessage`
  - `ChatUpstage(model="solar-pro4")` 인스턴스 생성 시 환경 변수 `UPSTAGE_API_KEY`를 자동 참조하며, `chat.invoke([SystemMessage(...), HumanMessage(...)])`로 호출.
- **FastAPI 정적 파일 및 CORS**:
  - `CORSMiddleware`로 프론트엔드 호출 허용 (`allow_origins=["*"]`, 개발 단계 기준).
  - `/api/convert`, `/health`, `/docs` 등 API 라우트를 먼저 등록한 뒤 `StaticFiles(directory=..., html=True)`로 `frontend/` 디렉토리를 루트(`/`)에 마운트해 `index.html` 및 정적 리소스 서빙.

---

## 2. 구현 범위 (PRD 준수)

- **포함**: `GET /health`, `GET /docs`(Swagger UI), `POST /api/convert`, 4종 수신 대상별 프롬프트, CORS, 정적 페이지(`index.html`) 라우팅, `422` / `500` 에러 응답.
- **제외**: 로그인/회원 기능, DB 기반 변환 이력 저장, 과도한 재시도 로직.

---

## 3. 단계별 파일 구현 계획

1. **[backend/models/schemas.py](../backend/models/schemas.py)**
   - `TargetAudience = Literal["boss", "colleague", "client", "team"]`
   - `ConvertRequest(BaseModel)`: `text: str` (`min_length=1`, 공백만 입력 방지 검증 포함), `target_audience: TargetAudience`
   - `ConvertResponse(BaseModel)`: `converted_text: str`, `target_audience: TargetAudience`, `original_text: str`
2. **[backend/prompts/templates.py](../backend/prompts/templates.py)**
   - 4종 수신 대상(`boss`, `colleague`, `client`, `team`)별 시스템 프롬프트 딕셔너리 `PROMPTS` 정의.
   - 원문의 핵심 의도를 유지하되 불필요한 설명 없이 변환된 메시지만 출력하도록 프롬프트 구성.
3. **[backend/services/tone_converter.py](../backend/services/tone_converter.py)**
   - `python-dotenv`의 `load_dotenv()`로 프로젝트 루트 `.env`의 `UPSTAGE_API_KEY` 로드.
   - `convert_tone(text: str, target_audience: str) -> str` 함수 구현 (`ChatUpstage(model="solar-pro4")` 호출).
4. **[backend/routers/convert.py](../backend/routers/convert.py)**
   - `APIRouter()` 생성 및 `POST /convert` 엔드포인트 구현 (`main.py`에서 `prefix="/api"`로 마운트 → `POST /api/convert`).
   - 유효성 검증 실패 시 FastAPI `422` 응답, LLM API 호출 실패 시 `500 HTTPException` 반환.
5. **[backend/main.py](../backend/main.py)**
   - `FastAPI` 앱 인스턴스 생성 (`title="업무 말투 변환기 API"`).
   - `CORSMiddleware` 설정.
   - `GET /health` → `{"status": "ok"}` 엔드포인트 등록.
   - `convert.router` 등록 (`prefix="/api"`).
   - `frontend/` 디렉토리를 `StaticFiles(..., html=True)`로 `/` 경로에 마운트.

---

## 4. 검증 및 문서 최신화 계획

1. **서버 기동 및 엔드포인트 검증** (`.\.venv\Scripts\uvicorn.exe main:app --port 8000`, `backend/` 기준):
   - `GET /health` → `200 OK`, `{"status": "ok"}`
   - `GET /docs` → `200 OK` (Swagger UI 확인)
   - `POST /api/convert` → 정상 변환(`200 OK`) 및 빈 문자열/잘못된 `target_audience`(`422`) 검증
2. **문서 최신화**:
   - [PRD_업무말투변환기.md](../PRD_업무말투변환기.md)의 **2. 완료 체크리스트(백엔드)** 및 **8. 단계별 구현 순서(STEP 2)**에 `[x]` 표시.
   - 모델명(`solar-pro4`) 등 변경/확정 사항이 있으면 [AGENTS.md](../AGENTS.md) 및 [PRD_업무말투변환기.md](../PRD_업무말투변환기.md) 동기화.
