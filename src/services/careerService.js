import { generateFreeLLM } from './geminiService.js';
import { saveTaskToNeon } from './neonService.js';

/**
 * Grill-Me Career Interview Stages & Questions
 */
export const GRILL_QUESTIONS = [
  {
    id: 'role_experience',
    title: 'Current Role & Past Experience',
    question: "To map your career trajectory, what is your current or most recent role, and what are your core day-to-day responsibilities?",
    placeholder: "e.g., Senior Full-Stack Engineer leading web apps and cloud migrations...",
    quickChips: [
      "Software Engineer / Architect",
      "Product / Program Manager",
      "Data Scientist / AI Engineer",
      "DevOps / Cloud Specialist",
      "Engineering Team Lead"
    ]
  },
  {
    id: 'projects_accomplishments',
    title: 'Key Projects & Accomplishments',
    question: "Tell me about 1 or 2 high-impact projects or accomplishments you're proud of. What measurable wins or deliverables did you achieve?",
    placeholder: "e.g., Reduced latency by 40%, shipped new payment gateway for 500k users, led team of 5...",
    quickChips: [
      "Shipped 0-to-1 core product",
      "Scaled architecture to 1M+ MAU",
      "Reduced infrastructure cost by 35%",
      "Led cross-functional team revamp"
    ]
  },
  {
    id: 'education_academics',
    title: 'Academic Foundation & Education',
    question: "What is your academic background, degree, or formal foundation of study?",
    placeholder: "e.g., B.S. in Computer Science / Information Systems, Bootcamp graduate, Self-taught...",
    quickChips: [
      "B.S. in Computer Science",
      "Engineering / STEM Degree",
      "Business / Management / MBA",
      "Self-Taught / Intensive Bootcamp"
    ]
  },
  {
    id: 'trainings_certifications',
    title: 'Trainings, Certifications & Learning',
    question: "What specialized trainings, licenses, cloud certifications, or specialized courses have you completed or are pursuing?",
    placeholder: "e.g., AWS Solutions Architect, GCP Data Engineer, PMP, System Design, AI/ML Bootcamp...",
    quickChips: [
      "AWS / GCP Cloud Certified",
      "Kubernetes & DevOps Certified",
      "Deep Learning / Generative AI Specialization",
      "Scrum / Agile / PMP Certification"
    ]
  },
  {
    id: 'skills_domain',
    title: 'Domain Expertise & Core Superpowers',
    question: "What are your strongest technical or domain superpowers, tools, and expertise? What do peers come to you for?",
    placeholder: "e.g., Distributed systems, Postgres optimization, React performance, technical mentoring...",
    quickChips: [
      "Cloud Architecture & Distributed Systems",
      "High-Performance Frontend & React",
      "Database Optimization & Data Pipelines",
      "System Design & Team Mentorship"
    ]
  },
  {
    id: 'timeline_years',
    title: 'Prediction Horizon & Planning Years',
    question: "How many future years should AI predict, plan, and provide your career roadmap for?",
    placeholder: "Select or type years (e.g. 1, 2, 3, or 5 years)...",
    quickChips: [
      "1 Year (2 Milestones, 12 Months)",
      "2 Years (4 Milestones, 24 Months)",
      "3 Years (6 Milestones, 36 Months)",
      "5 Years (10 Milestones, 60 Months)"
    ]
  }
];

/**
 * Extract numerical years from user response
 */
export function parsePlanningYears(text) {
  const match = (text || '').match(/(\d+)/);
  if (match) {
    const num = parseInt(match[1], 10);
    if (num >= 1 && num <= 10) return num;
  }
  if (text.toLowerCase().includes('one')) return 1;
  if (text.toLowerCase().includes('two')) return 2;
  if (text.toLowerCase().includes('three')) return 3;
  if (text.toLowerCase().includes('four')) return 4;
  if (text.toLowerCase().includes('five')) return 5;
  return 3; // Default to 3 years
}

/**
 * Generate 3 Unique Destinations using Free Gemini LLM
 */
export async function generateCareerDestinations(profile) {
  const years = profile.years || 3;
  const prompt = `You are an elite executive career strategist. Analyze this candidate's profile:
- Role & Experience: ${profile.role_experience || 'Software Engineer'}
- Key Projects & Wins: ${profile.projects_accomplishments || 'Built scalable systems'}
- Academic Background: ${profile.education_academics || 'Computer Science / Engineering'}
- Trainings & Certifications: ${profile.trainings_certifications || 'Cloud & Architecture'}
- Core Skills & Domain: ${profile.skills_domain || 'Full-stack & distributed databases'}
- Target Planning Horizon: ${years} Years

Internally compare their strengths, leverage points, and growth vectors.
Provide exactly 3 UNIQUE, DISTINCT career destinations for ${years} years from now.
Destination 1: Deep Technical Authority / Principal Fellow Track
Destination 2: Strategic Engineering Leadership / Director / Executive Track
Destination 3: Innovation / Specialized Venture / High-Impact Consultant / Founder Track

Format as strict JSON array with 3 objects, no extra commentary or markdown:
[
  {
    "id": "dest-1",
    "title": "Principal Architect & System Fellow",
    "track": "Technical Authority",
    "tagline": "Drive enterprise technical vision and solve tier-1 distributed challenges.",
    "whyFit": "Leverages your deep hands-on background and project wins in scaling.",
    "strategicFocus": "System scalability, cross-team RFC governance, patent/IP generation.",
    "horizonYears": ${years}
  },
  {
    "id": "dest-2",
    "title": "Director of Engineering & Product Platforms",
    "track": "Strategic Leadership",
    "tagline": "Build high-velocity engineering organizations and align tech with business revenue.",
    "whyFit": "Capitalizes on your project leadership and cross-functional communication.",
    "strategicFocus": "People development, operational budgets, tech strategy.",
    "horizonYears": ${years}
  },
  {
    "id": "dest-3",
    "title": "Founding CTO / High-Impact Technical Consultant",
    "track": "Innovation & Venture",
    "tagline": "Architect 0-to-1 ventures and provide specialized advisory to high-growth teams.",
    "whyFit": "Combines your broad domain competencies with execution velocity.",
    "strategicFocus": "Product-market fit, rapid MVPs, investor/client relations.",
    "horizonYears": ${years}
  }
]`;

  try {
    const raw = await generateFreeLLM(prompt);
    if (raw) {
      // Find JSON array in output
      const jsonStart = raw.indexOf('[');
      const jsonEnd = raw.lastIndexOf(']');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const jsonStr = raw.substring(jsonStart, jsonEnd + 1);
        const parsed = JSON.parse(jsonStr);
        if (Array.isArray(parsed) && parsed.length >= 3) {
          return parsed.slice(0, 3);
        }
      }
    }
  } catch (err) {
    console.warn('Free LLM destination generation notice, using curated fallback:', err);
  }

  // Curated Fallback Destinations customized with user profile
  const roleName = profile.role_experience ? profile.role_experience.split(' ')[0] : 'Technical';
  return [
    {
      id: 'dest-1',
      title: `Principal ${roleName} Architect & Fellow`,
      track: 'Technical Authority Track',
      tagline: `Become the definitive authority in your organization for complex systems and technical strategy over ${years} years.`,
      whyFit: `Capitalizes on your proven execution in ${profile.skills_domain || 'core technical execution'} and project accomplishments.`,
      strategicFocus: 'Core architecture, cross-team technical governance, high-scale engineering.',
      horizonYears: years
    },
    {
      id: 'dest-2',
      title: `Director of Engineering & Organizational Lead`,
      track: 'Strategic Leadership Track',
      tagline: `Scale engineering teams, lead multi-disciplinary initiatives, and bridge technical vision with business impact.`,
      whyFit: `Builds upon your project delivery track record and continuous professional training.`,
      strategicFocus: 'Engineering leadership, organizational velocity, strategic hiring & culture.',
      horizonYears: years
    },
    {
      id: 'dest-3',
      title: `Founding Tech Lead / High-Impact Strategic Consultant`,
      track: 'Innovation & Venture Track',
      tagline: `Spearhead 0-to-1 disruptive innovations or advise high-growth enterprises on mission-critical initiatives.`,
      whyFit: `Leverages your versatile background in ${profile.education_academics || 'applied engineering'} and self-directed problem solving.`,
      strategicFocus: 'Rapid innovation, client engagement, architectural advisory, venture acceleration.',
      horizonYears: years
    }
  ];
}

/**
 * Generate 6-Month Milestone Tasks with 6 Monthly Sub-Tasks each
 * Formula: for N years -> 2*N tasks. Under each task -> 6 monthly subtasks.
 */
export async function generateRoadmapTasks(destination, profile, years) {
  const totalTasksCount = years * 2; // e.g. 3 years -> 6 tasks
  const today = new Date();

  const prompt = `You are an elite career development coach.
Candidate is embarking on a ${years}-year journey toward:
Destination: "${destination.title}" (${destination.track})
Summary: "${destination.tagline}"

Profile background:
- Role: ${profile.role_experience}
- Skills: ${profile.skills_domain}
- Horizon: ${years} years (${totalTasksCount} six-month half-year periods).

Generate exactly ${totalTasksCount} sequential six-month milestone phases (H1 to H${totalTasksCount}).
For EACH 6-month milestone phase, you MUST provide:
1. phaseTitle: A concise title for this 6-month period
2. objective: A 1-2 sentence focus summary
3. monthlySubtasks: An array of EXACTLY 6 concrete monthly subtasks (one actionable target per month).

Return STRICT JSON array of ${totalTasksCount} items, without markdown fences:
[
  {
    "phaseIndex": 1,
    "phaseName": "H1 (Months 1-6): Technical Foundation & Gap Closure",
    "objective": "Deepen mastery in critical domain areas and establish baseline visibility.",
    "monthlySubtasks": [
      "Month 1: Audit current technical debt and formulate personal learning agenda",
      "Month 2: Complete advanced certification or deep-dive in core architecture",
      "Month 3: Deliver a high-visibility refactor or optimization project",
      "Month 4: Publish internal technical RFC or presentation to peers",
      "Month 5: Establish mentorship relationships with senior architects",
      "Month 6: Review H1 metrics, measure impact, and set H2 targets"
    ]
  }
]`;

  let phases = null;

  try {
    const raw = await generateFreeLLM(prompt);
    if (raw) {
      const jsonStart = raw.indexOf('[');
      const jsonEnd = raw.lastIndexOf(']');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const jsonStr = raw.substring(jsonStart, jsonEnd + 1);
        const parsed = JSON.parse(jsonStr);
        if (Array.isArray(parsed) && parsed.length >= totalTasksCount) {
          phases = parsed.slice(0, totalTasksCount);
        }
      }
    }
  } catch (err) {
    console.warn('Free LLM roadmap tasks generation notice, using deterministic blueprint:', err);
  }

  // Deterministic Blueprint Fallback if LLM output was partial
  if (!phases) {
    phases = [];
    const phaseNames = [
      'Foundational Mastery & High-Impact Delivery',
      'Architecture Ownership & Cross-Team Influence',
      'Advanced Domain Authority & Strategic RFCs',
      'Organizational Scaling & Mentorship Leadership',
      'Industry Benchmarking & Executive Alignment',
      'Capstone Transition to Target Destination',
      'Enterprise Innovation & Thought Leadership',
      'Ecosystem Governance & Organizational Strategy',
      'Venture Acceleration & Long-Term Scaling',
      'Industry Fellow & Legacy Technical Direction'
    ];

    for (let i = 0; i < totalTasksCount; i++) {
      const startM = i * 6 + 1;
      const endM = (i + 1) * 6;
      const phaseName = phaseNames[i] || `Strategic Phase ${i + 1}`;

      phases.push({
        phaseIndex: i + 1,
        phaseName: `H${i + 1} (Months ${startM}-${endM}): ${phaseName}`,
        objective: `Focus on ${destination.track} deliverables, scaling competencies for ${destination.title}.`,
        monthlySubtasks: [
          `Month ${startM}: Define key performance metrics and initiate core deliverable`,
          `Month ${startM + 1}: Deep-dive training and complete targeted milestone`,
          `Month ${startM + 2}: Ship primary implementation and solicit senior feedback`,
          `Month ${startM + 3}: Expand cross-functional impact and peer review`,
          `Month ${startM + 4}: Document learnings and mentor team members`,
          `Month ${endM}: Conduct H${i + 1} capstone retrospective and transition planning`
        ]
      });
    }
  }

  // Convert phases into Neon task objects
  const createdTasks = phases.map((phase, idx) => {
    // Calculate dueDate: today + (idx + 1) * 6 months
    const targetDate = new Date(today);
    targetDate.setMonth(today.getMonth() + (idx + 1) * 6);
    const dueDateStr = targetDate.toISOString().split('T')[0];

    const subtasks = (phase.monthlySubtasks || []).map((sub, sIdx) => ({
      id: `step-m${idx + 1}-${sIdx + 1}-${Date.now()}`,
      title: sub,
      completed: false
    }));

    return {
      id: `career-task-h${idx + 1}-${Date.now()}`,
      title: phase.phaseName || `H${idx + 1}: Milestone Phase`,
      note: `Target Destination: ${destination.title}\nTrack: ${destination.track}\n\nObjective: ${phase.objective}\nTimeline: Months ${idx * 6 + 1} to ${(idx + 1) * 6}`,
      completed: false,
      dueDate: dueDateStr,
      steps: subtasks,
      createdAt: new Date().toISOString()
    };
  });

  return createdTasks;
}

/**
 * Save all generated Career Roadmap tasks to Neon Database
 */
export async function saveRoadmapTasksToNeon(tasks, userId = 'guest') {
  const results = [];
  for (const task of tasks) {
    try {
      await saveTaskToNeon(task, userId);
      results.push({ id: task.id, success: true });
    } catch (err) {
      console.error(`Failed to save career task ${task.id} to Neon:`, err);
      results.push({ id: task.id, success: false, error: err });
    }
  }
  return results;
}
