"use client"

import { createContext, useContext, useState, ReactNode } from "react"
import { saveAgent, getAgents, Agent } from "../lib/agentStore"

// --------------------
// Types
// --------------------

export type NewAgentInput = {
  id: string
  agent_name: string
  agent_overview: string
  readme: string

  // What should be generated later from catalog
  generation_intent?: "none" | "research" | "product" | "both"

  // Future-proofing: how README was obtained
  readme_generation?: {
    mode: "manual" | "generate"
    prompt_id: string
    raw_context: string
  }
}

type AgentContextType = {
  agents: Agent[]
  addAgent: (agent: NewAgentInput) => void
}

// --------------------
// Context
// --------------------

const AgentContext = createContext<AgentContextType | null>(null)

// --------------------
// Provider
// --------------------

export function AgentProvider({ children }: { children: ReactNode }) {
  // Initialise from localStorage via agentStore
  const [agents, setAgents] = useState<Agent[]>(() => getAgents())

  const addAgent = (agent: NewAgentInput) => {
    /**
     * IMPORTANT DESIGN DECISION
     * -------------------------
     * - We store README as the source of truth
     * - We store generation intent ONLY
     * - We do NOT generate anything here
     * - Generation happens from Agent Catalog using Prompt Library
     */

    const savedAgent = saveAgent({
      name: agent.agent_name,
      description: agent.agent_overview,
      readme: agent.readme,

      generation_intent: agent.generation_intent ?? "none",

      // Empty placeholders — filled later
      research: "",
      product_spec: "",
    })

    setAgents((prev) => [...prev, savedAgent])
  }

  return (
    <AgentContext.Provider value={{ agents, addAgent }}>
      {children}
    </AgentContext.Provider>
  )
}

// --------------------
// Hook
// --------------------

export function useAgents() {
  const context = useContext(AgentContext)
  if (!context) {
    throw new Error("useAgents must be used within an AgentProvider")
  }
  return context
}