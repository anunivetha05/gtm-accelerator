import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";

type GTMData = {
  agent_id: string;
  agent_name: string;
  agent_overview: string;
  features: string;
  customer_solutions: string;
  roi: string;
  more_info: string;
  faqs: string;
};

export async function GET(
  req: Request,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params;

    // Read the GTM Excel file
    const excelPath = join(process.cwd(), "backend", "gtm_agents.xlsx");
    const excelBuffer = await readFile(excelPath);

    // Dynamic import to avoid SSR issues
    const XLSX = await import("xlsx");
    const workbook = XLSX.read(excelBuffer, { type: "buffer" });

    // Get the first sheet (or you can specify a sheet name)
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Convert sheet to JSON
    const agents: GTMData[] = XLSX.utils.sheet_to_json(worksheet);

    // Find the agent by ID (match by agent_id or agent_name)
    const agent = agents.find(
      (a) =>
        (a.agent_id && a.agent_id.toLowerCase() === agentId.toLowerCase()) ||
        (a.agent_name && a.agent_name.toLowerCase() === agentId.toLowerCase())
    );

    if (!agent) {
      return NextResponse.json(
        { error: `Agent "${agentId}" not found in GTM data` },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: agent });
  } catch (err: unknown) {
    console.error("GTM DATA ERROR:", err);
    const errorMessage =
      err instanceof Error ? err.message : "Failed to fetch GTM data";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}