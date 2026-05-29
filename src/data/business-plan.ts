// 一人公司创业规划生成器
import { CATEGORIES, UserAnswer, calculateCategoryScores } from './questions';

export interface CategoryScore {
  id: string;
  name: string;
  icon: string;
  color: string;
  score: number;
  maxScore: number;
  percentage: number;
  level: 'low' | 'medium' | 'high';
  levelText: string;
  suggestions: string[];
}

export interface BusinessPlan {
  overallScore: number;
  overallLevel: string;
  overallDescription: string;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  phase: 'preparation' | 'foundation' | 'growth' | 'scale';
  phaseText: string;
  categoryScores: CategoryScore[];
  timeline: TimelineItem[];
  recommendations: Recommendation[];
  riskAssessment: RiskItem[];
  successFactors: string[];
  actionPlan: ActionItem[];
}

export interface TimelineItem {
  phase: string;
  duration: string;
  tasks: string[];
}

export interface Recommendation {
  priority: 'high' | 'medium' | 'low';
  area: string;
  title: string;
  description: string;
  actionSteps: string[];
}

export interface RiskItem {
  level: 'high' | 'medium' | 'low';
  risk: string;
  mitigation: string;
}

export interface ActionItem {
  category: string;
  action: string;
  reason: string;
}

// 维度详细建议库
const CATEGORY_SUGGESTIONS: Record<string, string[]> = {
  background: [
    '建议系统学习创业知识，可参加创业训练营',
    '寻找创业导师或加入创业者社群',
    '积累行业经验后再创业',
    '将现有技能转化为可商业化的服务',
  ],
  skills: [
    '提升核心技能，达到专业水平',
    '学习基础财务管理知识',
    '掌握数字营销技能',
    '培养公开演讲和演示能力',
    '学习数据分析工具和方法',
  ],
  personality: [
    '培养成长型思维，接受失败为学习机会',
    '练习在不确定中做决策',
    '建立压力管理机制',
    '提升社交和沟通能力',
  ],
  resources: [
    '主动拓展行业人脉',
    '加入创业社群和圈子',
    '寻找潜在合作伙伴',
    '建立个人品牌，提升影响力',
  ],
  finance: [
    '建立3-6个月生活储备金',
    '控制固定支出，降低创业风险',
    '学习基础财务和税务知识',
    '制定详细的创业预算',
    '了解各种创业扶持政策',
  ],
  market: [
    '深入研究目标市场和用户',
    '与目标用户深入交流验证需求',
    '分析竞争对手和市场格局',
    '关注行业政策和发展趋势',
  ],
  product: [
    '尽快推出MVP验证想法',
    '持续收集用户反馈迭代产品',
    '明确产品差异化定位',
    '建立最小可行的商业模式',
  ],
  marketing: [
    '打造个人IP或企业品牌',
    '建立私域流量池',
    '学习内容营销技能',
    '制定低成本获客策略',
  ],
  operations: [
    '建立规范的运营流程',
    '使用项目管理工具',
    '建立客户服务体系',
    '注重数据安全和合规',
  ],
  vision: [
    '明确长期愿景和使命',
    '设定阶段性目标',
    '保持创业初心和动力',
    '做好长期战斗的准备',
  ],
};

// 生成创业规划报告
export const generateBusinessPlan = (answers: UserAnswer[]): BusinessPlan => {
  // 计算各维度得分
  const categoryScoresRaw = calculateCategoryScores(answers);
  
  // 转换为详细的维度得分
  const categoryScores: CategoryScore[] = CATEGORIES.map(cat => {
    const raw = categoryScoresRaw[cat.id];
    const percentage = raw.max > 0 ? Math.round((raw.total / raw.max) * 100) : 0;
    let level: 'low' | 'medium' | 'high';
    let levelText: string;
    
    if (percentage < 40) {
      level = 'low';
      levelText = '需要加强';
    } else if (percentage < 70) {
      level = 'medium';
      levelText = '基本具备';
    } else {
      level = 'high';
      levelText = '优秀';
    }

    // 获取对应建议
    const suggestions = CATEGORY_SUGGESTIONS[cat.id] || [];

    return {
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
      score: raw.total,
      maxScore: raw.max,
      percentage,
      level,
      levelText,
      suggestions,
    };
  });

  // 计算总分
  const totalScore = categoryScores.reduce((sum, cat) => sum + cat.score, 0);
  const maxTotalScore = categoryScores.reduce((sum, cat) => sum + cat.maxScore, 0);
  const overallScore = maxTotalScore > 0 ? Math.round((totalScore / maxTotalScore) * 100) : 0;

  // 判断整体等级
  let overallLevel: string;
  let overallDescription: string;
  
  if (overallScore < 40) {
    overallLevel = '萌芽期';
    overallDescription = '您目前处于创业准备的萌芽阶段。建议先系统学习创业知识，提升核心技能，同时积累行业经验。可以先从副业或兼职项目开始尝试，降低风险。';
  } else if (overallScore < 60) {
    overallLevel = '准备期';
    overallDescription = '您已具备一定的基础条件，但还需要进一步完善。建议找准方向，系统规划，有针对性地补齐短板。可以开始准备MVP，验证商业模式。';
  } else if (overallScore < 80) {
    overallLevel = '成长期';
    overallDescription = '您具备了较好的创业条件，可以开始正式创业。建议尽快推出最小可行产品(MVP)，在市场中验证想法，边做边学，不断迭代。';
  } else {
    overallLevel = '成熟期';
    overallDescription = '您已经具备了一人公司创业的全面能力。建议果断行动，将您的优势转化为商业价值。保持初心，稳步推进，打造可持续的事业。';
  }

  // 确定当前阶段
  let phase: 'preparation' | 'foundation' | 'growth' | 'scale';
  let phaseText: string;
  
  if (overallScore < 50) {
    phase = 'preparation';
    phaseText = '准备阶段（0-3个月）';
  } else if (overallScore < 70) {
    phase = 'foundation';
    phaseText = '奠基阶段（3-6个月）';
  } else if (overallScore < 85) {
    phase = 'growth';
    phaseText = '成长阶段（6-12个月）';
  } else {
    phase = 'scale';
    phaseText = '扩展阶段（12个月以上）';
  }

  // 分析优势与劣势
  const strengths = categoryScores
    .filter(cat => cat.percentage >= 70)
    .map(cat => `${cat.icon} ${cat.name}（${cat.percentage}%）`);

  const weaknesses = categoryScores
    .filter(cat => cat.percentage < 50)
    .map(cat => `${cat.icon} ${cat.name}（${cat.percentage}%）`);

  // 分析机会与威胁
  const opportunities: string[] = [
    '一人公司模式降低创业门槛',
    '数字经济快速发展带来新机遇',
    '远程协作工具日益成熟',
    '个人品牌价值不断提升',
  ];

  const threats: string[] = [
    '市场竞争日益激烈',
    '经济环境存在不确定性',
    '个人创业者面临身心压力',
    '技术和行业快速迭代',
  ];

  // 生成时间线
  const timeline = generateTimeline();

  // 生成建议
  const recommendations = generateRecommendations(categoryScores);

  // 风险评估
  const riskAssessment = generateRiskAssessment(categoryScores);

  // 成功要素
  const successFactors = [
    '找准细分市场切入点',
    '提供差异化的产品或服务',
    '建立可持续的客户获取渠道',
    '保持财务健康，控制成本',
    '持续学习和迭代',
    '建立良好的客户关系',
  ];

  // 行动计划
  const actionPlan = generateActionPlan(categoryScores, phase);

  return {
    overallScore,
    overallLevel,
    overallDescription,
    strengths,
    weaknesses,
    opportunities,
    threats,
    phase,
    phaseText,
    categoryScores,
    timeline,
    recommendations,
    riskAssessment,
    successFactors,
    actionPlan,
  };
};

// 生成时间线
const generateTimeline = (): TimelineItem[] => {
  const timeline: TimelineItem[] = [];

  // 第一阶段：准备期
  timeline.push({
    phase: '第一阶段：准备期（1-3个月）',
    duration: '1-3个月',
    tasks: [
      '完成市场调研和用户需求验证',
      '明确产品/服务定位和差异化',
      '学习必要的创业技能',
      '准备启动资金和生活储备',
      '注册公司并完成基础合规',
    ],
  });

  // 第二阶段：MVP期
  timeline.push({
    phase: '第二阶段：MVP期（3-6个月）',
    duration: '3-6个月',
    tasks: [
      '完成最小可行产品(MVP)',
      '获取第一批种子用户',
      '收集用户反馈快速迭代',
      '验证商业模式和付费意愿',
      '建立初步的品牌形象',
    ],
  });

  // 第三阶段：成长期
  timeline.push({
    phase: '第三阶段：成长期（6-12个月）',
    duration: '6-12个月',
    tasks: [
      '扩大用户规模和收入',
      '优化获客成本和转化率',
      '建立私域流量池',
      '完善产品功能和体验',
      '打造个人/企业品牌',
    ],
  });

  // 第四阶段：稳定期
  timeline.push({
    phase: '第四阶段：稳定期（12个月以上）',
    duration: '12个月以上',
    tasks: [
      '实现稳定盈利',
      '建立自动化运营体系',
      '拓展产品线和收入来源',
      '考虑团队扩展（如需要）',
      '规划长期发展战略',
    ],
  });

  return timeline;
};

// 生成建议
const generateRecommendations = (categoryScores: CategoryScore[]): Recommendation[] => {
  const recommendations: Recommendation[] = [];

  // 按优先级排序（低分优先）
  const sortedCategories = [...categoryScores].sort((a, b) => a.percentage - b.percentage);

  sortedCategories.forEach((cat) => {
    if (cat.percentage < 70) {
      const priority = cat.percentage < 40 ? 'high' : cat.percentage < 55 ? 'medium' : 'low';
      
      recommendations.push({
        priority,
        area: cat.name,
        title: `提升${cat.name}能力`,
        description: `您的${cat.name}评分为${cat.percentage}%，${cat.levelText}。建议重点关注并提升这方面的能力。`,
        actionSteps: cat.suggestions.slice(0, 3),
      });
    }
  });

  return recommendations;
};

// 生成风险评估
const generateRiskAssessment = (categoryScores: CategoryScore[]): RiskItem[] => {
  const risks: RiskItem[] = [];

  // 基于低分维度识别风险
  categoryScores.forEach(cat => {
    if (cat.percentage < 50) {
      risks.push({
        level: cat.percentage < 30 ? 'high' : 'medium',
        risk: `${cat.name}能力不足可能带来的风险`,
        mitigation: cat.suggestions[0] || '建议系统学习和实践',
      });
    }
  });

  // 添加通用风险
  risks.push({
    level: 'medium',
    risk: '现金流断裂风险',
    mitigation: '保持6个月以上的生活储备，合理控制成本',
  });

  risks.push({
    level: 'medium',
    risk: '孤独和心理压力',
    mitigation: '建立支持系统，与创业者社群保持联系',
  });

  risks.push({
    level: 'low',
    risk: '市场竞争风险',
    mitigation: '持续关注市场变化，保持差异化竞争力',
  });

  return risks;
};

// 生成行动计划
const generateActionPlan = (categoryScores: CategoryScore[], phase: string): ActionItem[] => {
  const actions: ActionItem[] = [];

  // 核心行动
  actions.push({
    category: '立即执行',
    action: '完成剩余题目的回答',
    reason: '获得更准确的分析结果',
  });

  actions.push({
    category: '本周内',
    action: '选择一个细分领域切入点',
    reason: '明确创业方向',
  });

  actions.push({
    category: '本月内',
    action: '完成市场调研报告',
    reason: '验证市场需求',
  });

  // 根据阶段添加行动
  if (phase === 'preparation') {
    actions.push({
      category: '准备阶段',
      action: '学习创业基础知识',
      reason: '补齐认知短板',
    });
    actions.push({
      category: '准备阶段',
      action: '积累启动资金',
      reason: '确保财务安全',
    });
  } else if (phase === 'foundation') {
    actions.push({
      category: '奠基阶段',
      action: '完成MVP开发',
      reason: '快速验证想法',
    });
    actions.push({
      category: '奠基阶段',
      action: '获取种子用户',
      reason: '建立初始用户群',
    });
  } else if (phase === 'growth') {
    actions.push({
      category: '成长阶段',
      action: '优化获客渠道',
      reason: '提高获客效率',
    });
    actions.push({
      category: '成长阶段',
      action: '建立私域流量',
      reason: '降低获客成本',
    });
  } else {
    actions.push({
      category: '扩展阶段',
      action: '实现规模化运营',
      reason: '提高运营效率',
    });
    actions.push({
      category: '扩展阶段',
      action: '探索新的增长点',
      reason: '实现持续增长',
    });
  }

  // 根据最低分维度添加针对性行动
  const lowestCategory = [...categoryScores].sort((a, b) => a.percentage - b.percentage)[0];
  if (lowestCategory) {
    actions.push({
      category: lowestCategory.name,
      action: lowestCategory.suggestions[0] || '针对性提升',
      reason: '补齐最薄弱环节',
    });
  }

  return actions;
};
