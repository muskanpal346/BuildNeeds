
const roadmapTemplates = [
  {
    stage: 'Idea & Market Validation',
    duration: '1–2 weeks',
    tasks: [
      'Identify the main problem your startup solves.',
      'Define your ideal target customers.',
      'Research at least 5 competitors.',
      'Interview 10–15 potential customers.',
      'Identify your unique value proposition.',
    ],
  },
  {
    stage: 'Business Planning',
    duration: '1 week',
    tasks: [
      'Choose a suitable business model.',
      'Identify possible revenue streams.',
      'Estimate initial setup costs.',
      'Research your market size and demand.',
      'Define your pricing strategy.',
    ],
  },
  {
    stage: 'Product Development',
    duration: '2–6 weeks',
    tasks: [
      'List the essential MVP features.',
      'Choose the required technology stack.',
      'Create wireframes or product designs.',
      'Develop the first working prototype.',
      'Prepare a basic product demonstration.',
    ],
  },
  {
    stage: 'Testing & Improvement',
    duration: '1–2 weeks',
    tasks: [
      'Test all important product features.',
      'Invite potential users to try your product.',
      'Collect user feedback.',
      'Fix major bugs and usability issues.',
      'Improve the MVP based on feedback.',
    ],
  },
  {
    stage: 'Business & Launch Preparation',
    duration: '1–3 weeks',
    tasks: [
      'Check applicable business registrations.',
      'Review legal and compliance requirements.',
      'Prepare a marketing strategy.',
      'Identify required team members.',
      'Plan your launch budget.',
    ],
  },
  {
    stage: 'Go-to-Market & Growth',
    duration: '2–4 weeks',
    tasks: [
      'Prepare your product launch.',
      'Identify your first customers.',
      'Create a customer acquisition strategy.',
      'Track customer feedback and growth.',
      'Plan your next product improvements.',
    ],
  },
]

function getIdeaSpecificTasks(idea, users, problem) {
  const text = `${idea} ${users} ${problem}`.toLowerCase()

  if (/food|restaurant|delivery|cooking|meal/.test(text)) {
    return {
      validation: [
        'Interview potential customers about their food preferences.',
        'Research local restaurants and delivery competitors.',
      ],
      product: [
        'Create restaurant, menu and ordering features.',
        'Plan order tracking and delivery management.',
      ],
    }
  }

  if (/health|hospital|medical|doctor|patient|clinic/.test(text)) {
    return {
      validation: [
        'Interview patients and healthcare professionals.',
        'Research existing healthcare services and accessibility gaps.',
      ],
      product: [
        'Identify essential patient and healthcare provider features.',
        'Plan privacy, security and appropriate healthcare safeguards.',
      ],
    }
  }

  if (/education|student|learning|course|school|college/.test(text)) {
    return {
      validation: [
        'Interview students and educators about learning difficulties.',
        'Research existing learning platforms.',
      ],
      product: [
        'Build the essential learning and progress-tracking features.',
        'Prepare sample lessons or learning material.',
      ]
    }
  }

  if (/ecommerce|shopping|marketplace|store|product selling/.test(text)) {
    return {
      validation: [
        'Research customer shopping behaviour.',
        'Study competing online marketplaces.',
      ],
      product: [
        'Build product listing and search functionality.',
        'Plan cart, order and payment workflows.',
      ],
    }
  }

  if (/software|saas|app|platform|website|ai|artificial intelligence/.test(text)) {
    return {
      validation: [
        'Interview potential users about their software needs.',
        'Compare existing software solutions.',
      ],
      product: [
        'Identify the core software features.',
        'Build and test the main application workflow.',
      ],
    }
  }

  return {
    validation: [
      `Interview potential users: ${users}.`,
      `Validate whether customers experience this problem: ${problem}.`,
    ],
    product: [
      `Design an MVP focused on solving: ${problem}.`,
      'Build a simple prototype and test it with potential users.',
    ],
  }
}

export function generateRuleBasedRoadmap(profile) {
  const specific = getIdeaSpecificTasks(
    profile.idea,
    profile.users,
    profile.problem
  )

  return roadmapTemplates.map((stage, index) => {
    let tasks = [...stage.tasks]

    if (index === 0) {
      tasks = [...specific.validation, ...tasks]
    }

    if (index === 2) {
      tasks = [...specific.product, ...tasks]
    }

    return {
      id: `stage-${index + 1}`,
      stage: stage.stage,
      duration: stage.duration,
      tasks: tasks.map((task, taskIndex) => ({
        id: `task-${index + 1}-${taskIndex + 1}`,
        title: task,
        completed: false,
      })),
    }
  })
}
