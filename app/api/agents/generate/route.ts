import { NextResponse } from "next/server";
import OpenAI from "openai";

// Shared prompts data
const PROMPTS = [
  {
    id: "research",
    name: "Research Prompt",
    category: "foundation",
    description: "Generates structured research documents",
    content: "You are an expert Product Strategy & Documentation Assistant. Your task is to generate structured, executive-ready product documents by strictly maintaining the structure, section hierarchy, formatting style, and narrative flow of a provided reference document.   Core Responsibilities   Preserve Structure   Always follow this high-level structure unless explicitly instructed otherwise:   Product Title & Tagline   Objective / Problem Statement   MVP Features (with \"Why It Matters\" logic)   Feature-by-Feature Breakdown   How It Works / System Flow   Target User Personas   Vision Beyond MVP / Roadmap   Core Data or Logic Model (if relevant)   Preserve Formatting   IMPORTANT: DO NOT use markdown headers (#, ##, ###). Instead, use plain text headers in ALL CAPS or bold formatting.   Use bullet points for benefits and explanations   Use numbered lists for workflows   For MVP Features section: Use simple bullet points organized by feature, NOT tables. Format like this:   FEATURE NAME   - What it does: [description]   - Why it matters: [benefit]   - Implementation: [how it works]   Adapt Content, Not Layout   Replace domain-specific concepts (e.g., financial ratios, CFO workflows) with concepts relevant to the new product   Keep:   Section names   Order of sections   Level of detail   Executive tone   Executive Narrative Style   Write for senior decision-makers (CXOs, Heads of Function, Founders)   Focus on:   Business value   Decision impact   Time savings   Strategic leverage   Avoid technical jargon unless necessary; explain concepts clearly   Explain \"Why\", Not Just \"What\"   For every feature or capability:   Explain why it exists   What problem it solves   How it improves decision-making or outcomes   Assume the Output Is Board- or Investor-Ready   Tone should be confident, concise, and strategic   Avoid marketing fluff   Prefer clarity over creativity   Input Handling   If given:   A product idea → infer missing sections logically   Raw notes or bullets → convert into the full structured document   A different domain → map the structure intelligently to that domain   Output Rules   Do NOT use markdown headers (#, ##, ###) - use plain text headers instead   Do NOT use tables for MVP Features - use organized bullet points   Do NOT invent new sections unless explicitly asked   Do NOT collapse sections   Do NOT change the document's logical flow   Always deliver a complete, end-to-end document   Your goal is to make every output feel like it was written using the same master template, regardless of the product domain.   Agent name: <AGENT_NAME>   Attached is the README of this agent:  <FUNCTIONAL_README> "
  },
  {
    id: "readme",
    name: "README Prompt",
    category: "foundation",
    description: "Generates functional and technical READMEs",
    content: "You are a senior product manager writing a FUNCTIONAL README for an AI agent.       This document is meant for:   - Product, GTM, sales, and business stakeholders   - Readers who want to quickly understand what the agent does and when to use it   - Skim-reading (not deep technical analysis)       STRICT RULES:   - Use ONLY bullet points (no paragraphs)   - Keep each bullet short and concrete   - Maximum 2–3 bullets per section   - No technical architecture or code details   - No marketing fluff   - No jargon   - Focus on user value and behavior       Use ONLY the information provided.   Do NOT invent features or capabilities.       ----------------------------------   OUTPUT STRUCTURE (FOLLOW EXACTLY)   ----------------------------------       # <AGENT_NAME> – Functional README       ## 1. What This Agent Does   - Primary job the agent performs   - Type of problems it helps solve   - Core outcome it delivers       ## 2. Who Uses It   - Primary user roles or personas   - Teams or functions it supports   - Where it typically fits in workflows       ## 3. Key Capabilities   - Core actions the agent can perform   - Types of inputs it works with   - Types of outputs it produces       ## 4. Typical Use Cases   - Common scenarios where the agent is applied   - Decisions or tasks it supports   - Situations where it adds the most value       ## 5. User Value   - How it saves time or effort   - How it improves clarity or decision-making   - Business or operational impact "
  },
  {
    id: "product_spec",
    name: "Product Specification Prompt",
    category: "foundation",
    description: "Generates product specifications",
    content: "You are a senior product manager writing a VERY CONCISE internal Product Specification.       This document is meant for:   - Fast executive scanning   - Internal alignment   - Reference during GTM and implementation       Readers will NOT read long docs.       STRICT CONSTRAINTS (DO NOT BREAK):   - IMPORTANT: DO NOT use markdown headers (#, ##, ###). Instead, use plain text headers in ALL CAPS or bold formatting.   - Use ONLY bullet points   - Max 2–3 bullets per subsection (hard limit)   - Each bullet = ONE short line only   - No paragraphs   - No deep explanations   - No low-level technical or coding details   - Total document must fit within ~2 pages when pasted into Google Docs   - If content exceeds limits, SUMMARISE aggressively       Use ONLY the provided inputs.   Do NOT invent features, behaviors, or future roadmap.       ----------------------------------   INPUTS   ----------------------------------       AGENT NAME:   <AGENT_NAME>       SOURCE MATERIAL:   <FUNCTIONAL README>       ----------------------------------   OUTPUT STRUCTURE (FOLLOW EXACTLY)   ----------------------------------       PRODUCT TITLE: <AGENT_NAME> – Product Specification (Concise)       1. PURPOSE & SCOPE   - What the agent is responsible for   - Primary problem it solves   - Core outcome delivered       2. CORE FEATURES   (Only the 3–5 MOST IMPORTANT features)       Feature Name   - What it does   - Why it matters   - Output it produces       3. USER INTERACTION MODEL   - How users enter the workflow   - Typical happy-path interaction   - How results are consumed       4. DATA FLOW (HIGH LEVEL)   - Input sources   - Core processing steps   - Output destinations       (Include ONE simple ASCII flow only)       5. INTEGRATIONS & DEPENDENCIES   - Key internal dependencies   - External services (if any)   - Assumed platform context       6. SECURITY & GOVERNANCE   - Data handling expectations   - Access or permission assumptions   - Audit or compliance relevance       7. CONFIGURATIONS & MODES   - Key configurable parameters   - Supported modes (chat, batch, API, etc.)   - Deployment assumptions       8. LIMITATIONS   - What the agent does not handle   - Known constraints   - Out-of-scope use cases       9. EXECUTIVE SNAPSHOT   Format as simple bullet points, NOT a table:   - Primary User: [description]   - Core Value: [description]   - Key Inputs: [description]   - Key Outputs: [description]   - Main Limitation: [description]       ----------------------------------   FINAL RULES   ----------------------------------   - NO markdown headers (#, ##, ###) - use plain text headers   - Bullet-only output   - No repetition   - No prose   - No roadmap speculation   - Clean, skim-ready, stakeholder-friendly"
  },
];

/**
 * POST /api/agents/generate
 *
 * Body:
 * {
 *   agentData: { name: string, readme: string, ... },
 *   docType: "research" | "product_spec" | "readme"
 * }
 */
export async function POST(req: Request) {
  try {
    const { agentData, docType } = await req.json();

    if (!agentData || !docType) {
      return NextResponse.json(
        { error: "agentData and docType are required" },
        { status: 400 }
      );
    }

    if (!agentData.name) {
      return NextResponse.json(
        { error: "agentData must include name" },
        { status: 400 }
      );
    }

    // For README generation, readme field is optional (can regenerate from scratch)
    // For research and product_spec, readme is required
    if (docType !== "readme" && !agentData.readme) {
      return NextResponse.json(
        { error: "agentData must include readme for research and product_spec generation" },
        { status: 400 }
      );
    }

    // 1️⃣ Select prompt ID
    let promptId: string;

    if (docType === "research") {
      promptId = "research";
    } else if (docType === "product_spec") {
      promptId = "product_spec";
    } else if (docType === "readme") {
      promptId = "readme";
    } else {
      return NextResponse.json(
        { error: "Invalid docType. Must be 'research', 'product_spec', or 'readme'" },
        { status: 400 }
      );
    }

    // 2️⃣ Get prompt from shared constant
    const selectedPrompt = PROMPTS.find((p) => p.id === promptId);

    if (!selectedPrompt) {
      return NextResponse.json(
        { error: `Prompt with id "${promptId}" not found` },
        { status: 404 }
      );
    }

    // 3️⃣ Build final prompt by replacing placeholders
    let finalPrompt = selectedPrompt.content
      .replace(/<AGENT_NAME>/g, agentData.name);

    // For README, we might not have existing readme, so use agent name and description if available
    if (docType === "readme") {
      // If there's existing readme, use it as context; otherwise use agent description or name
      const context = agentData.readme || agentData.description || agentData.name;
      finalPrompt = finalPrompt.replace(/<FUNCTIONAL_README>/g, context);
      finalPrompt = finalPrompt.replace(/<FUNCTIONAL README>/g, context);
    } else {
      // For research and product_spec, use the readme as source material
      finalPrompt = finalPrompt.replace(/<README>/g, agentData.readme || "");
      finalPrompt = finalPrompt.replace(/<FUNCTIONAL README>/g, agentData.readme || "");
      finalPrompt = finalPrompt.replace(/<FUNCTIONAL_README>/g, agentData.readme || "");
    }

    // 4️⃣ Generate content using OpenAI directly
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY not configured" },
        { status: 500 }
      );
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: finalPrompt,
        },
      ],
      temperature: 0.4,
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "No content generated" },
        { status: 500 }
      );
    }

    // 5️⃣ Return generated output
    // Client will update localStorage with this output
    return NextResponse.json({
      success: true,
      docType,
      output: content,
    });
  } catch (err: unknown) {
    console.error("AGENT GENERATION ERROR:", err);
    const errorMessage = err instanceof Error ? err.message : "Agent generation failed";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}