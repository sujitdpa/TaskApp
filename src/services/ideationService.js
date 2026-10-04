import { 
  fetchIdeasFromNeon, 
  saveIdeaToNeon, 
  deleteIdeaFromNeon, 
  saveTaskToNeon 
} from './neonService.js';

import { 
  analyzeIdeaWithGemini, 
  generateThinkTankSynthesis, 
  generateAIPrototypeBlueprint, 
  generateVCPitchAnalysis 
} from './geminiService.js';

import { recommendDelegateForStage, ECOSYSTEM_DELEGATES } from './delegates.js';

/**
 * 10 Sequential Pipeline Stages of the Ideation Hub Vertical
 */
export const PIPELINE_STAGES = [
  {
    id: 'ideation',
    number: 1,
    name: 'Idea Generation',
    shortName: 'Ideas',
    icon: '💡',
    description: 'Community members submit innovative ideas via Voice, QR, or Text.',
    actionName: 'Generated',
    badgeClass: 'badge-ideation'
  },
  {
    id: 'voting',
    number: 2,
    name: 'Ecosystem Upvoting',
    shortName: 'Voting',
    icon: '🗳️',
    description: 'All members across the ecosystem review and cast upvotes for momentum.',
    actionName: 'Upvoting Active',
    badgeClass: 'badge-voting'
  },
  {
    id: 'ai_analysis',
    number: 3,
    name: 'AI Analysis',
    shortName: 'AI Viability',
    icon: '🤖',
    description: 'Gemini LLM performs automated feasibility, market TAM, and risk analysis.',
    actionName: 'Analyzed by AI',
    badgeClass: 'badge-ai'
  },
  {
    id: 'workflow_queue',
    number: 4,
    name: 'Workflow Queue (Judges)',
    shortName: 'Judges Queue',
    icon: '⚖️',
    description: 'Top 4-5 ideas are queued for Power User Judges to scope opportunities.',
    actionName: 'In Judge Queue',
    badgeClass: 'badge-judge'
  },
  {
    id: 'crowdfunding',
    number: 5,
    name: 'Crowdsourced Funding',
    shortName: 'Crowdfunding',
    icon: '💰',
    description: 'Public crowdfunding campaign with ecosystem backing and transparent ledger.',
    actionName: 'Campaign Live',
    badgeClass: 'badge-funding'
  },
  {
    id: 'think_tank',
    number: 6,
    name: 'Think-Tank Refinement',
    shortName: 'Think-Tank',
    icon: '🧠',
    description: 'Top funded ideas enter strategic ideation chamber for architectural sharpening.',
    actionName: 'Think-Tank Session',
    badgeClass: 'badge-thinktank'
  },
  {
    id: 'ai_prototyping',
    number: 7,
    name: 'AI Prototyping',
    shortName: 'AI Prototype',
    icon: '🎨',
    description: 'Gemini generates full software architecture, tech stack, and MVP user flow.',
    actionName: 'Prototyped',
    badgeClass: 'badge-prototype'
  },
  {
    id: 'partner_presentation',
    number: 8,
    name: 'Partner Presentation',
    shortName: 'Partners',
    icon: '🤝',
    description: 'Prototypes presented to crowdsourcing ecosystem partners for strategic LOIs.',
    actionName: 'Partner Endorsed',
    badgeClass: 'badge-partner'
  },
  {
    id: 'vc_investment',
    number: 9,
    name: 'VC Investment Rounds',
    shortName: 'VC Pitch',
    icon: '💼',
    description: 'Final listed ideas pitched to venture capitalists for Seed/Series A funding.',
    actionName: 'Term Sheet Closed',
    badgeClass: 'badge-vc'
  },
  {
    id: 'built_solution',
    number: 10,
    name: 'Build Real Solutions',
    shortName: 'Real Solution',
    icon: '🚀',
    description: 'Funded & verified ideas enter real execution; canonical delivery tasks dispatched in Neon.',
    actionName: 'Live Execution',
    badgeClass: 'badge-solution'
  }
];

export function getStageMeta(stageId) {
  return PIPELINE_STAGES.find(s => s.id === stageId) || PIPELINE_STAGES[0];
}

/**
 * Rich seed ideas representing the living ecosystem
 */
export const SEED_IDEAS = [
  {
    id: 'idea-seed-1',
    title: 'AuraGrid: Decentralized Micro-Energy Sharing',
    problem: 'Local renewable solar owners cannot easily sell excess neighborhood battery storage without high utility transmission fees.',
    solution: 'Peer-to-peer micro-clearing protocol using QR meter verification and canonical dispatch tasks for local green energy credits.',
    category: 'GreenTech',
    stage: 'vc_investment',
    upvotes: 42,
    voters: ['user_elena', 'user_marcus', 'guest_88'],
    delegate: ECOSYSTEM_DELEGATES[5], // Kavita Patel (VC)
    aiAnalysis: {
      viabilityScore: 94,
      marketSizeAssessment: '$32B global distributed energy resource management market (24% CAGR).',
      competitiveMoat: 'Hyperlocal cryptographic settlement with zero hardware replacement.',
      criticalRisks: ['Regional utility regulatory compliance', 'Smart inverter compatibility'],
      judgeRecommendations: 'Exceptional traction and high crowd backing. Proceed to Series A investment syndicate.',
      suggestedMilestones: ['Grid certification in 2 states', '1,000 household pilot', 'Institutional VC close']
    },
    judgeEvaluation: {
      judgeName: 'Elena Rostova',
      score: 9.5,
      verdict: 'Approved for Fast-Track Crowdsource Campaign',
      notes: 'Outstanding technical design. Highly capital efficient with immense community appeal.'
    },
    crowdfunding: {
      target: 50000,
      raised: 68500,
      backers: 312,
      status: 'funded',
      deadline: '2026-11-01'
    },
    thinkTank: {
      strategicPivot: 'Focus on residential battery aggregation rather than large-scale wind.',
      targetPersonas: ['Rooftop solar homeowners', 'Suburban microgrid managers'],
      technicalBreakthroughs: ['50ms localized transaction consensus', 'Dynamic pricing curve oracle'],
      businessModel: '1.5% micro-transaction fee + enterprise utility software licensing',
      prototypingGuidelines: 'Deliver mobile metering dashboard with QR meter pairing.'
    },
    prototype: {
      architectureSummary: 'High-throughput event-driven micro-ledger with React 19 visual telemetry.',
      techStack: ['React 19', 'Neon Postgres', 'WebSockets', 'ESP32 IoT Bridge'],
      coreUserFlow: 'Solar Generation -> Smart Inverter QR Scan -> Automated P2P Credit Sale -> Wallet Settled',
      wireframeComponents: ['Telemetry Energy HUD', 'Neighborhood Trade Map', 'Yield Analytics'],
      apiEndpoints: ['POST /api/grid/telemetry', 'POST /api/trade/settle', 'GET /api/credits/balance']
    },
    partnerPresentation: {
      partnerName: 'SunPower & CleanGrid Alliance',
      status: 'Signed LOI for Pilot',
      endorsementScore: 96,
      notes: 'Ready to deploy 500 pilot units in Austin and San Diego.'
    },
    vcRound: {
      target: 2000000,
      raised: 2000000,
      valuation: 10000000,
      status: 'closed',
      leadInvestor: 'Nexus CleanTech Ventures',
      termSheetNotes: '$2.0M Seed lead with board seat for Kavita Patel.'
    },
    solutionTasks: [
      { id: 'st-1', title: 'Firmware testing on ESP32 smart meter bridges', completed: true },
      { id: 'st-2', title: 'Deploy Neon database schema for localized energy ledger', completed: true },
      { id: 'st-3', title: 'Launch beta testing with 50 pilot residential homes', completed: false }
    ],
    qrCode: '',
    createdAt: new Date(Date.now() - 86400000 * 12).toISOString()
  },
  {
    id: 'idea-seed-2',
    title: 'MedVoice AI: Ambient Clinical Note Canonicalizer',
    problem: 'Doctors spend 3+ hours every night typing clinical administrative documentation instead of caring for patients.',
    solution: 'Hands-free ambient voice listener that extracts patient symptoms, meds, and ICD-10 codes directly into structured canonical medical workflows.',
    category: 'HealthTech',
    stage: 'ai_prototyping',
    upvotes: 38,
    voters: ['user_dr_thorne', 'user_sofia'],
    delegate: ECOSYSTEM_DELEGATES[3], // Sofia Valenti (Prototyper)
    aiAnalysis: {
      viabilityScore: 91,
      marketSizeAssessment: '$18B Healthcare documentation and EHR transcription market.',
      competitiveMoat: 'Sub-second real-time voice canonicalization with on-device Chrome Nano encryption.',
      criticalRisks: ['HIPAA compliance certification', 'Acoustic background noise in emergency rooms'],
      judgeRecommendations: 'Queue immediately for prototype testing with community healthcare clinics.',
      suggestedMilestones: ['Prototype ambient speech parser', 'EHR FHIR API integration', 'Clinical pilot']
    },
    judgeEvaluation: {
      judgeName: 'Elena Rostova',
      score: 9.1,
      verdict: 'Approved for Crowdsourced Pilot',
      notes: 'Clear ROI: saves 15 hours per doctor per week.'
    },
    crowdfunding: {
      target: 35000,
      raised: 42000,
      backers: 184,
      status: 'funded',
      deadline: '2026-10-30'
    },
    thinkTank: {
      strategicPivot: 'Target independent outpatient clinics first before large hospital networks.',
      targetPersonas: ['Family Practice Physicians', 'Pediatricians', 'Urgent Care Doctors'],
      technicalBreakthroughs: ['Multi-speaker diarization for doctor vs patient audio', 'Direct FHIR JSON generation'],
      businessModel: '$199/month per doctor SaaS with unlimited clinical transcriptions',
      prototypingGuidelines: 'Build 1-tap recording widget with medical entity pill tags.'
    },
    prototype: {
      architectureSummary: 'Zero-latency Web Speech processor feeding structured clinical entity parser.',
      techStack: ['React 19', 'Gemini 1.5 Flash', 'Neon PostgreSQL', 'Web Audio API'],
      coreUserFlow: 'Doctor presses Record -> Ambient consultation captures -> AI creates SOAP note -> Doctor taps Sign',
      wireframeComponents: ['Audio Waveform Drawer', 'SOAP Note Canonicalizer', 'EHR Export Modal'],
      apiEndpoints: ['POST /api/voice/transcribe', 'POST /api/soap/generate', 'POST /api/fhir/export']
    },
    partnerPresentation: {
      partnerName: 'Allied Physicians Network',
      status: 'In Review',
      endorsementScore: 90,
      notes: 'Express interest in 20-clinic trial following prototype demo.'
    },
    vcRound: {
      target: 1500000,
      raised: 450000,
      valuation: 7500000,
      status: 'in_progress',
      leadInvestor: 'Ascend Health Capital',
      termSheetNotes: 'Preliminary term sheet offered for $1.5M Seed.'
    },
    solutionTasks: [],
    qrCode: '',
    createdAt: new Date(Date.now() - 86400000 * 8).toISOString()
  },
  {
    id: 'idea-seed-3',
    title: 'ZeroWaste Food Rescue & Instant QR Logistics',
    problem: 'Supermarkets discard tons of edible surplus food daily because logistics for charitable pick-ups are too fragmented.',
    solution: 'Automated QR barcode scanning at grocery checkout that triggers instant crowd-courier delivery requests to nearby food pantries.',
    category: 'Social Good',
    stage: 'workflow_queue',
    upvotes: 31,
    voters: ['user_marcus', 'guest_12'],
    delegate: ECOSYSTEM_DELEGATES[0], // Elena Rostova (Judge)
    aiAnalysis: {
      viabilityScore: 89,
      marketSizeAssessment: '$9B sustainable food recovery and waste compliance ecosystem.',
      competitiveMoat: 'Frictionless QR inventory ingestion: takes store employees less than 2 seconds.',
      criticalRisks: ['Cold-chain food safety compliance', 'Volunteer driver reliability'],
      judgeRecommendations: 'High social impact with clear municipal tax incentive incentives.',
      suggestedMilestones: ['Complete Judge audit', 'Launch $25k crowd campaign', 'Partner with regional food bank']
    },
    judgeEvaluation: {
      judgeName: 'Elena Rostova',
      score: 8.8,
      verdict: 'In Queue for Final Crowdfund Campaign Greenlight',
      notes: 'Reviewing volunteer liability waivers and tax receipt automation.'
    },
    crowdfunding: {
      target: 25000,
      raised: 0,
      backers: 0,
      status: 'draft',
      deadline: '2026-11-15'
    },
    thinkTank: null,
    prototype: null,
    partnerPresentation: null,
    vcRound: { target: 800000, raised: 0, valuation: 4000000, status: 'preparing' },
    solutionTasks: [],
    qrCode: '',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: 'idea-seed-4',
    title: 'ChainProof: AI Autonomous Contract Verification',
    problem: 'Smart contracts and multi-party trade agreements suffer critical zero-day bugs costing enterprises billions.',
    solution: 'Formal verification agent combining symbolic math and Gemini reasoning to certify contract soundness in minutes.',
    category: 'FinTech',
    stage: 'voting',
    upvotes: 27,
    voters: ['user_elena'],
    delegate: ECOSYSTEM_DELEGATES[7], // Contributor
    aiAnalysis: null,
    judgeEvaluation: null,
    crowdfunding: { target: 30000, raised: 0, backers: 0, status: 'draft' },
    thinkTank: null,
    prototype: null,
    partnerPresentation: null,
    vcRound: { target: 2000000, raised: 0, valuation: 9000000, status: 'preparing' },
    solutionTasks: [],
    qrCode: '',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'idea-seed-5',
    title: 'AquaSensor: Solar Nanofilter Water Purifier',
    problem: 'Developing rural communities lack access to reliable, chemical-free testing and filtration for potable drinking water.',
    solution: 'Low-cost solar-powered UV & graphene nanofilter with QR water-quality certification stamps for local water kiosks.',
    category: 'GreenTech',
    stage: 'built_solution',
    upvotes: 55,
    voters: ['user_elena', 'user_marcus', 'user_dr_thorne', 'user_sofia', 'user_kavita'],
    delegate: ECOSYSTEM_DELEGATES[6], // Leo Takahashi (Execution)
    aiAnalysis: {
      viabilityScore: 96,
      marketSizeAssessment: '$45B Global clean water and filtration infrastructure sector.',
      competitiveMoat: 'Passive solar graphene matrix requiring zero consumable replacement filters.',
      criticalRisks: ['Initial tooling manufacturing cost', 'Local distribution logistics'],
      judgeRecommendations: 'Top priority for execution. High humanitarian and economic return.',
      suggestedMilestones: ['Lab water purity certification', 'Ship 100 pilot units', 'Scale manufacturing']
    },
    judgeEvaluation: {
      judgeName: 'Elena Rostova',
      score: 9.8,
      verdict: 'Highest Rated Idea in Ecosystem',
      notes: 'Exceptional test results from initial water kiosk prototypes.'
    },
    crowdfunding: {
      target: 40000,
      raised: 72000,
      backers: 420,
      status: 'funded',
      deadline: '2026-09-30'
    },
    thinkTank: {
      strategicPivot: 'Standardize cartridge housing on universal 2-inch pipe fixtures.',
      targetPersonas: ['Community Water Operators', 'Disaster Relief Organizations'],
      technicalBreakthroughs: ['Graphene oxide laser-induced pores', 'Solar thermal backwash clean cycle'],
      businessModel: 'Direct kiosk hardware sales + clean water carbon/health offset credits',
      prototypingGuidelines: 'Build ruggedized injection mold casing with integrated QR stamp printer.'
    },
    prototype: {
      architectureSummary: 'Solar telemetry controller with dynamic flow meter and QR verification display.',
      techStack: ['Embedded C', 'React 19', 'Neon Database', 'QR Barcode Engine'],
      coreUserFlow: 'Water flows through filter -> Sensor verifies TDS < 50ppm -> QR verification code generated on OLED',
      wireframeComponents: ['Purity HUD', 'Filter Health Indicator', 'Dispense Trigger'],
      apiEndpoints: ['POST /api/water/telemetry', 'GET /api/purity/verify']
    },
    partnerPresentation: {
      partnerName: 'Global Water Trust & UNICEF Regional',
      status: 'Deployment Partner Agreement Signed',
      endorsementScore: 98,
      notes: 'Committing to 250 school installations in Q1.'
    },
    vcRound: {
      target: 2500000,
      raised: 2500000,
      valuation: 12000000,
      status: 'closed',
      leadInvestor: 'Impact Horizon Capital',
      termSheetNotes: 'Over-subscribed Series Seed round closed.'
    },
    solutionTasks: [
      { id: 'aq-1', title: 'Complete ISO-14001 water purity validation tests', completed: true },
      { id: 'aq-2', title: 'Fabricate first 50 production graphene filter cores', completed: true },
      { id: 'aq-3', title: 'Deploy first 10 kiosks with live QR verification dashboards', completed: true },
      { id: 'aq-4', title: 'Finalize logistics shipping route for 250 school installations', completed: false }
    ],
    qrCode: '',
    createdAt: new Date(Date.now() - 86400000 * 20).toISOString()
  }
];

/**
 * Fetch ideas from Neon Postgres with fallback to seed data
 */
export async function getIdeas(userId = 'guest') {
  try {
    const neonIdeas = await fetchIdeasFromNeon(userId);
    if (neonIdeas && neonIdeas.length > 0) {
      return neonIdeas;
    }
  } catch (err) {
    console.warn('Neon ideas fetch error, bootstrapping with seed ideas:', err);
  }

  // If database is empty, seed it with initial ideas so the user has immediate rich data
  for (const seed of SEED_IDEAS) {
    try {
      await saveIdeaToNeon(seed, userId);
    } catch (e) {}
  }
  return SEED_IDEAS;
}

/**
 * Create a new idea in the Ideation Hub
 */
export async function createIdea(data, userId = 'guest') {
  const newIdea = {
    id: `idea-${Date.now()}`,
    userId,
    title: data.title.trim(),
    problem: data.problem ? data.problem.trim() : '',
    solution: data.solution ? data.solution.trim() : '',
    category: data.category || 'General',
    stage: 'ideation',
    upvotes: 1,
    voters: [userId],
    delegate: data.delegate || {
      name: 'You (Ecosystem Contributor)',
      role: 'Idea Proposer',
      avatar: '💡',
      email: 'you@auratask.io'
    },
    aiAnalysis: null,
    judgeEvaluation: null,
    crowdfunding: {
      target: data.targetFunding || 25000,
      raised: 0,
      backers: 0,
      status: 'draft',
      deadline: ''
    },
    thinkTank: null,
    prototype: null,
    partnerPresentation: null,
    vcRound: {
      target: 1500000,
      raised: 0,
      valuation: 7500000,
      status: 'preparing'
    },
    solutionTasks: [],
    qrCode: '',
    createdAt: new Date().toISOString()
  };

  await saveIdeaToNeon(newIdea, userId);
  return newIdea;
}

/**
 * Ecosystem Upvoting
 */
export async function upvoteIdea(idea, userId = 'guest') {
  const voters = Array.isArray(idea.voters) ? [...idea.voters] : [];
  const alreadyVoted = voters.includes(userId);

  const updatedVoters = alreadyVoted 
    ? voters.filter(id => id !== userId)
    : [...voters, userId];

  const updatedUpvotes = alreadyVoted 
    ? Math.max(0, (idea.upvotes || 1) - 1)
    : (idea.upvotes || 0) + 1;

  // If votes cross threshold (e.g. 5 votes), advance stage to voting
  let nextStage = idea.stage;
  if (idea.stage === 'ideation' && updatedUpvotes >= 2) {
    nextStage = 'voting';
  }

  const updatedIdea = {
    ...idea,
    upvotes: updatedUpvotes,
    voters: updatedVoters,
    stage: nextStage
  };

  await saveIdeaToNeon(updatedIdea, userId);
  return updatedIdea;
}

/**
 * Stage 3: Trigger automated Gemini AI Analysis
 */
export async function runAIAnalysis(idea, userId = 'guest') {
  const analysis = await analyzeIdeaWithGemini(idea);
  const updatedIdea = {
    ...idea,
    aiAnalysis: analysis,
    stage: 'ai_analysis',
    delegate: recommendDelegateForStage('ai_analysis')
  };

  await saveIdeaToNeon(updatedIdea, userId);
  return updatedIdea;
}

/**
 * Stage 4: Advance Top 4-5 ideas into the Workflow Queue for Power User Judges
 */
export async function advanceToJudgeQueue(idea, userId = 'guest') {
  const judgeDelegate = recommendDelegateForStage('workflow_queue');
  const updatedIdea = {
    ...idea,
    stage: 'workflow_queue',
    delegate: judgeDelegate,
    judgeEvaluation: idea.judgeEvaluation || {
      judgeName: judgeDelegate.name,
      score: 8.9,
      verdict: 'Queued for Final Opportunity Scoping & Crowdfunding Campaign',
      notes: 'Initial evaluation indicates high technical feasibility and ecosystem synergy.'
    }
  };

  await saveIdeaToNeon(updatedIdea, userId);
  return updatedIdea;
}

/**
 * Stage 5: Publish to Crowdsourced Funding Campaign
 */
export async function publishCrowdfunding(idea, targetGoal = 25000, userId = 'guest') {
  const fundingDelegate = recommendDelegateForStage('crowdfunding');
  const updatedIdea = {
    ...idea,
    stage: 'crowdfunding',
    delegate: fundingDelegate,
    crowdfunding: {
      target: targetGoal,
      raised: idea.crowdfunding?.raised || 0,
      backers: idea.crowdfunding?.backers || 0,
      status: 'active',
      deadline: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0]
    }
  };

  await saveIdeaToNeon(updatedIdea, userId);
  return updatedIdea;
}

/**
 * Pledge funds to Crowdsource Campaign
 */
export async function pledgeToCampaign(idea, amount = 250, backerName = 'Community Backer', userId = 'guest') {
  const current = idea.crowdfunding || { target: 25000, raised: 0, backers: 0 };
  const newRaised = current.raised + Number(amount);
  const newBackers = current.backers + 1;
  const isGoalReached = newRaised >= current.target;

  const updatedIdea = {
    ...idea,
    crowdfunding: {
      ...current,
      raised: newRaised,
      backers: newBackers,
      status: isGoalReached ? 'funded' : 'active'
    }
  };

  // If goal reached, can automatically advance to Think-Tank or stay funded
  await saveIdeaToNeon(updatedIdea, userId);
  return updatedIdea;
}

/**
 * Stage 6: Convene Think-Tank Group for Ideation & Refinement
 */
export async function advanceToThinkTank(idea, userId = 'guest') {
  const thinkTankDelegate = recommendDelegateForStage('think_tank');
  const synthesis = await generateThinkTankSynthesis(idea);

  const updatedIdea = {
    ...idea,
    stage: 'think_tank',
    delegate: thinkTankDelegate,
    thinkTank: synthesis
  };

  await saveIdeaToNeon(updatedIdea, userId);
  return updatedIdea;
}

/**
 * Stage 7: AI Prototyping (Gemini polishes idea into prototype specs)
 */
export async function advanceToAIPrototyping(idea, userId = 'guest') {
  const protoDelegate = recommendDelegateForStage('ai_prototyping');
  const prototypeBlueprint = await generateAIPrototypeBlueprint(idea);

  const updatedIdea = {
    ...idea,
    stage: 'ai_prototyping',
    delegate: protoDelegate,
    prototype: prototypeBlueprint
  };

  await saveIdeaToNeon(updatedIdea, userId);
  return updatedIdea;
}

/**
 * Stage 8: Present Prototype to Crowdsourcing Ecosystem Partners
 */
export async function advanceToPartnerPresentation(idea, partnerName = 'Google Cloud & Open Innovation Labs', userId = 'guest') {
  const partnerDelegate = recommendDelegateForStage('partner_presentation');

  const updatedIdea = {
    ...idea,
    stage: 'partner_presentation',
    delegate: partnerDelegate,
    partnerPresentation: {
      partnerName,
      status: 'LOI Signed & Strategic Endorsement',
      endorsementScore: 94,
      notes: 'Partner commits to cloud credits, API access, and channel co-marketing.'
    }
  };

  await saveIdeaToNeon(updatedIdea, userId);
  return updatedIdea;
}

/**
 * Stage 9: Venture Capitalist Investment Rounds
 */
export async function advanceToVCInvestment(idea, targetRound = '$1,500,000 Seed', valuation = '$7,500,000', userId = 'guest') {
  const vcDelegate = recommendDelegateForStage('vc_investment');
  const vcAnalysis = await generateVCPitchAnalysis(idea);

  const updatedIdea = {
    ...idea,
    stage: 'vc_investment',
    delegate: vcDelegate,
    vcRound: {
      target: 1500000,
      raised: 1500000,
      valuation: 7500000,
      status: 'closed',
      leadInvestor: 'Nexus Seed Syndicate',
      termSheetNotes: `${targetRound} round finalized at ${valuation} valuation with syndicate participation.`,
      analysis: vcAnalysis
    }
  };

  await saveIdeaToNeon(updatedIdea, userId);
  return updatedIdea;
}

/**
 * Stage 10: Build Real Solutions (Generates live canonical execution tasks in Neon Database!)
 */
export async function graduateToRealSolution(idea, userId = 'guest') {
  const executionDelegate = recommendDelegateForStage('built_solution');

  // Concrete real-solution execution tasks generated for this project
  const solutionTasks = [
    {
      id: `task-sol-${Date.now()}-1`,
      title: `[${idea.title}] Setup Production Cloud Infrastructure & Neon DB`,
      completed: true
    },
    {
      id: `task-sol-${Date.now()}-2`,
      title: `[${idea.title}] Implement Core MVP Workflow & API Integrations`,
      completed: false
    },
    {
      id: `task-sol-${Date.now()}-3`,
      title: `[${idea.title}] Conduct Security Audit & QR Barcode Verification`,
      completed: false
    },
    {
      id: `task-sol-${Date.now()}-4`,
      title: `[${idea.title}] Launch Public Beta Release to Backers & Ecosystem`,
      completed: false
    }
  ];

  const updatedIdea = {
    ...idea,
    stage: 'built_solution',
    delegate: executionDelegate,
    solutionTasks
  };

  // 1. Save updated idea to Neon
  await saveIdeaToNeon(updatedIdea, userId);

  // 2. DISPATCH INTO CANONICAL NEON TASKS TABLE
  // This connects the Ideation Hub vertical directly into the primary Tasks vertical!
  for (const st of solutionTasks) {
    try {
      const canonicalTask = {
        id: st.id,
        userId,
        title: st.title,
        note: `Origin Vertical: Ideation Hub\nIdea: ${idea.title}\nCategory: ${idea.category}\nDelegate: ${executionDelegate.name} (${executionDelegate.role})\nTarget Milestone: Real Solution Execution`,
        completed: st.completed,
        dueDate: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
        steps: [
          { id: `step-${st.id}-1`, title: 'Review technical requirements and architecture blueprint', completed: true },
          { id: `step-${st.id}-2`, title: 'Coordinate with ecosystem delegates and partners', completed: false },
          { id: `step-${st.id}-3`, title: 'Execute code delivery and deploy verification test', completed: false }
        ],
        createdAt: new Date().toISOString()
      };
      await saveTaskToNeon(canonicalTask, userId);
    } catch (e) {
      console.warn('Failed to dispatch solution task to Neon tasks:', e);
    }
  }

  return updatedIdea;
}

/**
 * Reassign Delegate (Ecosystem of Shared Responsibilities)
 */
export async function reassignIdeaDelegate(idea, newDelegate, userId = 'guest') {
  const updatedIdea = {
    ...idea,
    delegate: newDelegate
  };
  await saveIdeaToNeon(updatedIdea, userId);
  return updatedIdea;
}

/**
 * Delete idea
 */
export async function deleteIdea(ideaId) {
  return await deleteIdeaFromNeon(ideaId);
}
