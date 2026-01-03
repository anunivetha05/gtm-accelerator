const API_BASE_URL = "http://127.0.0.1:8000";

export async function createAgent(agentData: {
  name: string;
  overview: string;
  readme: string;
  product_spec?: string;
  research?: string;
}) {
  const response = await fetch(`${API_BASE_URL}/agents`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(agentData),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
}

export async function getAgents() {
  const response = await fetch(`${API_BASE_URL}/agents`);

  if (!response.ok) {
    throw new Error("Failed to fetch agents");
  }

  return response.json();
}