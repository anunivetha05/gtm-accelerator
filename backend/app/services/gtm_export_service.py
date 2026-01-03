import pandas as pd
from pathlib import Path
from app.services.gtm_data_service import load_gtm_data


def export_gtm_agents_to_excel(output_path: Path) -> Path:
    """
    Converts GTM agent JSON into an Excel file.

    Source of truth:
    - backend/data/gtm_output.json

    Output:
    - Excel file with one row per agent
    """

    # Load structured GTM data
    agents = load_gtm_data()

    if not agents:
        raise ValueError("No GTM agents found to export")

    # Convert to DataFrame
    df = pd.DataFrame(agents)

    # Write to Excel
    with pd.ExcelWriter(output_path, engine="xlsxwriter") as writer:
        df.to_excel(
            writer,
            sheet_name="GTM_Agents",
            index=False
        )

        # Optional formatting (nice-to-have)
        workbook = writer.book
        worksheet = writer.sheets["GTM_Agents"]

        wrap_format = workbook.add_format({"text_wrap": True, "valign": "top"})

        for col_idx, col_name in enumerate(df.columns):
            worksheet.set_column(col_idx, col_idx, 30, wrap_format)

    return output_path