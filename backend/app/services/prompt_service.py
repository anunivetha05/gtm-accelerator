import json
from pathlib import Path
from app.services.agent_service import _slugify, DATA_DIR


def create_prompt(
    agent_name: str,
    prompt_name: str,
    content: str,
    doc_type: str  # <-- NEW
):
    agent_folder = DATA_DIR / _slugify(agent_name)

    prompts_folder = agent_folder / "prompts"
    prompts_folder.mkdir(parents=True, exist_ok=True)

    prompt_file = prompts_folder / f"{_slugify(prompt_name)}.md"
    prompt_file.write_text(content, encoding="utf-8")

    metadata_file = prompts_folder / "metadata.json"

    if metadata_file.exists():
        metadata = json.loads(metadata_file.read_text())
    else:
        metadata = {"prompts": []}

    metadata["prompts"].append({
        "name": prompt_name,
        "file": prompt_file.name,
        "doc_type": doc_type
    })

    metadata_file.write_text(
        json.dumps(metadata, indent=2),
        encoding="utf-8"
    )

    return {
        "name": prompt_name,
        "file": prompt_file.name,
        "doc_type": doc_type
    }