// app/lib/agentStore.ts

export type Agent = {
  id: string
  name: string
  description?: string

  // Source of truth
  readme: string

  // Generated docs
  research?: string
  product_spec?: string

  // GTM outputs (LinkedIn, Email, Campaign, Website JSON, etc.)
  gtm_outputs?: {
    [key: string]: string
  }

  // Controls auto-generation
  generation_intent?: "none" | "research" | "product" | "both"

  createdAt: string
}

const STORAGE_KEY = "onboarded_agents"

/* -----------------------
   Get all agents
----------------------- */
export function getAgents(): Agent[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? JSON.parse(stored) : []
}

/* -----------------------
   Get agent by ID
----------------------- */
export function getAgentById(id: string): Agent | undefined {
  const agents = getAgents()
  return agents.find((a) => a.id === id)
}

/* -----------------------
   Save new agent
----------------------- */
export function saveAgent(
  agent: Omit<Agent, "id" | "createdAt">
): Agent {
  const agents = getAgents()

  const newAgent: Agent = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...agent,
  }

  const updatedAgents = [...agents, newAgent]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAgents))

  return newAgent
}

/* -----------------------
   Update agent (generic)
----------------------- */
export function updateAgent(
  id: string,
  updates: Partial<Agent>
) {
  const agents = getAgents()

  const updatedAgents = agents.map((agent) =>
    agent.id === id ? { ...agent, ...updates } : agent
  )

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedAgents)
  )
}

/* -----------------------
   Delete agent
----------------------- */
export function deleteAgent(id: string) {
  const agents = getAgents()
  const filteredAgents = agents.filter(
    (agent) => agent.id !== id
  )

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(filteredAgents)
  )
}

/* -----------------------
   Clear all agents (optional)
----------------------- */
export function clearAgents() {
  localStorage.removeItem(STORAGE_KEY)
}