/** Edit this file first. Empty URLs are intentionally hidden, not fake personal links. */
export const site = {
  name: 'Chen Zicong',
  initials: 'C.Z.',
  tagline: 'Curious about intelligence, technology, and what makes us human.',
  role: 'Undergraduate in Software Engineering',
  university: 'Beijing Jiaotong University',
  location: 'Beijing, China', // Optional: remove location if you prefer
  github: 'https://github.com/georgeorange-crypto',
  email: '', // e.g. 'you@yourdomain.com' — public address only
  scholar: '', // Add when ready
  cv: '', // e.g. '/cv.pdf' after placing file at public/cv.pdf
};

export const projects = [
  {
    category: 'AI · Systems',
    title: 'Agents for Scheduling',
    description:
      'Exploring how learning-based decisions interact with classical scheduling policies and real workload constraints.',
    status: 'Research exploration',
    link: '', // Add public GitHub URL when ready
    year: '2026',
    number: '01',
    question:
      'When does a learned decision help a classical scheduler, and who waits longer as a result?',
    zh: {
      title: '调度智能体',
      category: '人工智能 · 系统',
      description: '探索学习型决策、经典调度策略和实际工作负载约束之间的关系。',
      status: '研究探索',
      question: '什么情况下学习型决策能改善传统调度？由此增加的等待落在了谁身上？',
    },
  },
  {
    category: 'Infrastructure · LLM',
    title: 'KV Cache Systems',
    description:
      'Hands-on investigations into LLM inference, memory movement, and the practical cost of compression.',
    status: 'Systems experiments',
    link: '',
    year: '2026',
    number: '02',
    question:
      'When does the time saved moving fewer bytes outweigh the work of compression and recovery?',
    zh: {
      title: 'KV 缓存系统',
      category: '基础设施 · 大语言模型',
      description: '研究大语言模型推理、内存中的数据移动与压缩的实际开销。',
      status: '系统实验',
      question: '什么时候，少搬运数据节省的时间能抵消压缩与还原的开销？',
    },
  },
  {
    category: 'AI · Reinforcement Learning',
    title: 'Learning Through Games',
    description:
      'Using games and search as a playground for reinforcement learning, decision making, and strategic reasoning.',
    status: 'Ongoing exploration',
    link: '',
    year: '2026',
    number: '03',
    question:
      'Which decisions can a player learn from experience, and which still benefit from looking ahead?',
    zh: {
      title: '在游戏中学习',
      category: '人工智能 · 强化学习',
      description: '以游戏和搜索为实验场，探索强化学习、决策和策略推理。',
      status: '持续探索',
      question: '哪些决策可以通过经验学会？哪些仍然需要向前搜索？',
    },
  },
];

export const interests = [
  {
    title: 'Philosophy',
    description: 'Questions about knowledge, freedom, ethics, and what we ought to value.',
    question: 'Who should go first when everyone is waiting?',
    path: 'research/#queue',
    zh: {
      title: '哲学',
      description: '关于知识、自由、伦理与价值的追问。',
      question: '每个人都在等待时，谁该先走？',
    },
  },
  {
    title: 'Arts & the World',
    description: 'Literature, history, music, languages, and places beyond familiar horizons.',
    question: 'How does a change in rhythm alter a familiar melody?',
    path: 'writing/#suite',
    zh: {
      title: '艺术与世界',
      description: '文学、历史、音乐、语言，以及熟悉的地平线之外。',
      question: '节奏改变后，熟悉的旋律听起来会怎样？',
    },
  },
  {
    title: 'Artificial Intelligence',
    description: 'Learning, reasoning, agents, and the road to more general intelligence.',
    question: 'How does a player learn when the rules change?',
    path: 'projects/#03',
    zh: {
      title: '人工智能',
      description: '学习、推理、智能体，以及通向更通用智能的道路。',
      question: '游戏规则变化时，玩家如何学习？',
    },
  },
  {
    title: 'Computer Systems',
    description: 'Turning ideas into reliable and efficient real-world programs.',
    question: 'What is the cost of remembering less?',
    path: 'projects/#02',
    zh: {
      title: '计算机系统',
      description: '如何把想法变为现实世界中可靠、高效的程序。',
      question: '减少记忆的代价是什么？',
    },
  },
];
