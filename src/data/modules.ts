import type { LearningModule } from '../types'

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'rights-intro',
    title: 'Know Your Rights: Introduction',
    description: 'Understanding your constitutional rights as a Kenyan woman',
    content: `
      As a Kenyan woman, you have fundamental rights protected by the Constitution:
      
      1. **Right to Equality**: Article 27 guarantees equality and freedom from discrimination
      2. **Right to Property**: Equal rights to inherit and own property
      3. **Political Rights**: Right to vote, participate in governance, and hold office
      4. **Protection from Violence**: Right to be free from all forms of violence
      
      These rights are yours, and no one can take them away. Knowledge is your first step to empowerment!
    `,
    duration: 5,
    xpReward: 100,
    category: 'rights',
    quiz: {
      passingScore: 2,
      questions: [
        {
          id: 'q1',
          question: 'Which article of the Kenyan Constitution guarantees equality?',
          options: ['Article 25', 'Article 27', 'Article 30', 'Article 35'],
          correctAnswer: 1
        },
        {
          id: 'q2',
          question: 'Do Kenyan women have equal rights to inherit property?',
          options: ['Yes, fully equal', 'No, limited rights', 'Only with permission', 'Depends on tribe'],
          correctAnswer: 0
        },
        {
          id: 'q3',
          question: 'What should you do if your rights are violated?',
          options: ['Stay silent', 'Report to authorities', 'Accept it', 'Ignore it'],
          correctAnswer: 1
        }
      ]
    }
  },
  {
    id: 'civic-participation',
    title: 'Civic Participation 101',
    description: 'Learn how to engage with your local government',
    content: `
      Your voice matters in governance! Here's how to participate:
      
      1. **Public Participation Forums**: County governments must involve citizens in decision-making
      2. **Petitions**: You can petition Parliament or County Assembly on any matter
      3. **Budget Process**: You have the right to participate in budget-making at county level
      4. **Contact Your Representative**: MPs and MCAs represent you - reach out to them!
      
      Remember: Democracy works when we all participate!
    `,
    duration: 5,
    xpReward: 100,
    category: 'civic'
  },
  {
    id: 'digital-safety',
    title: 'Digital Safety for Women',
    description: 'Protect yourself online while engaging in civic activities',
    content: `
      Stay safe while making your voice heard online:
      
      1. **Use Strong Passwords**: Unique passwords for each platform
      2. **Privacy Settings**: Review and adjust who can see your posts
      3. **Think Before Sharing**: Avoid sharing personal details
      4. **Report Harassment**: Use platform tools to report abuse
      5. **Anonymous Options**: Use platforms like H3Rd for sensitive topics
      
      Your safety comes first - always!
    `,
    duration: 5,
    xpReward: 75,
    category: 'safety'
  }
]