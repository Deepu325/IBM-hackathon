import { create } from 'zustand';
import { formatDistanceToNow } from 'date-fns';

export const useTicketStore = create((set, get) => ({
  analysisKeywords: ['refund', 'human', 'broken', 'error', 'cancel', 'urgent', 'bug', 'manager', 'issue', 'premium'],
  
  addKeyword: (kw) => set((state) => ({ 
    analysisKeywords: [...new Set([...state.analysisKeywords, kw.toLowerCase()])] 
  })),

  removeKeyword: (kw) => set((state) => ({
    analysisKeywords: state.analysisKeywords.filter(k => k !== kw)
  })),

  tickets: [
    {
      id: "TKT-3104",
      user: {
        name: "James Miller",
        company: "AzureStack Solutions",
        plan: "Enterprise Plus",
        lifetimeValue: "$4,200",
        avatar: "JM"
      },
      category: "Billing",
      severity: "High",
      emotion: { emoji: "😡", label: "Frustrated" },
      summary: "Double billing detect in Azure West stack sync. Requires refund check.",
      status: "Open",
      createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      confidence: 94,
      reasoning: ["Intent: Refund", "Severity: High Revenue Impact", "System: Detected Duplicate Transaction"],
      messages: [
        { id: 1, sender: 'user', text: "I see two identical charges for $149 each on my recent invoice." }
      ]
    },
    {
      id: "TKT-7721",
      user: {
        name: "Sarah Chen",
        company: "CloudCore Inc",
        plan: "Pro",
        lifetimeValue: "$850",
        avatar: "SC"
      },
      category: "Technical",
      severity: "Low",
      emotion: { emoji: "🤔", label: "Curious" },
      summary: "User asking about API rate limits for the Enterprise tier.",
      status: "Open",
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      confidence: 81,
      reasoning: ["Intent: Information Query", "Severity: Neutral", "Context: Potential Upgrade Path"],
      messages: []
    }
  ],
  
  isLoading: true,
  setIsLoading: (loading) => set({ isLoading: loading }),

  addTicket: (ticket) => set((state) => ({ 
    tickets: [ticket, ...state.tickets] 
  })),

  updateTicketStatus: (id, status) => set((state) => ({
    tickets: state.tickets.map(t => t.id === id ? { ...t, status } : t)
  })),

  getStats: () => {
    const { tickets } = get();
    return {
      total: tickets.length,
      high: tickets.filter(t => t.severity === 'High' && t.status !== 'Resolved').length,
      resolved: tickets.filter(t => t.status === 'Resolved').length,
      avgResolution: 14 // Mocked
    };
  }
}));
