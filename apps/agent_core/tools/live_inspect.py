"""Live application inspection tool."""

import httpx
import asyncio
from typing import Optional
from tenacity import retry, stop_after_attempt, wait_exponential
from ..schemas import ToolResult

class LiveInspectTool:
    """Tool for live application analysis."""
    
    def __init__(self, ts_api_base: str = "http://localhost:5000"):
        self.ts_api_base = ts_api_base
        
    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=10))
    async def run(self, artifact_id: str, url: str) -> ToolResult:
        """Run live inspection on a URL."""
        try:
            async with httpx.AsyncClient(timeout=90.0) as client:
                # Call existing TS endpoint for URL ingestion with service auth
                # TODO: Get service token from environment or config
                service_token = "service-token-placeholder"  # Replace with actual token generation
                ingest_response = await client.post(
                    f"{self.ts_api_base}/api/ingest/url",
                    json={"appUrl": url},
                    headers={"Authorization": f"Bearer {service_token}"}
                )
                
                if ingest_response.status_code != 200:
                    return ToolResult(
                        ok=False,
                        error=f"Failed to start URL analysis: {ingest_response.text}"
                    )
                
                result = ingest_response.json()
                new_artifact_id = result.get("artifactId")
                
                # Poll for completion - check if artifact has live data
                for attempt in range(30):  # 30 attempts with 3s intervals = 90s max
                    await asyncio.sleep(3)
                    
                    artifact_response = await client.get(
                        f"{self.ts_api_base}/api/artifact/{new_artifact_id}",
                        headers={"Authorization": f"Bearer {service_token}"}
                    )
                    
                    if artifact_response.status_code == 200:
                        artifact_data = artifact_response.json()
                        live_check = artifact_data.get("liveCheck")
                        provenance = artifact_data.get("provenance")
                        
                        if live_check and provenance:
                            # Analysis complete
                            return ToolResult(
                                ok=True,
                                data={
                                    "artifact_id": new_artifact_id,
                                    "live_check": live_check,
                                    "provenance": provenance,
                                    "routes_total": len(live_check.get("routes", [])),
                                    "routes_ok": len([r for r in live_check.get("routes", []) if r.get("status") == "OK"]),
                                    "api_endpoints": live_check.get("apiEndpoints", [])
                                }
                            )
                
                return ToolResult(
                    ok=False,
                    error="Live analysis timed out after 90 seconds"
                )
                
        except Exception as e:
            return ToolResult(
                ok=False,
                error=f"Live inspection failed: {str(e)}"
            )