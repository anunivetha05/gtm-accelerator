from fastapi import APIRouter, HTTPException
from app.models import AgentCreate, AgentResponse
from app.services.agent_service import (
    create_agent,
    get_all_agents,
    get_agent_by_id,
    delete_agent,
    update_agent,
    regenerate_agent_doc,
)
from fastapi.responses import FileResponse
from app.services.agent_service import download_agent_doc

router = APIRouter(
    prefix="/agents",
    tags=["Agents"]
)


@router.post("", response_model=AgentResponse)
def create_agent_endpoint(agent: AgentCreate):
    return create_agent(agent)


@router.get("", response_model=list[AgentResponse])
def list_agents_endpoint():
    return get_all_agents()


@router.get("/{agent_id}", response_model=AgentResponse)
def get_agent_endpoint(agent_id: str):
    agent = get_agent_by_id(agent_id)

    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    return agent


@router.delete("/{agent_id}")
def delete_agent_endpoint(agent_id: str):
    success = delete_agent(agent_id)

    if not success:
        raise HTTPException(status_code=404, detail="Agent not found")

    return {"status": "Agent deleted"}


@router.put("/{agent_id}", response_model=AgentResponse)
def update_agent_endpoint(agent_id: str, agent: AgentCreate):
    updated = update_agent(agent_id, agent)

    if not updated:
        raise HTTPException(status_code=404, detail="Agent not found")

    return updated


@router.post("/{agent_id}/regenerate/{doc_type}")
def regenerate_agent_doc_endpoint(agent_id: str, doc_type: str):
    result = regenerate_agent_doc(agent_id, doc_type)

    if not result:
        raise HTTPException(status_code=404, detail="Agent not found")

    return result

@router.get("/{agent_id}/download/{doc_type}")
def download_agent_doc_endpoint(agent_id: str, doc_type: str):
    result = download_agent_doc(agent_id, doc_type)
    if not result:
        raise HTTPException(status_code=404, detail="File not found")
    return result