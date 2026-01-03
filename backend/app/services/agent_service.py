import uuid
import json
import shutil
from pathlib import Path
from app.db import get_connection
from fastapi.responses import FileResponse


# Base folder where all agent "repos" live
DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)


def _slugify(name: str) -> str:
    """
    Convert agent name to folder-safe format
    Example: 'Earnings Analyst' -> 'earnings_analyst'
    """
    return name.strip().lower().replace(" ", "_")


def _create_agent_files(agent_id: str, agent_data):
    """
    Create filesystem-backed repo for an agent
    """
    agent_folder = DATA_DIR / _slugify(agent_data.name)
    agent_folder.mkdir(parents=True, exist_ok=True)

    (agent_folder / "readme.md").write_text(
        agent_data.readme or "",
        encoding="utf-8"
    )

    (agent_folder / "research.md").write_text(
        agent_data.research or "",
        encoding="utf-8"
    )

    (agent_folder / "product_spec.md").write_text(
        agent_data.product_spec or "",
        encoding="utf-8"
    )

    agent_metadata = {
        "id": agent_id,
        "name": agent_data.name,
        "overview": agent_data.overview,
    }

    (agent_folder / "agent.json").write_text(
        json.dumps(agent_metadata, indent=2),
        encoding="utf-8"
    )


# --------------------
# CREATE
# --------------------
def create_agent(agent_data):
    agent_id = str(uuid.uuid4())

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO agents (id, name, overview, readme, product_spec, research)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            agent_id,
            agent_data.name,
            agent_data.overview,
            agent_data.readme,
            agent_data.product_spec,
            agent_data.research,
        )
    )

    conn.commit()
    conn.close()

    _create_agent_files(agent_id, agent_data)

    return {
        "id": agent_id,
        "name": agent_data.name,
        "overview": agent_data.overview,
        "readme": agent_data.readme,
        "product_spec": agent_data.product_spec,
        "research": agent_data.research,
    }


# --------------------
# LIST
# --------------------
def get_all_agents():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT id, name, overview, readme, product_spec, research
        FROM agents
        """
    )

    rows = cursor.fetchall()
    conn.close()

    agents = []
    for row in rows:
        agents.append(
            {
                "id": row[0],
                "name": row[1],
                "overview": row[2],
                "readme": row[3],
                "product_spec": row[4],
                "research": row[5],
            }
        )

    return agents


# --------------------
# GET BY ID
# --------------------
def get_agent_by_id(agent_id: str):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT id, name, overview
        FROM agents
        WHERE id = ?
        """,
        (agent_id,),
    )

    row = cursor.fetchone()
    conn.close()

    if not row:
        return None

    agent_id, name, overview = row
    agent_folder = DATA_DIR / _slugify(name)

    def read_file(filename: str):
        path = agent_folder / filename
        return path.read_text(encoding="utf-8") if path.exists() else ""

    return {
        "id": agent_id,
        "name": name,
        "overview": overview,
        "readme": read_file("readme.md"),
        "research": read_file("research.md"),
        "product_spec": read_file("product_spec.md"),
    }


# --------------------
# DELETE
# --------------------
def delete_agent(agent_id: str):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT name FROM agents WHERE id = ?",
        (agent_id,)
    )
    row = cursor.fetchone()

    if not row:
        conn.close()
        return False

    agent_name = row[0]

    cursor.execute(
        "DELETE FROM agents WHERE id = ?",
        (agent_id,)
    )

    conn.commit()
    conn.close()

    agent_folder = DATA_DIR / _slugify(agent_name)
    if agent_folder.exists():
        shutil.rmtree(agent_folder)

    return True


# --------------------
# UPDATE (Prompt Library Save/Edit)
# --------------------
def update_agent(agent_id: str, agent_data):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT name FROM agents WHERE id = ?",
        (agent_id,)
    )
    row = cursor.fetchone()

    if not row:
        conn.close()
        return None

    agent_name = row[0]
    agent_folder = DATA_DIR / _slugify(agent_name)

    cursor.execute(
        """
        UPDATE agents
        SET overview = ?, readme = ?, product_spec = ?, research = ?
        WHERE id = ?
        """,
        (
            agent_data.overview,
            agent_data.readme,
            agent_data.product_spec,
            agent_data.research,
            agent_id,
        )
    )

    conn.commit()
    conn.close()

    if agent_folder.exists():
        (agent_folder / "readme.md").write_text(
            agent_data.readme or "", encoding="utf-8"
        )
        (agent_folder / "research.md").write_text(
            agent_data.research or "", encoding="utf-8"
        )
        (agent_folder / "product_spec.md").write_text(
            agent_data.product_spec or "", encoding="utf-8"
        )

    return {
        "id": agent_id,
        "name": agent_name,
        "overview": agent_data.overview,
        "readme": agent_data.readme,
        "product_spec": agent_data.product_spec,
        "research": agent_data.research,
    }

from datetime import datetime

def regenerate_agent_doc(agent_id: str, doc_type: str):
    """
    Regenerate a core agent document using foundation prompts.
    doc_type: readme | research | product_spec
    """

    if doc_type not in {"readme", "research", "product_spec"}:
        raise ValueError("Invalid doc_type")

    # ---- Fetch agent metadata ----
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT name, overview FROM agents WHERE id = ?",
        (agent_id,)
    )
    row = cursor.fetchone()
    conn.close()

    if not row:
        return None

    agent_name, overview = row
    agent_folder = DATA_DIR / _slugify(agent_name)

    # ---- File mappings ----
    prompt_file = agent_folder / "prompts" / "foundation" / f"generate_{doc_type}.txt"
    output_file = agent_folder / f"{doc_type}.md"

    if not prompt_file.exists():
        raise FileNotFoundError(f"Missing foundation prompt: {prompt_file.name}")

    # ---- Load current context ----
    def read(path):
        return path.read_text(encoding="utf-8") if path.exists() else ""

    context = {
        "agent_name": agent_name,
        "overview": overview,
        "readme": read(agent_folder / "readme.md"),
        "research": read(agent_folder / "research.md"),
        "product_spec": read(agent_folder / "product_spec.md"),
    }

    foundation_prompt = prompt_file.read_text(encoding="utf-8")

    # ---- LLM CALL (placeholder) ----
    # ⚠️ Replace this later with real LLM call
    regenerated_content = f"""
[REGENERATED {doc_type.upper()}]

Prompt Used:
{foundation_prompt}

Context Snapshot:
{context}
"""

    # ---- Save regenerated output ----
    output_file.write_text(regenerated_content.strip(), encoding="utf-8")

    return {
        "agent_id": agent_id,
        "doc_type": doc_type,
        "updated_at": datetime.utcnow().isoformat(),
    }



def download_agent_doc(agent_id: str, doc_type: str):
    if doc_type not in {"readme", "research", "product_spec"}:
        return None

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT name FROM agents WHERE id = ?",
        (agent_id,)
    )
    row = cursor.fetchone()
    conn.close()

    if not row:
        return None

    agent_name = row[0]
    agent_folder = DATA_DIR / _slugify(agent_name)

    file_map = {
        "readme": "readme.md",
        "research": "research.md",
        "product_spec": "product_spec.md",
    }

    file_path = agent_folder / file_map[doc_type]

    if not file_path.exists():
        return None

    return FileResponse(
        path=file_path,
        media_type="text/markdown",
        filename=file_path.name
    )
