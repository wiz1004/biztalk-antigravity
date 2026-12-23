# API 테스트 결과 보고서 (Swagger UI & REST API)

- **테스트 일시**: 2026-12-23
- **테스트 대상 서버**: `http://localhost:8000` (`uvicorn main:app --reload --port 8000`)
- **Swagger UI 경로**: `http://localhost:8000/docs`
- **테스트 도구**: Playwright (Swagger UI E2E 실행) 및 Python HTTP 클라이언트 (전체 수신 대상·유효성 검증)

---

## 1. 테스트 요약

| 번호 | 엔드포인트 | 테스트 케이스 | 기대 상태 코드 | 실제 상태 코드 | 결과 |
|---|---|---|---|---|---|
| TC-01 | `GET /health` | 서버 헬스 체크 | `200` | `200` | PASS |
| TC-02 | `POST /api/convert` | `boss` (상사 / 임원) 말투 변환 | `200` | `200` | PASS |
| TC-03 | `POST /api/convert` | `colleague` (타팀 동료) 말투 변환 | `200` | `200` | PASS |
| TC-04 | `POST /api/convert` | `client` (고객 / 외부) 말투 변환 | `200` | `200` | PASS |
| TC-05 | `POST /api/convert` | `team` (팀 내 동료) 말투 변환 | `200` | `200` | PASS |
| TC-06 | `POST /api/convert` | 빈 문자열 및 허용되지 않은 `target_audience` 검증 | `422` | `422` | PASS |

- **총 테스트**: 6건 / **성공**: 6건 / **실패**: 0건

---

## 2. Swagger UI (`http://localhost:8000/docs`) 자동 테스트 결과

Playwright를 통해 `http://localhost:8000/docs`에 접속하여 OpenAPI 3.1 문서 렌더링 및 `Try it out` → `Execute` 흐름을 검증했습니다.

1. **`GET /health` 실행**
   - Status: `200`
   - Response Body:
     ```json
     {
       "status": "ok"
     }
     ```
2. **`POST /api/convert` 실행**
   - Request Body:
     ```json
     {
       "text": "오늘 회의 시간 좀 미뤄도 될까?",
       "target_audience": "team"
     }
     ```
   - Status: `200` (`access-control-allow-origin: *` 헤더 확인)
   - Response Body:
     ```json
     {
       "converted_text": "오늘 회의 시간 변경 가능할지 확인 부탁드립니다. 일정 조율이 필요한 상황이라 말씀 부탁드립니다.",
       "target_audience": "team",
       "original_text": "오늘 회의 시간 좀 미뤄도 될까?"
     }
     ```

---

## 3. 엔드포인트별 상세 테스트 결과

### 3-1. `GET /health` (TC-01)

- **요청**: `GET http://127.0.0.1:8000/health`
- **응답 상태**: `200 OK`
- **응답 본문**:
  ```json
  {
    "status": "ok"
  }
  ```

### 3-2. `POST /api/convert` — 정상 변환 4종 (TC-02 ~ TC-05)

| 케이스 | `target_audience` | `original_text` | `converted_text` (실제 응답) |
|---|---|---|---|
| TC-02 | `boss` | 내일까지 보고서 제출 어려울 것 같음 | 내일 보고서 제출이 어려울 것 같습니다. |
| TC-03 | `colleague` | 지난번 요청한 자료 오늘 중으로 줄 수 있어? | 지난번 요청드린 자료 오늘 중으로 전달 부탁드리겠습니다. 일정상 어려우시면 가능한 시점만 간단히 알려주시면 감사하겠습니다. |
| TC-04 | `client` | 시스템 점검 때문에 내일 새벽에 잠깐 안 됨 | 시스템 점검으로 인해 내일 새벽 시간대에 서비스 이용이 잠시 중단될 예정입니다. 이용에 불편을 드려 죄송하며, 점검이 완료되면 정상적으로 서비스를 이용하실 수 있습니다. 원활한 업무 진행을 위해 참고 부탁드리며, 너른 양해 부탁드립니다. |
| TC-05 | `team` | 오늘 회의 시간 좀 미뤄도 될까? | 오늘 회의 시간 조정 가능할까요? 일정 미뤄야 할 것 같아서요. |

### 3-3. `POST /api/convert` — 입력 유효성 검증 오류 (TC-06)

- **요청 본문**:
  ```json
  {
    "text": "",
    "target_audience": "invalid"
  }
  ```
- **응답 상태**: `422 Unprocessable Entity`
- **응답 본문**:
  ```json
  {
    "detail": [
      {
        "type": "string_too_short",
        "loc": ["body", "text"],
        "msg": "String should have at least 1 character",
        "input": "",
        "ctx": { "min_length": 1 }
      },
      {
        "type": "literal_error",
        "loc": ["body", "target_audience"],
        "msg": "Input should be 'boss', 'colleague', 'client' or 'team'",
        "input": "invalid",
        "ctx": { "expected": "'boss', 'colleague', 'client' or 'team'" }
      }
    ]
  }
  ```

---

## 4. 결론

- `GET /health` 및 `POST /api/convert` API가 Swagger UI(`/docs`)와 직접 HTTP 호출 모두에서 정상 동작함을 확인했습니다.
- 4종 수신 대상(`boss`, `colleague`, `client`, `team`)에 따라 각기 다른 프롬프트 어조로 변환되며, 잘못된 입력에 대해 `422` 유효성 검증 오류를 정상 반환합니다.
