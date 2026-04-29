export function suggestFollowUpDate(leadScore: string, lastActivity: Date): Date {
  const baseDays = {
    'High': 1,
    'Medium': 3,
    'Low': 7,
  };

  const days = baseDays[leadScore as keyof typeof baseDays] || 7;
  const suggestedDate = new Date(lastActivity);
  suggestedDate.setDate(suggestedDate.getDate() + days);

  return suggestedDate;
}

export function calculateAIScore(lead: {
  budget: number;
  status: string;
  followUpDate?: Date;
  lastActivityAt: Date;
}): {
  suggestedPriority: 'High' | 'Medium' | 'Low';
  urgency: 'critical' | 'high' | 'medium' | 'low';
  nextAction: string;
  suggestedFollowUp: Date;
} {
  let urgencyScore = 0;
  let nextAction = '';

  if (lead.budget > 20000000) urgencyScore += 3;
  else if (lead.budget > 10000000) urgencyScore += 2;
  else urgencyScore += 1;

  const now = new Date();
  const daysSinceActivity = Math.floor((now.getTime() - new Date(lead.lastActivityAt).getTime()) / (1000 * 60 * 60 * 24));

  if (daysSinceActivity > 7) urgencyScore += 3;
  else if (daysSinceActivity > 3) urgencyScore += 2;
  else urgencyScore += 1;

  if (lead.status === 'New') urgencyScore += 2;

  if (lead.followUpDate) {
    const followUpDays = Math.floor((now.getTime() - new Date(lead.followUpDate).getTime()) / (1000 * 60 * 60 * 24));
    if (followUpDays > 0) urgencyScore += 2;
  }

  let urgency: 'critical' | 'high' | 'medium' | 'low';
  let suggestedPriority: 'High' | 'Medium' | 'Low';
  let suggestedDays: number;

  if (urgencyScore >= 8) {
    urgency = 'critical';
    suggestedPriority = 'High';
    suggestedDays = 1;
    nextAction = 'Immediate follow-up required - High value lead with stale activity';
  } else if (urgencyScore >= 5) {
    urgency = 'high';
    suggestedPriority = 'High';
    suggestedDays = 2;
    nextAction = 'Priority follow-up - Schedule call within 48 hours';
  } else if (urgencyScore >= 3) {
    urgency = 'medium';
    suggestedPriority = 'Medium';
    suggestedDays = 3;
    nextAction = 'Regular follow-up - Send WhatsApp message';
  } else {
    urgency = 'low';
    suggestedPriority = 'Low';
    suggestedDays = 7;
    nextAction = 'Nurture lead - Send property updates weekly';
  }

  const suggestedFollowUp = new Date();
  suggestedFollowUp.setDate(suggestedFollowUp.getDate() + suggestedDays);

  return {
    suggestedPriority,
    urgency,
    nextAction,
    suggestedFollowUp,
  };
}

export function getAISuggestions(lead: any): {
  priority: string;
  urgency: string;
  nextAction: string;
  suggestedFollowUp: string;
} {
  const analysis = calculateAIScore({
    budget: lead.budget,
    status: lead.status,
    followUpDate: lead.followUpDate,
    lastActivityAt: lead.lastActivityAt,
  });

  return {
    priority: analysis.suggestedPriority,
    urgency: analysis.urgency,
    nextAction: analysis.nextAction,
    suggestedFollowUp: analysis.suggestedFollowUp.toLocaleDateString(),
  };
}