from pydantic import BaseModel
from typing import Optional

class AgentCreate(BaseModel):
    name: str
    overview: str
    readme: str
    product_spec: Optional[str] = None
    research: Optional[str] = None

class AgentResponse(AgentCreate):
    id: str