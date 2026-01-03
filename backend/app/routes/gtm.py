from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pathlib import Path

from app.services.gtm_data_service import load_gtm_data
from app.services.gtm_export_service import export_gtm_agents_to_excel

router = APIRouter(
    prefix="/gtm",
    tags=["GTM"]
)

# ----------------------------------------
# GET all GTM agents
# ----------------------------------------
@router.get("/agents")
def list_gtm_agents():
    return load_gtm_data()


# ----------------------------------------
# GET single GTM agent by NAME
# ----------------------------------------
@router.get("/agents/{agent_name}")
def get_gtm_agent(agent_name: str):
    agents = load_gtm_data()

    decoded_name = agent_name.strip().lower()

    for agent in agents:
        if agent["agent_name"].strip().lower() == decoded_name:
            return agent

    raise HTTPException(status_code=404, detail="GTM agent not found")


# ----------------------------------------
# EXPORT all GTM agents to Excel
# ----------------------------------------
@router.get("/export")
def export_gtm_agents():
    output_file = Path("gtm_agents.xlsx")
    export_gtm_agents_to_excel(output_file)

    return FileResponse(
        path=output_file,
        filename="gtm_agents.xlsx",
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )