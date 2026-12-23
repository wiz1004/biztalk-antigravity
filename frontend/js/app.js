const API_BASE = window.location.protocol === "file:" ? "http://localhost:8000" : "";

const targetButtons = document.querySelectorAll(".target-btn");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const errorMessage = document.getElementById("errorMessage");

let copyTimerId = null;

function selectTarget(selectedBtn) {
  targetButtons.forEach((btn) => {
    const isActive = btn === selectedBtn;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

function setLoading(isLoading) {
  loadingIndicator.hidden = !isLoading;
  convertBtn.disabled = isLoading;
  convertBtn.textContent = isLoading ? "변환 중..." : "변환하기";
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

async function convertTone() {
  const text = inputText.value.trim();
  const activeBtn = document.querySelector(".target-btn.active");
  const targetAudience = activeBtn?.dataset.target;

  clearError();

  if (!text) {
    showError("변환할 내용을 입력해주세요.");
    inputText.focus();
    return;
  }

  if (!targetAudience) {
    showError("받는 사람을 선택해주세요.");
    return;
  }

  setLoading(true);
  copyBtn.disabled = true;

  try {
    const response = await fetch(`${API_BASE}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        target_audience: targetAudience,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const detail = errorData?.detail || "변환 요청 처리에 실패했습니다.";
      throw new Error(detail);
    }

    const data = await response.json();
    outputText.value = data.converted_text || "";
    copyBtn.disabled = !outputText.value;
  } catch (error) {
    showError(error.message || "변환 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
  } finally {
    setLoading(false);
  }
}

async function copyResult() {
  const text = outputText.value;
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "복사됨 ✓";
    if (copyTimerId) clearTimeout(copyTimerId);
    copyTimerId = setTimeout(() => {
      copyBtn.textContent = "복사하기";
    }, 1500);
  } catch {
    showError("클립보드 복사에 실패했습니다. 직접 선택해 복사해주세요.");
  }
}

targetButtons.forEach((btn) => {
  btn.addEventListener("click", () => selectTarget(btn));
});

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
