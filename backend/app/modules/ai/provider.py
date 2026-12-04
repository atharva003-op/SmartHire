"""Pluggable AI provider interface with Gemini integration and clearly labeled Mock/Demo fallback."""

from abc import ABC, abstractmethod
from typing import Any
from flask import current_app


class AIProvider(ABC):
    """Contract for LLM-powered resume analysis and career assistant modules."""

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Identifier of the active AI provider."""

    @property
    @abstractmethod
    def is_mock_mode(self) -> bool:
        """Whether responses come from the deterministic demo fallback."""

    @abstractmethod
    def health_info(self) -> dict[str, Any]:
        """Report provider status without exposing secrets."""


class MockDemoAIProvider(AIProvider):
    """Safe fallback provider used when GEMINI_API_KEY is not configured."""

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
            "message": "GEMINI_API_KEY is not set; Phase 3/4 AI endpoints run in clearly labeled Demo/Mock mode.",
        }


class GeminiAIProvider(AIProvider):
    """Google Gemini API provider configured via environment variables."""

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
            "message": "Gemini API key detected via environment variables. Ready for Phase 3/4.",
        }


def get_ai_provider() -> AIProvider:
    """Factory returning GeminiAIProvider when configured, else MockDemoAIProvider."""
    api_key = current_app.config.get("GEMINI_API_KEY", "").strip()
    model = current_app.config.get("GEMINI_MODEL", "gemini-2.5-flash")
    if api_key:
        return GeminiAIProvider(api_key=api_key, model=model)
    return MockDemoAIProvider()
