from pydantic import BaseModel, field_validator


class ClassificationResult(BaseModel):
    request_type: str
    priority: str

class QuestionRequest(BaseModel):
    query: str
    session_id: str

class JobSubmitRequest(BaseModel):
    task_id: int
    task_type: str
    webhook_url: str
    payload: dict

    @field_validator("task_type")
    @classmethod
    def validate_task_type(cls, v):
        allowed = ["classification", "kb_index", "faq_index"]
        if v not in allowed:
            raise ValueError(f"task_type must be one of {allowed}")
        return v