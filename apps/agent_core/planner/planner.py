"""Agent task planner - determines optimal analysis steps."""

from typing import List, Dict, Any
from ..schemas import AgentPlan

class AgentPlanner:
    """Plans analysis steps based on available inputs."""
    
    def create_plan(self, mode: str, inputs: Dict[str, Any]) -> AgentPlan:
        """Create execution plan based on mode and available inputs."""
        steps = []
        estimated_duration = 0
        required_inputs = {}
        
        if mode == "auto":
            # Auto mode: include all available analysis types
            if inputs.get("url"):
                steps.append("live_inspect")
                estimated_duration += 90000  # 90s max for live
                required_inputs["url"] = inputs["url"]
                
            if inputs.get("repo_url"):
                steps.append("repo_analyze")
                estimated_duration += 45000  # 45s max for repo
                required_inputs["repo_url"] = inputs["repo_url"]
                
            if inputs.get("notebook_url"):
                steps.append("notebook_analyze")
                estimated_duration += 20000  # 20s max for notebook
                required_inputs["notebook_url"] = inputs["notebook_url"]
                
            # Always include provenance if we have live data
            if inputs.get("url"):
                steps.append("provenance_classify")
                estimated_duration += 5000
                
            # Always end with AI summary
            steps.append("ai_summarize")
            estimated_duration += 15000
            
        elif mode == "live_only":
            if not inputs.get("url"):
                raise ValueError("live_only mode requires url")
            steps = ["live_inspect", "provenance_classify", "ai_summarize"]
            estimated_duration = 110000
            required_inputs["url"] = inputs["url"]
            
        elif mode == "repo_only":
            if not inputs.get("repo_url"):
                raise ValueError("repo_only mode requires repo_url")
            steps = ["repo_analyze", "ai_summarize"]
            estimated_duration = 60000
            required_inputs["repo_url"] = inputs["repo_url"]
            
        elif mode == "notebook_only":
            if not inputs.get("notebook_url"):
                raise ValueError("notebook_only mode requires notebook_url")
            steps = ["notebook_analyze", "ai_summarize"]
            estimated_duration = 35000
            required_inputs["notebook_url"] = inputs["notebook_url"]
            
        if not steps:
            raise ValueError(f"No valid inputs found for mode: {mode}")
            
        return AgentPlan(
            steps=steps,
            estimated_duration_ms=estimated_duration,
            required_inputs=required_inputs
        )