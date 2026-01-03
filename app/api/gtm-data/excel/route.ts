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

export async function POST(req: Request) {
  try {
    const { agentNames } = await req.json();

    if (!agentNames || !Array.isArray(agentNames) || agentNames.length === 0) {
      return NextResponse.json(
        { error: "agentNames array is required" },
        { status: 400 }
      );
    }

    // Read the GTM Excel file
    const excelPath = join(process.cwd(), "backend", "gtm_agents.xlsx");
    const excelBuffer = await readFile(excelPath);

    // Dynamic import to avoid SSR issues
    const XLSX = await import("xlsx");
    const workbook = XLSX.read(excelBuffer, { type: "buffer" });

    // Get the first sheet
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Convert sheet to JSON
    const allAgents: GTMData[] = XLSX.utils.sheet_to_json(worksheet);

    // Helper function for flexible matching
    const matchesAgent = (agent: GTMData, searchName: string): boolean => {
      const searchLower = searchName.toLowerCase().trim();
      const agentIdLower = (agent.agent_id || "").toLowerCase().trim();
      const agentNameLower = (agent.agent_name || "").toLowerCase().trim();
      
      // Exact match
      if (agentIdLower === searchLower || agentNameLower === searchLower) {
        return true;
      }
      
      // Partial match - check if search name is contained in agent name or vice versa
      if (agentNameLower.includes(searchLower) || searchLower.includes(agentNameLower)) {
        return true;
      }
      
      // Match individual words (e.g., "Earnings Analyst" matches "earnings" or "analyst")
      const searchWords = searchLower.split(/\s+/);
      const agentNameWords = agentNameLower.split(/\s+/);
      
      // If all search words are found in agent name, it's a match
      if (searchWords.length > 0 && searchWords.every(word => 
        agentNameWords.some(agentWord => agentWord.includes(word) || word.includes(agentWord))
      )) {
        return true;
      }
      
      return false;
    };

    // Find all requested agents with flexible matching
    const requestedAgents = allAgents.filter((agent) =>
      agentNames.some((name: string) => matchesAgent(agent, name))
    );

    if (requestedAgents.length === 0) {
      // Log available agents for debugging
      console.log("Available agents in Excel:", allAgents.map(a => a.agent_name));
      console.log("Searched for:", agentNames);
      
      return NextResponse.json(
        { error: `No agents found matching: ${agentNames.join(", ")}` },
        { status: 404 }
      );
    }

    // Create new Excel workbook
    const newWorkbook = XLSX.utils.book_new();

    // Create header row
    const headers = [
      "Agent ID",
      "Agent Name",
      "Agent Overview",
      "Features",
      "Customer Solutions",
      "ROI",
      "More Info",
      "FAQs",
    ];

    // Create worksheet data with headers
    const worksheetData = [headers];

    // Add each agent's data as a row
    requestedAgents.forEach((agent) => {
      worksheetData.push([
        agent.agent_id || "",
        agent.agent_name || "",
        agent.agent_overview || "",
        agent.features || "",
        agent.customer_solutions || "",
        agent.roi || "",
        agent.more_info || "",
        agent.faqs || "",
      ]);
    });

    // Create worksheet
    const newWorksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Set column widths
    newWorksheet["!cols"] = [
      { wch: 15 }, // Agent ID
      { wch: 25 }, // Agent Name
      { wch: 50 }, // Agent Overview
      { wch: 50 }, // Features
      { wch: 50 }, // Customer Solutions
      { wch: 50 }, // ROI
      { wch: 50 }, // More Info
      { wch: 50 }, // FAQs
    ];

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, "GTM_Data");

    // Generate Excel file buffer
    const excelBufferOut = XLSX.write(newWorkbook, {
      type: "buffer",
      bookType: "xlsx",
    });

    // Create filename
    const filename = requestedAgents.length === 1
      ? `${requestedAgents[0].agent_name.replace(/\s+/g, "_")}_GTM_Data.xlsx`
      : `Multiple_Agents_GTM_Data.xlsx`;

    // Return Excel file as download
    return new NextResponse(excelBufferOut, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err: unknown) {
    console.error("EXCEL GENERATION ERROR:", err);
    const errorMessage =
      err instanceof Error ? err.message : "Failed to generate Excel file";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}