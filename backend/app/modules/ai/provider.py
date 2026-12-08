
"""AI provider interface with Gemini integration and demo fallback."""

from abc import ABC, abstractmethod
from typing import Any

from flask import current_app


class AIProvider(ABC):

    @property
    @abstractmethod
    def provider_name(self) -> str:
        pass

    @property
    @abstractmethod
    def is_mock_mode(self) -> bool:
        pass

    @abstractmethod
    def health_info(self) -> dict[str, Any]:
        pass

    @abstractmethod
    def generate_text(self, prompt: str) -> str:
        pass


class MockDemoAIProvider(AIProvider):

    @property
    def provider_name(self) -> str:
        return "mock-demo"

    @property
    def is_mock_mode(self) -> bool:
        return True

    def health_info(self) -> dict[str, Any]:
        return {
            "provider": self.provider_name,
            "is_mock_mode": True,
            "status": "demo_mode",
            "message": "Gemini API key is not configured.",
        }

    def generate_text(self, prompt: str) -> str:
        raise RuntimeError("Gemini is not configured.")


class GeminiAIProvider(AIProvider):

    def __init__(self, api_key: str, model: str):
        self._api_key = api_key
        self._model = model

    @property
    def provider_name(self) -> str:
        return f"gemini:{self._model}"

    @property
    def is_mock_mode(self) -> bool:
        return False

    def health_info(self) -> dict[str, Any]:
        return {
            "provider": self.provider_name,
            "is_mock_mode": False,
            "status": "configured",
            "message": "Gemini API is configured.",
        }

    def generate_text(self, prompt: str) -> str:
        from google import genai

        client = genai.Client(api_key=self._api_key)

        response = client.models.generate_content(
            model=self._model,
            contents=prompt,
        )

        if not response.text:
            raise RuntimeError("Gemini returned an empty response.")

        return response.text


def get_ai_provider() -> AIProvider:
    api_key = current_app.config.get("GEMINI_API_KEY", "").strip()
    model = current_app.config.get(
        "GEMINI_MODEL", "gemini-3.5-flash-lite"
    )

    if api_key:
        return GeminiAIProvider(api_key=api_key, model=model)

    return MockDemoAIProvider()
