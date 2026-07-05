import { Question, Topic, SubTopic } from './types';

export const PART1_QUESTIONS: Question[] = [
  { id: 1, text: "What is your name?" },
  { id: 2, text: "Where do you live?" },
  { id: 3, text: "What time do you go to school?" },
  { id: 4, text: "How do you go to school?" },
  { id: 5, text: "What do you like to learn at school?" },
  { id: 6, text: "What time do you finish school?" }
];

export const PART2A_TOPICS: Topic[] = [
  {
    id: "hobbies",
    title: "Hobbies",
    prompts: [
      "What is your favourite hobby?",
      "Why do you enjoy this hobby?",
      "What benefits can people gain from hobbies?"
    ]
  },
  {
    id: "holidays",
    title: "Holidays",
    prompts: [
      "Why do people enjoy holidays?",
      "What activities can people do during holidays?",
      "Why are holidays important?"
    ]
  },
  {
    id: "sports",
    title: "Sports",
    prompts: [
      "Why are sports important?",
      "How can sports improve health?",
      "Why should students participate in sports?"
    ]
  },
  {
    id: "food",
    title: "Food",
    prompts: [
      "Why is food important?",
      "What is your favourite food?",
      "How can people eat healthily?"
    ]
  },
  {
    id: "school-life",
    title: "School Life",
    prompts: [
      "Why is school important?",
      "What do students learn at school?",
      "What activities are available?"
    ]
  },
  {
    id: "technology",
    title: "Technology",
    prompts: [
      "How does technology help people?",
      "Why is technology important?",
      "What are some disadvantages?"
    ]
  },
  {
    id: "part-time-jobs",
    title: "Part-time Jobs",
    prompts: [
      "Why do students work part-time?",
      "What skills can they learn?",
      "What are the advantages?"
    ]
  },
  {
    id: "environment",
    title: "Environment",
    prompts: [
      "Why should we protect the environment?",
      "What environmental problems exist?",
      "How can students help?"
    ]
  },
  {
    id: "transportation",
    title: "Transportation",
    prompts: [
      "Why do people need transportation?",
      "What transportation is common in Malaysia?",
      "How does transportation help society?"
    ]
  },
  {
    id: "future-careers",
    title: "Future Careers",
    prompts: [
      "Why is choosing a career important?",
      "What factors influence career choices?",
      "How can students prepare for careers?"
    ]
  }
];

export const PART2B_SUBTOPICS: Record<string, SubTopic[]> = {
  hobbies: [
    {
      id: "reading",
      title: "Reading",
      prompts: [
        "What types of books do you enjoy?",
        "How does reading help students?",
        "Why should people read regularly?"
      ]
    },
    {
      id: "cooking",
      title: "Cooking",
      prompts: [
        "What dishes can you cook?",
        "Why is cooking an important skill?",
        "What can people learn from cooking?"
      ]
    },
    {
      id: "jogging",
      title: "Jogging",
      prompts: [
        "Where can people go jogging?",
        "What are the health benefits?",
        "Why is jogging popular?"
      ]
    }
  ],
  holidays: [
    {
      id: "beach",
      title: "Beach",
      prompts: [
        "What activities can be done at the beach?",
        "Why do people like beach holidays?",
        "What should visitors bring?"
      ]
    },
    {
      id: "mountain",
      title: "Mountain",
      prompts: [
        "What can visitors do in the mountains?",
        "Why are mountains attractive?",
        "What safety precautions should people take?"
      ]
    },
    {
      id: "city",
      title: "City",
      prompts: [
        "What interesting places can visitors visit?",
        "Why do tourists enjoy cities?",
        "What activities are available?"
      ]
    }
  ],
  sports: [
    {
      id: "football",
      title: "Football",
      prompts: [
        "How is football played?",
        "Why is football popular?",
        "What skills are needed?"
      ]
    },
    {
      id: "badminton",
      title: "Badminton",
      prompts: [
        "What equipment is needed?",
        "Why do Malaysians enjoy badminton?",
        "What benefits can players gain?"
      ]
    },
    {
      id: "volleyball",
      title: "Volleyball",
      prompts: [
        "How is volleyball played?",
        "Why is teamwork important?",
        "What can students learn?"
      ]
    }
  ],
  food: [
    {
      id: "nasi-lemak",
      title: "Nasi Lemak",
      prompts: [
        "What ingredients are used?",
        "Why is it popular?",
        "When do people usually eat it?"
      ]
    },
    {
      id: "fried-rice",
      title: "Fried Rice",
      prompts: [
        "How is it prepared?",
        "Why do people like it?",
        "What ingredients can be added?"
      ]
    },
    {
      id: "sandwich",
      title: "Sandwich",
      prompts: [
        "Why is it convenient?",
        "What fillings can be used?",
        "Why is it suitable for students?"
      ]
    }
  ],
  "school-life": [
    {
      id: "sports-day",
      title: "Sports Day",
      prompts: [
        "What activities take place?",
        "Why do students enjoy it?",
        "What benefits can students gain?"
      ]
    },
    {
      id: "school-camp",
      title: "School Camp",
      prompts: [
        "What activities are organised?",
        "What skills can students develop?",
        "Why is it memorable?"
      ]
    },
    {
      id: "club-activities",
      title: "Club Activities",
      prompts: [
        "What clubs are available?",
        "Why should students join clubs?",
        "What can students learn?"
      ]
    }
  ],
  technology: [
    {
      id: "smartphone",
      title: "Smartphone",
      prompts: [
        "What can people use it for?",
        "Why is it useful?",
        "What are its disadvantages?"
      ]
    },
    {
      id: "laptop",
      title: "Laptop",
      prompts: [
        "How does it help students?",
        "What tasks can be completed?",
        "Why is it important?"
      ]
    },
    {
      id: "tablet",
      title: "Tablet",
      prompts: [
        "What features does it have?",
        "How is it different from a laptop?",
        "Why do people use it?"
      ]
    }
  ],
  "part-time-jobs": [
    {
      id: "cashier",
      title: "Cashier",
      prompts: [
        "What are the responsibilities?",
        "What skills are needed?",
        "Why is the job important?"
      ]
    },
    {
      id: "waiter-waitress",
      title: "Waiter/Waitress",
      prompts: [
        "What tasks are involved?",
        "How do workers help customers?",
        "What challenges may occur?"
      ]
    },
    {
      id: "shop-assistant",
      title: "Shop Assistant",
      prompts: [
        "How do assistants help customers?",
        "What duties do they perform?",
        "Why is communication important?"
      ]
    }
  ],
  environment: [
    {
      id: "recycling",
      title: "Recycling",
      prompts: [
        "Why is recycling important?",
        "What materials can be recycled?",
        "How can schools encourage recycling?"
      ]
    },
    {
      id: "tree-planting",
      title: "Tree Planting",
      prompts: [
        "Why should trees be planted?",
        "What benefits do trees provide?",
        "How can students participate?"
      ]
    },
    {
      id: "cleaning-campaign",
      title: "Cleaning Campaign",
      prompts: [
        "Why are cleaning campaigns important?",
        "What activities are involved?",
        "How does the community benefit?"
      ]
    }
  ],
  transportation: [
    {
      id: "bus",
      title: "Bus",
      prompts: [
        "Why do people use buses?",
        "What are the advantages?",
        "How can passengers stay safe?"
      ]
    },
    {
      id: "motorcycle",
      title: "Motorcycle",
      prompts: [
        "Why is it popular?",
        "What are the benefits?",
        "What safety rules should riders follow?"
      ]
    },
    {
      id: "bicycle",
      title: "Bicycle",
      prompts: [
        "Why do people ride bicycles?",
        "What are the health benefits?",
        "How can cyclists stay safe?"
      ]
    }
  ],
  "future-careers": [
    {
      id: "teacher",
      title: "Teacher",
      prompts: [
        "What are a teacher's responsibilities?",
        "What skills are needed?",
        "Why is teaching important?"
      ]
    },
    {
      id: "chef",
      title: "Chef",
      prompts: [
        "What does a chef do?",
        "What skills are necessary?",
        "Why is the job interesting?"
      ]
    },
    {
      id: "entrepreneur",
      title: "Entrepreneur",
      prompts: [
        "What does an entrepreneur do?",
        "What qualities are needed?",
        "Why do people start businesses?"
      ]
    }
  ]
};
