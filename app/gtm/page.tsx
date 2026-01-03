"use client";

import { useEffect, useState } from "react";

const AGENT_ID = "earnings-analyst";

type GTMAgent = {
  agent_id: string;
  agent_name: string;
  agent_overview: string;
  features: string;
  customer_solutions: string;
  roi: string;
  faqs: string;
};

export default function GTMCatalogPage() {
  const [agents, setAgents] = useState<GTMAgent[]>([]);
  const [error, setError] = useState("");

  // 🔹 card open / close
  const [openAgentId, setOpenAgentId] = useState<string | null>(null);

  // 🔹 research generation
  const [research, setResearch] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/gtm/agents")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load GTM agents");
        return res.json();
      })
      .then(setAgents)
      .catch((err) => setError(err.message));
  }, []);

  async function generateResearch() {
    setLoading(true);
    setResearch("");

    const res = await fetch("/agents/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agentId: AGENT_ID,
        promptType: "research",
        sourceText:
          "Use the Earnings Analyst functional README and earnings documents.",
      }),
    });

    const data = await res.json();
    setResearch(data.output || "");
    setLoading(false);
  }

  if (error) {
    return (
      <div style={{ padding: "32px", color: "red" }}>
        <h1>Agent Catalog</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px", maxWidth: "1000px" }}>
      <h1 style={{ marginBottom: "24px" }}>Agent Catalog</h1>

      {agents.map((agent) => {
        const isOpen = openAgentId === agent.agent_id;

        return (
          <div
            key={agent.agent_id}
            onClick={() =>
              setOpenAgentId(
                isOpen ? null : agent.agent_id
              )
            }
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "16px",
              position: "relative",
              zIndex: 50,
              pointerEvents: "auto",
              cursor: "pointer",
            }}
          >
            {/* HEADER */}
            <div
              style={{
                fontSize: "18px",
                fontWeight: 600,
              }}
            >
              {agent.agent_name}
            </div>

            {/* EXPANDED CONTENT */}
            {isOpen && (
              <div style={{ marginTop: "12px", cursor: "default" }}>
                <p>{agent.agent_overview}</p>

                <Section
                  title="What this agent does"
                  content={agent.features}
                />
                <Section
                  title="Problems it solves"
                  content={agent.customer_solutions}
                />
                <Section title="Business impact" content={agent.roi} />
                <Section title="FAQs" content={agent.faqs} />

                {/* 🔹 STEP 1: Research */}
                {agent.agent_id === AGENT_ID && (
                  <div style={{ marginTop: "24px" }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation(); // 🔥 critical
                        generateResearch();
                      }}
                      disabled={loading}
                      style={{
                        padding: "8px 14px",
                        borderRadius: "6px",
                        border: "1px solid #333",
                        cursor: "pointer",
                      }}
                    >
                      {loading
                        ? "Generating research…"
                        : "Generate Research"}
                    </button>

                    {research && (
                      <pre
                        style={{
                          whiteSpace: "pre-wrap",
                          marginTop: "16px",
                          padding: "16px",
                          background: "#f9f9f9",
                          borderRadius: "6px",
                          border: "1px solid #ddd",
                        }}
                      >
                        {research}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Section({
  title,
  content,
}: {
  title: string;
  content: string;
}) {
  return (
    <div style={{ marginTop: "16px" }}>
      <h3 style={{ fontSize: "15px", marginBottom: "8px" }}>{title}</h3>

      {content.split(";").map((item, index) => (
        <p key={index} style={{ marginBottom: "6px" }}>
          {item.trim()}
        </p>
      ))}
    </div>
  );
}