"""Agent orchestrator runner - main execution engine."""

import asyncio
import json
import os
import uuid
from datetime import datetime
from typing import Dict, Any, List, Optional
import psycopg2
from psycopg2.extras import RealDictCursor
from .planner.planner import AgentPlanner
from .tools.live_inspect import LiveInspectTool
from .tools.repo_analyze import RepoAnalyzeTool
from .tools.notebook_analyze import NotebookAnalyzeTool
from .schemas import AgentReport, ToolTraceEntry, ToolResult
from .policy import AgentPolicy

class AgentRunner:
    """Main agent orchestrator that executes analysis plans."""
    
    def __init__(self, database_url: str, ts_api_base: str = "http://localhost:5000"):
        self.database_url = database_url
        self.ts_api_base = ts_api_base
        self.planner = AgentPlanner()
        self.live_tool = LiveInspectTool(ts_api_base)
        self.repo_tool = RepoAnalyzeTool(ts_api_base)
        self.notebook_tool = NotebookAnalyzeTool(ts_api_base)
    
    def get_db_connection(self):
        """Get database connection."""
        return psycopg2.connect(self.database_url, cursor_factory=RealDictCursor)
    
    async def execute_run(self, run_id: str) -> None:
        """Execute an agent run end-to-end."""
        start_time = datetime.now()
        
        try:
            # Get run details from database
            with self.get_db_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT * FROM agent_runs WHERE id = %s", (run_id,))
                    run_data = cur.fetchone()
                    
                    if not run_data:
                        raise ValueError(f"Agent run {run_id} not found")
            
            input_data = run_data["input"]
            
            # Update status to running
            self._update_run_status(run_id, "running")
            
            # PLAN phase
            try:
                plan = self.planner.create_plan(
                    mode=input_data.get("mode", "auto"),
                    inputs=input_data
                )
                
                # Store plan in database
                with self.get_db_connection() as conn:
                    with conn.cursor() as cur:
                        cur.execute(
                            "UPDATE agent_runs SET plan = %s WHERE id = %s",
                            (json.dumps(plan.dict()), run_id)
                        )
                        conn.commit()
                        
            except Exception as e:
                self._update_run_status(run_id, "failed", error=f"Planning failed: {str(e)}")
                return
            
            # ANALYZE phase - execute plan steps
            tool_trace = []
            results = {}
            
            for step in plan.steps:
                step_start = datetime.now()
                
                try:
                    if step == "live_inspect" and input_data.get("url"):
                        result = await self.live_tool.run(
                            artifact_id=input_data.get("artifact_id", ""),
                            url=input_data["url"]
                        )
                        results["live"] = result.data if result.ok else None
                        
                    elif step == "repo_analyze" and input_data.get("repo_url"):
                        result = await self.repo_tool.run(
                            artifact_id=input_data.get("artifact_id", ""),
                            repo_url=input_data["repo_url"]
                        )
                        results["repo"] = result.data if result.ok else None
                        
                    elif step == "notebook_analyze" and input_data.get("notebook_url"):
                        result = await self.notebook_tool.run(
                            artifact_id=input_data.get("artifact_id", ""),
                            notebook_url=input_data["notebook_url"]
                        )
                        results["notebook"] = result.data if result.ok else None
                        
                    elif step == "provenance_classify":
                        # Provenance is already included in live analysis
                        result = ToolResult(ok=True, data={"included_in_live": True})
                        
                    elif step == "ai_summarize":
                        # AI summary is already included in the analysis
                        result = ToolResult(ok=True, data={"included_in_analysis": True})
                        
                    else:
                        result = ToolResult(ok=False, error=f"Unknown step: {step}")
                    
                    # Record step in trace
                    step_duration = int((datetime.now() - step_start).total_seconds() * 1000)
                    trace_entry = ToolTraceEntry(
                        tool=step,
                        started_at=step_start,
                        duration_ms=step_duration,
                        ok=result.ok,
                        meta=AgentPolicy.sanitize_trace_data(result.data or {}),
                        error=result.error
                    )
                    tool_trace.append(trace_entry)
                    
                    # Update trace in database
                    self._update_tool_trace(run_id, tool_trace)
                    
                except Exception as e:
                    step_duration = int((datetime.now() - step_start).total_seconds() * 1000)
                    trace_entry = ToolTraceEntry(
                        tool=step,
                        started_at=step_start,
                        duration_ms=step_duration,
                        ok=False,
                        error=f"Step execution failed: {str(e)}"
                    )
                    tool_trace.append(trace_entry)
                    self._update_tool_trace(run_id, tool_trace)
            
            # SUMMARIZE phase - build final report
            total_duration = int((datetime.now() - start_time).total_seconds() * 1000)
            
            # Check if we have any successful results
            successful_results = {k: v for k, v in results.items() if v is not None}
            
            if successful_results:
                # Build agent report
                report = AgentReport(
                    subject={
                        "url": input_data.get("url"),
                        "repo_url": input_data.get("repo_url"),
                        "notebook_url": input_data.get("notebook_url")
                    },
                    live=results.get("live"),
                    repo=results.get("repo"),
                    notebook=results.get("notebook"),
                    summary=results.get("live", {}).get("summary") if results.get("live") else None,
                    privacy={"visibility": input_data.get("visibility", "PRIVATE")},
                    meta={
                        "duration_ms": total_duration,
                        "tool_calls": len(tool_trace),
                        "partial": len(successful_results) < len([s for s in plan.steps if s not in ["provenance_classify", "ai_summarize"]])
                    }
                )
                
                # Determine final status
                if len(successful_results) == len([s for s in plan.steps if s not in ["provenance_classify", "ai_summarize"]]):
                    status = "succeeded"
                else:
                    status = "partial"
                    
                self._complete_run(run_id, status, report.dict())
            else:
                self._update_run_status(run_id, "failed", error="All analysis steps failed")
                
        except Exception as e:
            self._update_run_status(run_id, "failed", error=f"Agent execution failed: {str(e)}")
    
    def _update_run_status(self, run_id: str, status: str, error: Optional[str] = None):
        """Update agent run status."""
        with self.get_db_connection() as conn:
            with conn.cursor() as cur:
                if status in ["succeeded", "partial", "failed"]:
                    cur.execute(
                        "UPDATE agent_runs SET status = %s, completed_at = now() WHERE id = %s",
                        (status, run_id)
                    )
                else:
                    cur.execute(
                        "UPDATE agent_runs SET status = %s WHERE id = %s",
                        (status, run_id)
                    )
                conn.commit()
    
    def _update_tool_trace(self, run_id: str, tool_trace: List[ToolTraceEntry]):
        """Update tool trace in database."""
        with self.get_db_connection() as conn:
            with conn.cursor() as cur:
                trace_data = [entry.dict() for entry in tool_trace]
                cur.execute(
                    "UPDATE agent_runs SET tool_trace = %s WHERE id = %s",
                    (json.dumps(trace_data, default=str), run_id)
                )
                conn.commit()
    
    def _complete_run(self, run_id: str, status: str, report: Dict[str, Any]):
        """Complete agent run with final report."""
        with self.get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """UPDATE agent_runs 
                       SET status = %s, report = %s, completed_at = now() 
                       WHERE id = %s""",
                    (status, json.dumps(report, default=str), run_id)
                )
                conn.commit()