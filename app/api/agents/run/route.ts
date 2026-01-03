import { NextResponse } from "next/server";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

// Helper function moved outside
async function generateDoc(
  agentData: { name: string; readme: string },
  docType: "research" | "product_spec"
): Promise<string> {
  const res = await fetch(`${BASE_URL}/api/agents/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      agentData: {
        name: agentData.name,
        readme: agentData.readme,
      },
      docType,
    }),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(
      data.error || `Failed generating ${docType}`
    );
  }

  return data.output as string;
}

/**
 * POST /api/agents/run
 *
 * Body:
 * {
 *   agentData: { id: string, name: string, readme: string, generation_intent?: string }
 * }
 */
export async function POST(req: Request) {
  try {
    const { agentData } = await req.json();

    if (!agentData) {
      return NextResponse.json(
        { error: "agentData is required" },
        { status: 400 }
      );
    }

    if (!agentData.name || !agentData.readme) {
      return NextResponse.json(
        { error: "agentData must include name and readme" },
        { status: 400 }
      );
    }

    // 2️⃣ Decide what to generate
    const intent = agentData.generation_intent ?? "none";

    const outputs: {
      research?: string;
      product_spec?: string;
    } = {};

    // 3️⃣ Execute generation based on intent
    if (intent === "research" || intent === "both") {
      outputs.research = await generateDoc(agentData, "research");
    }

    if (intent === "product" || intent === "both") {
      outputs.product_spec = await generateDoc(agentData, "product_spec");
    }

    // 4️⃣ Return outputs (client will update localStorage)
    return NextResponse.json({
      success: true,
      generated: Object.keys(outputs),
      outputs,
    });
  } catch (err: unknown) {
    console.error("AGENT RUN ERROR:", err);

    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Agent run failed",
      },
      { status: 500 }
    );
  }
}