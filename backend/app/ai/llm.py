from typing import Any, Dict, List, Optional

import requests
import time
from langchain_core.callbacks.manager import CallbackManagerForLLMRun
from langchain_core.language_models.llms import LLM

from app.core.config import settings


class ModalInteraLLM(LLM):
    """LangChain-compatible wrapper for the deployed Modal INTERA model."""

    api_url: str
    timeout: float = 120
    retries: int = 2
    max_tokens: int = 512
    temperature: float = 0.5

    @property
    def _llm_type(self) -> str:
        return "modal_intera"

    @property
    def _identifying_params(self) -> Dict[str, Any]:
        return {
            "api_url": self.api_url,
            "retries": self.retries,
            "max_tokens": self.max_tokens,
            "temperature": self.temperature,
        }

    def _call(
        self,
        prompt: str,
        stop: Optional[List[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs: Any,
    ) -> str:
        payload = {
            "prompt": prompt,
            "max_tokens": kwargs.get("max_tokens", self.max_tokens),
            "temperature": kwargs.get("temperature", self.temperature),
        }

        last_status = None
        last_body = ""
        for attempt in range(self.retries + 1):
            try:
                response = requests.post(self.api_url, json=payload, timeout=self.timeout)
                last_status = response.status_code
                last_body = response.text[:300]
                if response.status_code == 429:
                    if attempt >= self.retries:
                        raise RuntimeError(
                            "Modal is rate-limiting requests right now (429 Too Many Requests). "
                            "Wait a moment and try again."
                        )
                    retry_after = response.headers.get("Retry-After")
                    try:
                        wait_seconds = float(retry_after) if retry_after else 8 + (attempt * 8)
                    except ValueError:
                        wait_seconds = 8 + (attempt * 8)
                    time.sleep(wait_seconds)
                    continue
                response.raise_for_status()
                try:
                    data = response.json()
                except ValueError as exc:
                    body_preview = response.text[:300]
                    raise RuntimeError(f"Modal LLM returned a non-JSON response: {body_preview}") from exc
                break
            except requests.Timeout as exc:
                if attempt >= self.retries:
                    raise RuntimeError(
                        f"Modal LLM request timed out after {self.timeout}s: {self.api_url}"
                    ) from exc
            except requests.RequestException as exc:
                if attempt >= self.retries:
                    detail = f" status={last_status} body={last_body}" if last_status else ""
                    raise RuntimeError(f"Modal LLM request failed for {self.api_url}: {exc}{detail}") from exc
            if attempt < self.retries:
                time.sleep(1 + attempt)

        text = data.get("response")
        if text is None:
            raise RuntimeError("Modal LLM response did not include a 'response' field")

        text = str(text)
        if stop:
            for token in stop:
                if token in text:
                    text = text.split(token, 1)[0]
                    break
        return text


llm = ModalInteraLLM(
    api_url=settings.MODAL_API_URL,
    timeout=settings.MODAL_API_TIMEOUT,
    retries=settings.MODAL_API_RETRIES,
    max_tokens=settings.MODAL_MAX_TOKENS,
    temperature=settings.MODAL_TEMPERATURE,
)
