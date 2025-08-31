from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List, Literal
from datetime import datetime

class AgentRunRequest(BaseModel):
    mode: Literal["auto", "live_only", "repo_only", "notebook_only"] = "auto"
    artifact_id: Optional[str] = None
    url: Optional[str] = None
    repo_url: Optional[str] = None
    notebook_url: Optional[str] = None
    visibility: Literal["PRIVATE", "SKILL_ONLY", "PUBLIC"] = "PRIVATE"

class AgentRunResponse(BaseModel):
    run_id: str

class ToolResult(BaseModel):
    ok: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None

class ToolTraceEntry(BaseModel):
    tool: str
    started_at: datetime
    duration_ms: int
    ok: bool
    meta: Optional[Dict[str, Any]] = None
    error: Optional[str] = None

class AgentPlan(BaseModel):
    steps: List[str]
    estimated_duration_ms: int
    required_inputs: Dict[str, Any]

class AgentReport(BaseModel):
    subject: Dict[str, Any]
    live: Optional[Dict[str, Any]] = None
    repo: Optional[Dict[str, Any]] = None
    notebook: Optional[Dict[str, Any]] = None
    summary: Optional[Dict[str, Any]] = None
    privacy: Dict[str, str]
    meta: Dict[str, Any]

class AgentRunStatus(BaseModel):
    id: str
    status: Literal["queued", "running", "succeeded", "partial", "failed"]
    plan: Optional[AgentPlan] = None
    tool_trace: List[ToolTraceEntry] = []
    report: Optional[AgentReport] = None
    created_at: datetime
    completed_at: Optional[datetime] = None
    error: Optional[str] = None