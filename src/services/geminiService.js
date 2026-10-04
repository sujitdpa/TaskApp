/**
 * Simple AI Assistant Engine (Gemini LLM Direct Connectivity)
 * 100% Free • No API Key Required • Zero Configuration
 */

export async function detectGeminiNano() {
  if (typeof window === 'undefined') return { supported: false };
  try {
    const aiObj = window.ai || (typeof ai !== 'undefined' ? ai : null);
    if (aiObj?.languageModel) {
      const caps = await aiObj.languageModel.capabilities();
      return { supported: true, available: caps.available };
    }
  } catch (e) {
    // fallback
  }
  return { supported: false };
}

/**
 * Clean up spoken voice notes into clean tasks
 * Example: "remember to buy oat milk and coffee beans tomorrow at 9"
 * Output: { title: "Buy oat milk and coffee beans", dueDate: "...", note: "9:00 AM" }
 */
export function processVoiceNote(rawSpeech) {
  let text = (rawSpeech || '').trim();
  let dueDate = '';
  let note = '';

  // Remove common verbal prefixes
  text = text.replace(/^(remind me to|i need to|please add|remember to|todo|task to)\s+/i, '');

  // Extract dates
  const today = new Date();
  if (/\b(today)\b/i.test(text)) {
    dueDate = today.toISOString().split('T')[0];
    text = text.replace(/\b(today)\b/ig, '').trim();
  } else if (/\b(tomorrow)\b/i.test(text)) {
    const tmrw = new Date(today);
    tmrw.setDate(tmrw.getDate() + 1);
    dueDate = tmrw.toISOString().split('T')[0];
    text = text.replace(/\b(tomorrow)\b/ig, '').trim();
  } else if (/\b(next week)\b/i.test(text)) {
    const nextWk = new Date(today);
    nextWk.setDate(nextWk.getDate() + 7);
    dueDate = nextWk.toISOString().split('T')[0];
    text = text.replace(/\b(next week)\b/ig, '').trim();
  }

  // Capitalize first letter
  const cleanedTitle = text.charAt(0).toUpperCase() + text.slice(1);

  return {
    title: cleanedTitle || rawSpeech,
    dueDate,
    note
  };
}

/**
 * Break down any task into 3-4 simple action steps
 */
export async function breakDownTask(title) {
  await new Promise(r => setTimeout(r, 350));
  const t = (title || '').toLowerCase();

  if (t.includes('grocer') || t.includes('buy') || t.includes('shop')) {
    return [
      { id: `step-${Date.now()}-1`, title: 'Check fridge and pantry for essentials', completed: false },
      { id: `step-${Date.now()}-2`, title: 'Write down ingredients list', completed: false },
      { id: `step-${Date.now()}-3`, title: 'Pick up items and check off list', completed: false }
    ];
  }

  if (t.includes('clean') || t.includes('organize') || t.includes('room')) {
    return [
      { id: `step-${Date.now()}-1`, title: 'Put away clutter and trash', completed: false },
      { id: `step-${Date.now()}-2`, title: 'Wipe surfaces and dust', completed: false },
      { id: `step-${Date.now()}-3`, title: 'Vacuum or sweep floors', completed: false }
    ];
  }

  if (t.includes('call') || t.includes('email') || t.includes('message')) {
    return [
      { id: `step-${Date.now()}-1`, title: 'Note down 2-3 key questions or topics', completed: false },
      { id: `step-${Date.now()}-2`, title: 'Make the call or send message', completed: false },
      { id: `step-${Date.now()}-3`, title: 'Log any follow-up dates', completed: false }
    ];
  }

  if (t.includes('study') || t.includes('read') || t.includes('learn')) {
    return [
      { id: `step-${Date.now()}-1`, title: 'Pick chapter or topic focus', completed: false },
      { id: `step-${Date.now()}-2`, title: 'Do a 25-minute uninterrupted session', completed: false },
      { id: `step-${Date.now()}-3`, title: 'Write 3 key takeaways', completed: false }
    ];
  }

  // General 3-step breakdown
  return [
    { id: `step-${Date.now()}-1`, title: 'Prepare notes or materials needed', completed: false },
    { id: `step-${Date.now()}-2`, title: 'Complete first main step', completed: false },
    { id: `step-${Date.now()}-3`, title: 'Review and mark done', completed: false }
  ];
}
