"""Agent safety policies and guardrails."""

import os
from typing import List, Dict, Any
from urllib.parse import urlparse

class AgentPolicy:
    """Safety limits and guardrails for agent operations."""
    
    # Timeout limits (seconds)
    STEP_TIMEOUTS = {
        "live": 90,
        "repo": 45, 
        "notebook": 20,
        "summary": 15
    }
    
    TOTAL_RUN_TIMEOUT = 180  # 3 minutes max
    
    # Network policies
    MAX_CRAWL_LINKS = 20
    ALLOWED_METHODS = ["GET", "HEAD"]
    
    # Rate limiting
    MAX_RETRIES = 2
    RETRY_BACKOFF = [1, 3]  # seconds
    
    @staticmethod
    def is_allowed_domain(url: str) -> bool:
        """Check if domain is allowed for analysis."""
        parsed = urlparse(url)
        
        # Block localhost unless in development
        if parsed.hostname in ["localhost", "127.0.0.1"]:
            return os.getenv("NODE_ENV") == "development"
        
        # Allow all HTTPS domains for now
        return parsed.scheme == "https"
    
    @staticmethod
    def sanitize_trace_data(data: Dict[str, Any]) -> Dict[str, Any]:
        """Remove sensitive data from tool traces."""
        sensitive_keys = ["token", "key", "password", "secret", "auth"]
        
        if isinstance(data, dict):
            return {
                k: v for k, v in data.items() 
                if not any(sensitive in k.lower() for sensitive in sensitive_keys)
            }
        return data
    
    @staticmethod
    def validate_inputs(request: Dict[str, Any]) -> List[str]:
        """Validate agent run request inputs."""
        errors = []
        
        if request.get("mode") == "auto":
            if not any([request.get("url"), request.get("repo_url"), request.get("notebook_url")]):
                errors.append("Auto mode requires at least one input: url, repo_url, or notebook_url")
        
        if request.get("url") and not AgentPolicy.is_allowed_domain(request["url"]):
            errors.append("URL domain not allowed for analysis")
            
        return errors