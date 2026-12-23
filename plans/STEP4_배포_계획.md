# STEP 4. 배포 계획 (Plan)

> **참고 문서**: [PRD_업무말투변환기.md](../PRD_업무말투변환기.md), [AGENTS.md](../AGENTS.md)  
> **목표**: GitHub 레포지토리에 코드를 푸시하고, Vercel에 프론트엔드와 FastAPI 백엔드를 함께 배포하여 실제 URL에서 동작 확인

---

## 1. 배포 방식 및 사전 고려사항

- **Vercel 통합 배포 (프론트엔드 + 백엔드)**:
  - `frontend/js/app.js`는 동일 출처 상대 경로(`/api/convert`)를 사용하므로, Vercel에서 프론트엔드와 FastAPI 백엔드를 하나의 프로젝트로 배포하면 별도 CORS 이슈나 `API_BASE` 하드코딩 없이 동작합니다.
  - 현재 `backend/main.py`는 `backend/` 디렉토리를 기준으로 `from routers import convert` 등을 임포트하고 있습니다. Vercel 서버리스 Python 런타임은 프로젝트 루트를 기준으로 실행되므로, 루트에 Vercel 엔트리포인트(`api/index.py` 등)를 두어 `backend/` 경로를 `sys.path`에 추가한 뒤 `app`을 노출하거나 `vercel.json`으로 라우팅을 연결해야 합니다.

---

## 2. 단계별 실행 계획

1. **Vercel 배포 설정 파일 작성**
   - 루트 `requirements.txt` (또는 `backend/requirements.txt` 참조) 및 Vercel 엔트리포인트(`api/index.py`) 구성
   - `vercel.json` 작성:
     - `/api/(.*)` 및 `/health`, `/docs`, `/openapi.json` → Python FastAPI 엔트리포인트로 라우팅
     - 정적 파일(`frontend/`) 및 루트(`/`) → `frontend/index.html` 서빙
2. **GitHub 업로드 (사용자 직접 실행)**
   - 보안 및 Git 안전 규칙에 따라 `git add`, `git commit`, `git push`는 사용자가 직접 실행합니다.
   - `.env` 파일이 `.gitignore`에 의해 제외되어 있는지 `git status`로 재확인합니다.
3. **Vercel 배포 및 환경 변수 설정**
   - Vercel에서 GitHub 레포지토리(`biztalk-antigravity`) 연결
   - Vercel Project Settings → Environment Variables에 `UPSTAGE_API_KEY` 등록
   - 배포 실행 (또는 Vercel CLI 사용 시 사전 승인 후 진행)
4. **배포 검증 및 문서 최신화**
   - 배포된 URL 접속, `/health` 및 `/docs` 확인, 실제 문장 변환 및 복사 기능 동작 확인
   - [PRD_업무말투변환기.md](../PRD_업무말투변환기.md)의 **2. 완료 체크리스트(배포)** 4개 항목 및 **8. 단계별 구현 순서(`STEP 4. 배포`)**에 `[x]` 표시
