/**
 * The product's own ids of the 100 AI employees (the Neuronium product registry,
 * andre-kuzminykh/nr · registry/modules.json): element n → the function id the platform knows it by.
 * The bar of an AI employee opens the platform at it (`?employee=<id>`); its page lives at /ai-employees/<id>/.
 * Copied here because the site is built on its own, without the product repository.
 */
export const EMPLOYEE_IDS: readonly string[] = [
  'knowledge-management', // 1
  'note-taking', // 2
  'goals-management', // 3
  'task-management', // 4
  'process-management', // 5
  'project-management', // 6
  'product-management', // 7
  'calendar-management', // 8
  'communication-management', // 9
  'team-management', // 10
  'job-description', // 11
  'candidates-search', // 12
  'cv-screening', // 13
  'candidate-interview', // 14
  'employee-onboarding', // 15
  'employee-support', // 16
  'employee-schedule', // 17
  'employee-wellbeing', // 18
  'employee-development', // 19
  'performance-review', // 20
  'market-discovery', // 21
  'competitor-analysis', // 22
  'customer-discovery', // 23
  'product-positioning', // 24
  'business-model', // 25
  'brand-book', // 26
  'go-to-market-strategy', // 27
  'customer-journey-map', // 28
  'marketing-analytics', // 29
  'voice-of-customer', // 30
  'channels-analysis', // 31
  'content-plan', // 32
  'web-blog', // 33
  'text-generation', // 34
  'image-generation', // 35
  'video-generation', // 36
  'video-creation', // 37
  'auto-posting', // 38
  'comments-management', // 39
  'audience-insights', // 40
  'offers-product-catalog', // 41
  'audience-discovery', // 42
  'prospect-research', // 43
  'personalized-sequences', // 44
  'email-outreach', // 45
  'sales-conversations', // 46
  'lead-qualification', // 47
  'linkedin-outreach-assistant', // 48
  'meeting-scheduling', // 49
  'sales-analytics', // 50
  'faq-answers', // 51
  'email-support', // 52
  'web-support', // 53
  'messenger-support', // 54
  'ticket-management', // 55
  'classification', // 56
  'bug-reporting', // 57
  'feature-request', // 58
  'second-line-escalation', // 59
  'support-analysis', // 60
  'deep-research', // 61
  'business-analysis', // 62
  'prd', // 63
  'brd', // 64
  'trd', // 65
  'backlog-refinement', // 66
  'risk-analysis', // 67
  'data-analysis', // 68
  'analytical-report', // 69
  'decision-intelligence', // 70
  'creative-generation', // 71
  'design-system', // 72
  'presentation-creation', // 73
  'landing-page', // 74
  'user-flow', // 75
  'user-experience', // 76
  'user-interface', // 77
  'application-prototype', // 78
  'user-simulation', // 79
  'usability-analysis', // 80
  'codebase-analysis', // 81
  'frontend-development', // 82
  'backend-development', // 83
  'database-development', // 84
  'ai-development', // 85
  'integration-development', // 86
  'automated-testing', // 87
  'debugging', // 88
  'refactoring', // 89
  'code-review', // 90
  'access-management', // 91
  'infrastructure-engineering', // 92
  'platform-engineering', // 93
  'security-engineering', // 94
  'network-engineering', // 95
  'performance-engineering', // 96
  'ci-cd', // 97
  'backup-recovery', // 98
  'system-monitoring', // 99
  'incident-management', // 100
]

/** n (1–100) → the product id. */
export const employeeId = (n: number): string => EMPLOYEE_IDS[n - 1]

/** product id → n, or 0 when unknown. */
export const employeeByIdN = (id: string): number => EMPLOYEE_IDS.indexOf(id) + 1
