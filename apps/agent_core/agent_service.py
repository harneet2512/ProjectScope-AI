#!/usr/bin/env python3
"""Simple agent service that integrates with existing TS backend."""

import asyncio
import json
import os
import uuid
import httpx
from datetime import datetime
from typing import Dict, Any, Optional

class SimpleAgentService:
    """Simplified agent service for proof portfolio analysis."""
    
    def __init__(self, ts_api_base: str = "http://localhost:5000"):
        self.ts_api_base = ts_api_base
    
    async def run_autonomous_analysis(self, request: Dict[str, Any]) -> Dict[str, Any]:
        """Run autonomous analysis using existing TS backend."""
        
        run_id = str(uuid.uuid4())
        start_time = datetime.now()
        
        # Determine what analysis to run
        plan = self._create_plan(request)
        
        results = {
            "run_id": run_id,
            "status": "running", 
            "plan": plan,
            "tool_trace": [],
            "report": None
        }
        
        try:
            # Execute the plan
            if "live_inspect" in plan["steps"] and request.get("url"):
                live_result = await self._run_live_analysis(request["url"])
                results["tool_trace"].append({
                    "tool": "live_inspect",
                    "ok": live_result.get("ok", False),
                    "data": live_result
                })
                
                if live_result.get("ok"):
                    # Build final report
                    artifact_data = live_result.get("artifact_data", {})
                    
                    report = {
                        "subject": {
                            "url": request.get("url"),
                            "repo_url": request.get("repo_url"),
                            "notebook_url": request.get("notebook_url")
                        },
                        "live": artifact_data.get("liveCheck"),
                        "repo": None,
                        "notebook": None,
                        "summary": artifact_data.get("summary"),
                        "provenance": artifact_data.get("provenance"),
                        "privacy": {"visibility": request.get("visibility", "PRIVATE")},
                        "meta": {
                            "duration_ms": int((datetime.now() - start_time).total_seconds() * 1000),
                            "tool_calls": len(results["tool_trace"]),
                            "partial": False
                        }
                    }
                    
                    results["report"] = report
                    results["status"] = "succeeded"
                else:
                    results["status"] = "failed"
            else:
                results["status"] = "failed"
                results["error"] = "No valid analysis inputs provided"
                
        except Exception as e:
            results["status"] = "failed"
            results["error"] = str(e)
            
        return results
    
    def _create_plan(self, request: Dict[str, Any]) -> Dict[str, Any]:
        """Create execution plan."""
        steps = []
        
        mode = request.get("mode", "auto")
        
        if mode == "auto":
            if request.get("url"):
                steps.append("live_inspect")
            if request.get("repo_url"):
                steps.append("repo_analyze") 
            if request.get("notebook_url"):
                steps.append("notebook_analyze")
                
        elif mode == "live_only":
            if request.get("url"):
                steps.append("live_inspect")
                
        # Always add summary if we have any steps
        if steps:
            steps.append("ai_summarize")
            
        return {
            "steps": steps,
            "estimated_duration_ms": len(steps) * 30000,
            "mode": mode
        }
    
    async def _run_live_analysis(self, url: str) -> Dict[str, Any]:
        """Run live analysis using existing TS backend."""
        try:
            async with httpx.AsyncClient(timeout=90.0) as client:
                # Call existing URL ingestion endpoint
                ingest_response = await client.post(
                    f"{self.ts_api_base}/api/ingest/url",
                    json={"appUrl": url}
                )
                
                if ingest_response.status_code != 200:
                    return {"ok": False, "error": "Failed to start analysis"}
                
                result = ingest_response.json()
                artifact_id = result.get("artifactId")
                
                # Poll for completion
                for attempt in range(30):  # 90 seconds max
                    await asyncio.sleep(3)
                    
                    artifact_response = await client.get(
                        f"{self.ts_api_base}/api/artifact/{artifact_id}"
                    )
                    
                    if artifact_response.status_code == 200:
                        artifact_data = artifact_response.json()
                        
                        # Check if analysis is complete
                        if (artifact_data.get("liveCheck") and 
                            artifact_data.get("provenance") and 
                            artifact_data.get("summary")):
                            
                            return {
                                "ok": True,
                                "artifact_id": artifact_id,
                                "artifact_data": artifact_data
                            }
                
                return {"ok": False, "error": "Analysis timed out"}
                
        except Exception as e:
            return {"ok": False, "error": str(e)}

if __name__ == "__main__":
    # Test the service
    async def test():
        service = SimpleAgentService()
        result = await service.run_autonomous_analysis({
            "mode": "auto",
            "url": "https://naynika.framer.website/",
            "visibility": "PRIVATE"
        })
        print(json.dumps(result, indent=2, default=str))
    
    asyncio.run(test())