from fastapi import APIRouter, HTTPException
from app.services.prompt_service import create_prompt
from app.services.agent_service import get_agent_by_id

router = APIRouter(
    prefix="/agents/{agent_id}/prompts",
    tags=["Prompts"]
)


@router.post("")
def create_prompt_endpoint(
    agent_id: str,
    prompt_name: str,
    content: str
):
    agent = get_agent_by_id(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    return create_prompt(
        agent_name=agent["name"],
        prompt_name=prompt_name,
        content=content
    )