from pathlib import Path

from dotenv import load_dotenv
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_upstage import ChatUpstage

from prompts.templates import PROMPTS

# 프로젝트 루트의 .env에서 UPSTAGE_API_KEY 로드
_ENV_PATH = Path(__file__).resolve().parent.parent.parent / ".env"
load_dotenv(dotenv_path=_ENV_PATH)

MODEL_NAME = "solar-pro4"


def convert_tone(text: str, target_audience: str) -> str:
    """Upstage Solar-Pro4 모델을 호출해 입력 문장을 대상에 맞는 업무 말투로 변환한다."""
    system_prompt = PROMPTS.get(target_audience)
    if system_prompt is None:
        raise ValueError(f"지원하지 않는 수신 대상입니다: {target_audience}")

    chat = ChatUpstage(model=MODEL_NAME)
    response = chat.invoke(
        [
            SystemMessage(content=system_prompt),
            HumanMessage(content=text),
        ]
    )
    content = response.content if isinstance(response.content, str) else str(response.content)
    return content.strip()
