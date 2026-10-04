/**
 * Ecosystem of Shared Responsibilities: Delegate Directory
 * Users can claim tasks, assign delegates, or invite collaborators into canonical workflow roles.
 */

export const ECOSYSTEM_DELEGATES = [
  {
    id: 'del-1',
    name: 'Elena Rostova',
    role: 'Lead Judge & Opportunity Curator',
    avatar: '⚖️',
    badge: 'Power Judge',
    email: 'elena@ecosystem.io',
    skills: ['Feasibility Analysis', 'Opportunity Scoping', 'Market Validation'],
    activeTasks: 3
  },
  {
    id: 'del-2',
    name: 'Marcus Chen',
    role: 'Crowdfunding & Campaign Strategist',
    avatar: '💰',
    badge: 'Growth Lead',
    email: 'marcus@ecosystem.io',
    skills: ['Crowdsource Pledging', 'Community Engagement', 'Perks Design'],
    activeTasks: 2
  },
  {
    id: 'del-3',
    name: 'Dr. Aris Thorne',
    role: 'Think-Tank Senior Strategist',
    avatar: '🧠',
    badge: 'Think-Tank Lead',
    email: 'aris@ecosystem.io',
    skills: ['Architectural Critique', 'Systems Thinking', 'Policy & Governance'],
    activeTasks: 4
  },
  {
    id: 'del-4',
    name: 'Sofia Valenti',
    role: 'AI Prototype & System Architect',
    avatar: '🤖',
    badge: 'Rapid Prototyper',
    email: 'sofia@ecosystem.io',
    skills: ['Full-Stack Rapid MVP', 'Gemini AI Pipelines', 'UX Wireframes'],
    activeTasks: 5
  },
  {
    id: 'del-5',
    name: 'David O\'Connor',
    role: 'Ecosystem Partner Liaison',
    avatar: '🤝',
    badge: 'Partner Director',
    email: 'david@ecosystem.io',
    skills: ['Strategic Alliances', 'Enterprise POCs', 'Distribution Channels'],
    activeTasks: 2
  },
  {
    id: 'del-6',
    name: 'Kavita Patel',
    role: 'Venture Capital Partner',
    avatar: '💼',
    badge: 'VC Investment Committee',
    email: 'kavita@nexusventures.io',
    skills: ['Seed & Series A Rounds', 'Term Sheets', 'Valuation & Due Diligence'],
    activeTasks: 1
  },
  {
    id: 'del-7',
    name: 'Leo Takahashi',
    role: 'Principal Solution Builder',
    avatar: '🛠️',
    badge: 'Execution Lead',
    email: 'leo@ecosystem.io',
    skills: ['Production Delivery', 'Postgres & Cloud Infrastructure', 'Reliability'],
    activeTasks: 4
  },
  {
    id: 'del-guest',
    name: 'You (Ecosystem Contributor)',
    role: 'Active Innovator & Delegate',
    avatar: '⚡',
    badge: 'Self Contributor',
    email: 'you@auratask.io',
    skills: ['Cross-Functional Execution', 'Idea Generation', 'Community Voting'],
    activeTasks: 0
  }
];

export function getDelegateById(id) {
  return ECOSYSTEM_DELEGATES.find(d => d.id === id) || ECOSYSTEM_DELEGATES[ECOSYSTEM_DELEGATES.length - 1];
}

export function recommendDelegateForStage(stage) {
  switch (stage) {
    case 'workflow_queue':
    case 'judge_eval':
      return ECOSYSTEM_DELEGATES[0]; // Elena Rostova (Judge)
    case 'crowdfunding':
      return ECOSYSTEM_DELEGATES[1]; // Marcus Chen (Crowdfunding)
    case 'think_tank':
      return ECOSYSTEM_DELEGATES[2]; // Dr. Aris Thorne (Think-Tank)
    case 'ai_prototyping':
      return ECOSYSTEM_DELEGATES[3]; // Sofia Valenti (Prototyper)
    case 'partner_presentation':
      return ECOSYSTEM_DELEGATES[4]; // David O'Connor (Partner)
    case 'vc_investment':
      return ECOSYSTEM_DELEGATES[5]; // Kavita Patel (VC)
    case 'built_solution':
      return ECOSYSTEM_DELEGATES[6]; // Leo Takahashi (Execution)
    default:
      return ECOSYSTEM_DELEGATES[7]; // You / Contributor
  }
}
