"""Agent orchestrator FastAPI application."""

import asyncio
import json
import os
import uuid
from datetime import datetime
from typing import Optional
import psycopg2
from psycopg2.extras import RealDictCursor
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from rq import Queue
import redis

from .schemas import AgentRunRequest, AgentRunResponse, AgentRunStatus
from .runner import AgentRunner
from .policy import AgentPolicy

app = FastAPI(title="Agent Orchestrator", version="1.0.0")

# CORS middleware for integration with TS frontend
def get_allowed_origins():
    if os.getenv("NODE_ENV") == "development":
        return ["http://localhost:5000", "http://127.0.0.1:5000"]
    else:
        # In production, only allow your actual domain
        return ["https://your-production-domain.com"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST"],  # Only allow needed methods
    allow_headers=["Content-Type", "Authorization"],  # Only allow needed headers
)

# Initialize Redis connection for RQ
redis_client = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)
agent_queue = Queue('agent', connection=redis_client)

# Database connection
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://localhost/proof_portfolio")
TS_API_BASE = os.getenv("TS_API_BASE", "http://localhost:5000")

def get_db_connection():
    """Get database connection."""
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)

@app.post("/agent/run", response_model=AgentRunResponse)
async def create_agent_run(request: AgentRunRequest, background_tasks: BackgroundTasks):
    """Create and enqueue an agent run."""
    
    # Validate inputs
    validation_errors = AgentPolicy.validate_inputs(request.dict())
    if validation_errors:
        raise HTTPException(status_code=400, detail="; ".join(validation_errors))
    
    # Generate run ID
    run_id = str(uuid.uuid4())
    
    # Store initial run record
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """INSERT INTO agent_runs (id, artifact_id, input, status) 
                       VALUES (%s, %s, %s, %s)""",
                    (run_id, request.artifact_id, json.dumps(request.dict()), "queued")
                )
                conn.commit()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create run: {str(e)}")
    
    # Enqueue for background processing
    runner = AgentRunner(DATABASE_URL, TS_API_BASE)
    background_tasks.add_task(runner.execute_run, run_id)
    
    return AgentRunResponse(run_id=run_id)

@app.get("/agent/run/{run_id}", response_model=AgentRunStatus)
async def get_agent_run(run_id: str):
    """Get agent run status and results."""
    
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT * FROM agent_runs WHERE id = %s", (run_id,))
                run_data = cur.fetchone()
                
                if not run_data:
                    raise HTTPException(status_code=404, detail="Agent run not found")
                
                return AgentRunStatus(
                    id=str(run_data["id"]),
                    status=str(run_data["status"]),
                    plan=run_data["plan"],
                    tool_trace=run_data["tool_trace"] or [],
                    report=run_data["report"],
                    created_at=run_data["created_at"],
                    completed_at=run_data["completed_at"]
                )
                
    except psycopg2.Error as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "agent-orchestrator"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)