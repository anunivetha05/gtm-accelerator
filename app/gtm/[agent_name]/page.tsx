"use client";


import React from "react";

type GTMAgent = {
  agent_name: string;
  agent_overview: string;
  features: string;
  customer_solutions: string;
  roi: string;
  more_info: string;
  faqs: string;
};

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text);
  alert("Copied to clipboard");
}

function Section({
  title,
  content,
}: {
  title: string;
  content: string;
}) {
  return (
    <details
      style={{
        marginBottom: "16px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        padding: "12px",
      }}
    >
      <summary
        style={{
          fontWeight: 600,
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>{title}</span>

        <button
          onClick={(e) => {
            e.preventDefault();
            copyToClipboard(content);
          }}
          style={{
            fontSize: "12px",
            padding: "4px 8px",
            border: "1px solid #ccc",
            borderRadius: "4px",
            cursor: "pointer",
            background: "#fff",
          }}
        >
          Copy
        </button>
      </summary>

      <div style={{ marginTop: "12px" }}>
        {content.split(";").map((item, i) => (
          <p key={i} style={{ marginBottom: "8px" }}>
            {item.trim()}
          </p>
        ))}
      </div>
    </details>
  );
}

export default function AgentDetailPage({
  params,
}: {
  params: { agent_name: string };
}) {
  const agentName = decodeURIComponent(params.agent_name);

  const [agent, setAgent] = React.useState<GTMAgent | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    fetch(`http://127.0.0.1:8000/gtm/agents/${agentName}`)
      .then((res) => {
        if (!res.ok) throw new Error("Agent not found");
        return res.json();
      })
      .then(setAgent)
      .catch((e) => setError(e.message));
  }, [agentName]);

  if (error) {
    return (
      <div style={{ padding: "32px" }}>
        <h1>Agent not found</h1>
        <a href="/gtm">← Back to GTM catalog</a>
      </div>
    );
  }

  if (!agent) {
    return <div style={{ padding: "32px" }}>Loading agent…</div>;
  }

  return (
    <div style={{ padding: "32px", maxWidth: "900px" }}>
      <a href="/gtm" style={{ color: "#2563eb" }}>
        ← Back to GTM catalog
      </a>

      <h1 style={{ marginTop: "16px" }}>{agent.agent_name}</h1>

      <p style={{ marginTop: "12px", fontSize: "16px" }}>
        {agent.agent_overview}
      </p>

      {/* EXPORT JSON */}
      <button
        onClick={() =>
          copyToClipboard(JSON.stringify(agent, null, 2))
        }
        style={{
          marginTop: "16px",
          padding: "8px 12px",
          borderRadius: "6px",
          border: "1px solid #ccc",
          cursor: "pointer",
          background: "#fff",
        }}
      >
        Export GTM JSON
      </button>

      <div style={{ marginTop: "24px" }}>
        <Section title="What this agent does" content={agent.features} />
        <Section
          title="Problems it solves"
          content={agent.customer_solutions}
        />
        <Section title="Business impact" content={agent.roi} />
        <Section title="Common questions" content={agent.faqs} />
      </div>
    </div>
  );
}