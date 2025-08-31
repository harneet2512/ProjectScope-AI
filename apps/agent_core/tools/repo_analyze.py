"""Repository analysis tool."""

import httpx
import asyncio
from typing import Optional
from tenacity import retry, stop_after_attempt, wait_exponential
from ..schemas import ToolResult

class RepoAnalyzeTool:
    """Tool for GitHub repository analysis."""
    
    def __init__(self, ts_api_base: str = "http://localhost:5000"):
        self.ts_api_base = ts_api_base
        
    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=10))
    async def run(self, artifact_id: str, repo_url: str) -> ToolResult:
        """Run repository analysis."""
        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                # Call existing TS endpoint for GitHub ingestion
                ingest_response = await client.post(
                    f"{self.ts_api_base}/api/ingest/github",
                    json={"repoUrl": repo_url}
                )
                
                if ingest_response.status_code != 200:
                    return ToolResult(
                        ok=False,
                        error=f"Failed to start repo analysis: {ingest_response.text}"
                    )
                
                result = ingest_response.json()
                new_artifact_id = result.get("artifactId")
                
                # Poll for completion - check if artifact has analysis
                for attempt in range(15):  # 15 attempts with 3s intervals = 45s max
                    await asyncio.sleep(3)
                    
                    artifact_response = await client.get(
                        f"{self.ts_api_base}/api/artifact/{new_artifact_id}"
                    )
                    
                    if artifact_response.status_code == 200:
                        artifact_data = artifact_response.json()
                        summary = artifact_data.get("summary")
                        provenance = artifact_data.get("provenance")
                        
                        if summary and provenance:
                            # Analysis complete
                            return ToolResult(
                                ok=True,
                                data={
                                    "artifact_id": new_artifact_id,
                                    "summary": summary,
                                    "provenance": provenance,
                                    "skills": summary.get("skills", []),
                                    "classification": provenance.get("classification"),
                                    "confidence": provenance.get("confidence")
                                }
                            )
                
                return ToolResult(
                    ok=False,
                    error="Repository analysis timed out after 45 seconds"
                )
                
        except Exception as e:
            return ToolResult(
                ok=False,
                error=f"Repository analysis failed: {str(e)}"
            )