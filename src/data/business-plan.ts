/**
 * 一人公司创业规划生成逻辑
 * 
 * 基于用户评测结果，生成个性化的创业规划报告
 * 维度分类与创业研究理论对齐
 */

import { CATEGORIES, calculateCategoryScores, UserAnswer } from './questions';

// 创业阶段定义
export type StartupStage = 
  | '探索期'      // 1-2分：探索方向，积累经验
  | '准备期'      // 2-3分：完善准备，验证想法
  | '启动期'      // 3-4分：开始行动，快速迭代
  | '成长期';     // 4-5分：加速发展，追求突破

// 综合评分到创业阶段
export const getStartupStage = (score: number): StartupStage => {
  if (score < 2) return '探索期';
  if (score < 3) return '准备期';
  if (score < 4) return '启动期';
  return '成长期';
};

// 阶段描述
export const STAGE_INFO: Record<StartupStage, { title: string; desc: string; color: string }> = {
  '探索期': {
    title: '创业探索期',
    desc: '您需要更多的时间来探索创业方向，积累相关经验和资源。这个阶段重点是学习、调研和自我提升。',
    color: '#6B7280'
  },
  '准备期': {
    title: '创业准备期',
    desc: '您已具备一定的基础，需要进一步完善创业计划，验证商业想法。这个阶段重点是打磨产品MVP和获取首批用户。',
    color: '#3B82F6'
  },
  '启动期': {
    title: '创业启动期',
    desc: '您已经具备创业的基本条件，可以开始正式运营。这个阶段重点是快速迭代、获取用户、建立口碑。',
    color: '#10B981'
  },
  '成长期': {
    title: '创业成长期',
    desc: '您已经具备成熟的创业素质，可以考虑规模化发展。这个阶段重点是团队建设、市场扩张和融资发展。',
    color: '#8B5CF6'
  }
};

// SWOT 分析结果
export interface SWOTAnalysis {
  strengths: string[];      // 优势
  weaknesses: string[];     // 劣势
  opportunities: string[];  // 机会
  threats: string[];         // 威胁
}

// 生成 SWOT 分析
export const generateSWOTAnalysis = (scores: Record<string, { total: number; max: number; count: number }>): SWOTAnalysis => {
  const result: SWOTAnalysis = {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: []
  };

  // 维度分析
  const categoryAnalysis = CATEGORIES.map(cat => {
    const data = scores[cat.id];
    const percentage = data.max > 0 ? (data.total / data.max) * 100 : 0;
    return { ...cat, percentage };
  });

  // 高分维度 -> 优势
  const strengths = categoryAnalysis.filter(c => c.percentage >= 60).sort((a, b) => b.percentage - a.percentage);
  strengths.forEach(s => {
    if (s.id === 'trait') result.strengths.push('具有强烈的创业特质，适合创业');
    if (s.id === 'motivation') result.strengths.push('创业动机强烈，目标清晰');
    if (s.id === 'self_efficacy') result.strengths.push('自我效能感高，对创业成功有信心');
    if (s.id === 'opportunity') result.strengths.push('机会识别能力强，能发现市场机会');
    if (s.id === 'risk') result.strengths.push('风险决策能力好，能在不确定中做决策');
    if (s.id === 'resilience') result.strengths.push('心理韧性强，能应对创业压力');
    if (s.id === 'knowledge') result.strengths.push('行业知识丰富，专业储备充足');
    if (s.id === 'resources') result.strengths.push('资源整合能力强，有广泛的人脉网络');
    if (s.id === 'finance') result.strengths.push('财务状况良好，有较强的风险承受力');
    if (s.id === 'readiness') result.strengths.push('行动准备充分，已经做好创业准备');
  });

  // 低分维度 -> 劣势
  const weaknesses = categoryAnalysis.filter(c => c.percentage < 50).sort((a, b) => a.percentage - b.percentage);
  weaknesses.forEach(w => {
    if (w.id === 'trait') result.weaknesses.push('创业特质需要进一步培养');
    if (w.id === 'motivation') result.weaknesses.push('创业动机可能不够强烈');
    if (w.id === 'self_efficacy') result.weaknesses.push('创业自我效能感需要提升');
    if (w.id === 'opportunity') result.weaknesses.push('机会识别能力有待加强');
    if (w.id === 'risk') result.weaknesses.push('风险决策能力需要提升');
    if (w.id === 'resilience') result.weaknesses.push('心理韧性需要加强');
    if (w.id === 'knowledge') result.weaknesses.push('行业知识储备不足');
    if (w.id === 'resources') result.weaknesses.push('资源和人脉需要拓展');
    if (w.id === 'finance') result.weaknesses.push('财务准备不够充分');
    if (w.id === 'readiness') result.weaknesses.push('行动准备还不够充分');
  });

  // 市场机会（基于高分维度推断）
  if (strengths.some(s => s.id === 'opportunity')) {
    result.opportunities.push('您能够及时发现市场变化带来的新机会');
  }
  if (strengths.some(s => s.id === 'knowledge')) {
    result.opportunities.push('深厚的行业积累让您能把握行业趋势');
  }
  if (strengths.some(s => s.id === 'resources')) {
    result.opportunities.push('良好的人脉资源可以帮助您快速获取资源');
  }
  if (strengths.some(s => s.id === 'trait')) {
    result.opportunities.push('您的创业特质适合抓住当下创业浪潮的机会');
  }
  result.opportunities.push('数字化转型和消费升级带来广阔的市场空间');
  result.opportunities.push('政策支持创新创业，创业环境持续优化');

  // 市场威胁
  if (weaknesses.some(w => w.id === 'finance')) {
    result.threats.push('财务压力可能在创业初期造成生存困难');
  }
  if (weaknesses.some(w => w.id === 'risk')) {
    result.threats.push('风险决策能力不足可能导致错过关键时机');
  }
  if (weaknesses.some(w => w.id === 'resources')) {
    result.threats.push('资源不足可能在竞争中处于劣势');
  }
  result.threats.push('市场竞争激烈，头部效应明显');
  result.threats.push('经济环境不确定性增加');
  result.threats.push('人才获取成本持续上升');

  return result;
};

// 时间线规划
export interface TimelinePhase {
  phase: string;
  duration: string;
  title: string;
  tasks: string[];
  milestones: string[];
}

// 生成创业路线图
export const generateTimeline = (_stage: StartupStage, _scores: Record<string, { total: number; max: number }>): TimelinePhase[] => {
  const phases: TimelinePhase[] = [];
  
  // 阶段1：认知与准备（0-3个月）
  phases.push({
    phase: '第一阶段',
    duration: '0-3个月',
    title: '认知觉醒与能力准备',
    tasks: [
      '深入学习创业相关知识和技能',
      '系统分析目标市场和用户需求',
      '寻找并联系潜在的创业导师',
      '完善个人财务规划和风险保障',
      '拓展行业人脉和资源网络',
    ],
    milestones: [
      '完成至少2门创业相关课程学习',
      '建立行业人脉关系至少10人',
      '完成个人财务安全垫的建立',
    ],
  });

  // 阶段2：想法验证（3-6个月）
  phases.push({
    phase: '第二阶段',
    duration: '3-6个月',
    title: '商业模式验证与MVP开发',
    tasks: [
      '完成商业计划书的撰写',
      '开发最小可行产品(MVP)',
      '进行用户测试和市场验证',
      '建立线上渠道和社群',
      '获取首批种子用户反馈',
    ],
    milestones: [
      '完成商业计划书1.0版本',
      'MVP产品上线测试',
      '获得至少50位真实用户反馈',
    ],
  });

  // 阶段3：启动运营（6-12个月）
  phases.push({
    phase: '第三阶段',
    duration: '6-12个月',
    title: '产品迭代与市场拓展',
    tasks: [
      '根据用户反馈持续优化产品',
      '建立内容营销体系获客',
      '探索可行的商业模式变现',
      '建立客户服务体系',
      '积累口碑和案例传播',
    ],
    milestones: [
      '产品迭代至稳定版本',
      '月活跃用户达到500+',
      '实现首笔正式收入',
    ],
  });

  // 阶段4：规模化发展（12个月+）
  phases.push({
    phase: '第四阶段',
    duration: '12个月以后',
    title: '规模化与可持续增长',
    tasks: [
      '探索规模化增长路径',
      '考虑引入合作伙伴或融资',
      '建立核心团队或外包体系',
      '优化运营效率和成本结构',
      '规划长期发展战略',
    ],
    milestones: [
      '实现月收入稳定在一定规模',
      '建立可复制的运营模式',
      '考虑规模化发展的路径选择',
    ],
  });

  return phases;
};

// 高优先级建议
export interface PriorityAdvice {
  dimension: string;
  icon: string;
  title: string;
  suggestions: string[];
}

// 生成高优先级提升建议
export const generatePriorityAdvice = (scores: Record<string, { total: number; max: number }>): PriorityAdvice[] => {
  const categoryAnalysis = CATEGORIES.map(cat => {
    const data = scores[cat.id];
    const percentage = data.max > 0 ? (data.total / data.max) * 100 : 0;
    return { ...cat, percentage };
  });

  // 按分数排序，取最低的3-5个维度作为重点提升建议
  const lowestCategories = categoryAnalysis.sort((a, b) => a.percentage - b.percentage).slice(0, 5);

  const adviceMap: Record<string, { title: string; suggestions: string[] }> = {
    trait: {
      title: '创业特质培养',
      suggestions: [
        '参加创业社群，与创业者交流经验',
        '阅读创业传记，学习成功者的思维模式',
        '主动承担挑战性任务，锻炼行动力',
      ],
    },
    motivation: {
      title: '强化创业动机',
      suggestions: [
        '明确自己的创业愿景和使命',
        '找到志同道合的创业伙伴',
        '设定阶段性目标，保持创业热情',
      ],
    },
    self_efficacy: {
      title: '提升自我效能',
      suggestions: [
        '从小的成功开始，建立创业信心',
        '参加创业培训，系统学习创业知识',
        '寻找导师指导，少走弯路',
      ],
    },
    opportunity: {
      title: '提升机会识别',
      suggestions: [
        '保持对市场的敏锐观察',
        '学习设计思维和创新方法',
        '与潜在用户深入交流，了解真实需求',
      ],
    },
    risk: {
      title: '风险决策能力',
      suggestions: [
        '学习决策科学和风险管理知识',
        '在可控范围内尝试小规模实验',
        '建立决策框架，提高决策效率',
      ],
    },
    resilience: {
      title: '增强心理韧性',
      suggestions: [
        '建立支持系统（家人、朋友、导师）',
        '学习压力管理技巧',
        '保持健康的生活方式',
      ],
    },
    knowledge: {
      title: '补充行业知识',
      suggestions: [
        '深入研究目标行业报告',
        '与行业从业者交流学习',
        '参加行业会议和培训',
      ],
    },
    resources: {
      title: '拓展资源网络',
      suggestions: [
        '主动参加行业活动和社交场合',
        '利用社交媒体建立专业影响力',
        '寻找潜在合作伙伴和资源互补者',
      ],
    },
    finance: {
      title: '完善财务准备',
      suggestions: [
        '建立至少6个月的生活储备金',
        '优化个人财务结构，减少负债',
        '了解创业相关的扶持政策和补贴',
      ],
    },
    readiness: {
      title: '加速行动准备',
      suggestions: [
        '制定详细的创业行动计划',
        '开始小规模验证商业模式',
        '建立创业所需的基础设施',
      ],
    },
  };

  return lowestCategories.map(cat => ({
    dimension: cat.id,
    icon: cat.icon,
    title: cat.name,
    suggestions: adviceMap[cat.id]?.suggestions || ['持续学习和实践'],
  }));
};

// 风险提示
export interface RiskWarning {
  level: '低' | '中' | '高';
  title: string;
  description: string;
  mitigation: string;
}

export const generateRiskWarnings = (scores: Record<string, { total: number; max: number }>): RiskWarning[] => {
  const warnings: RiskWarning[] = [];
  const categoryAnalysis = CATEGORIES.map(cat => {
    const data = scores[cat.id];
    const percentage = data.max > 0 ? (data.total / data.max) * 100 : 0;
    return { ...cat, percentage };
  });

  // 财务风险
  const financeScore = categoryAnalysis.find(c => c.id === 'finance');
  if (financeScore && financeScore.percentage < 50) {
    warnings.push({
      level: '高',
      title: '财务风险',
      description: '您的财务准备可能不足以支撑创业初期的开支',
      mitigation: '在创业前建立至少6-12个月的生活储备金，并预留运营资金',
    });
  } else if (financeScore && financeScore.percentage < 70) {
    warnings.push({
      level: '中',
      title: '财务风险',
      description: '建议进一步优化财务结构，提高风险承受力',
      mitigation: '控制固定支出，建立应急资金池',
    });
  }

  // 心理韧性风险
  const resilienceScore = categoryAnalysis.find(c => c.id === 'resilience');
  if (resilienceScore && resilienceScore.percentage < 60) {
    warnings.push({
      level: '中',
      title: '心理压力风险',
      description: '创业过程充满挑战，心理压力较大',
      mitigation: '建立支持系统，学习压力管理技巧，保持工作生活平衡',
    });
  }

  // 市场风险
  const opportunityScore = categoryAnalysis.find(c => c.id === 'opportunity');
  if (opportunityScore && opportunityScore.percentage < 60) {
    warnings.push({
      level: '中',
      title: '市场判断风险',
      description: '可能存在对市场机会和风险的误判',
      mitigation: '深入进行市场调研，多与行业专家交流，MVP验证先行',
    });
  }

  // 知识风险
  const knowledgeScore = categoryAnalysis.find(c => c.id === 'knowledge');
  if (knowledgeScore && knowledgeScore.percentage < 50) {
    warnings.push({
      level: '高',
      title: '专业知识风险',
      description: '行业知识储备不足可能影响创业决策',
      mitigation: '系统学习目标行业的专业知识，或寻找行业合伙人',
    });
  }

  // 资源风险
  const resourcesScore = categoryAnalysis.find(c => c.id === 'resources');
  if (resourcesScore && resourcesScore.percentage < 50) {
    warnings.push({
      level: '中',
      title: '资源整合风险',
      description: '人脉和资源不足可能限制创业发展',
      mitigation: '主动拓展行业人脉，寻找资源互补的合作伙伴',
    });
  }

  return warnings;
};

// 成功关键要素
export interface KeySuccessFactor {
  title: string;
  description: string;
  importance: string;
}

export const generateKeySuccessFactors = (scores: Record<string, { total: number; max: number }>): KeySuccessFactor[] => {
  const factors: KeySuccessFactor[] = [];
  const categoryAnalysis = CATEGORIES.map(cat => {
    const data = scores[cat.id];
    const percentage = data.max > 0 ? (data.total / data.max) * 100 : 0;
    return { ...cat, percentage };
  });

  // 高分维度是成功关键
  const highScoreCategories = categoryAnalysis.filter(c => c.percentage >= 60).sort((a, b) => b.percentage - a.percentage);

  highScoreCategories.forEach(cat => {
    switch (cat.id) {
      case 'trait':
        factors.push({
          title: '发挥创业特质优势',
          description: '您的创业特质是成功的基石，保持行动导向和主动性',
          importance: '核心驱动力',
        });
        break;
      case 'motivation':
        factors.push({
          title: '保持创业热情',
          description: '强烈的创业动机是克服困难的动力源泉',
          importance: '持续动力',
        });
        break;
      case 'self_efficacy':
        factors.push({
          title: '建立成功信心',
          description: '相信自己的能力，不断积累成功经验',
          importance: '心理资本',
        });
        break;
      case 'opportunity':
        factors.push({
          title: '敏锐发现机会',
          description: '持续关注市场变化，把握先发优势',
          importance: '市场洞察',
        });
        break;
      case 'resilience':
        factors.push({
          title: '保持心理韧性',
          description: '创业是持久战，保持身心健康很重要',
          importance: '长期坚持',
        });
        break;
      case 'knowledge':
        factors.push({
          title: '深耕行业知识',
          description: '专业知识是差异化竞争的基础',
          importance: '专业壁垒',
        });
        break;
      case 'resources':
        factors.push({
          title: '善用资源网络',
          description: '整合资源是创业成功的加速器',
          importance: '资源杠杆',
        });
        break;
      case 'finance':
        factors.push({
          title: '稳健财务管理',
          description: '现金为王，控制成本是生存的关键',
          importance: '生存基础',
        });
        break;
      case 'readiness':
        factors.push({
          title: '充分的创业准备',
          description: '准备充分可以大大降低失败风险',
          importance: '成功保障',
        });
        break;
    }
  });

  // 添加通用成功要素
  factors.push({
    title: '快速学习与迭代',
    description: '保持学习能力，根据反馈快速调整',
    importance: '适应能力',
  });

  factors.push({
    title: '聚焦用户价值',
    description: '始终以用户需求为导向',
    importance: '价值创造',
  });

  return factors;
};

// 立即行动计划
export interface ActionItem {
  priority: '高' | '中' | '低';
  action: string;
  reason: string;
  deadline: string;
}

export const generateImmediateActions = (scores: Record<string, { total: number; max: number }>): ActionItem[] => {
  const actions: ActionItem[] = [];
  const categoryAnalysis = CATEGORIES.map(cat => {
    const data = scores[cat.id];
    const percentage = data.max > 0 ? (data.total / data.max) * 100 : 0;
    return { ...cat, percentage };
  });

  // 根据最低分维度生成行动建议
  const lowestCategories = categoryAnalysis.sort((a, b) => a.percentage - b.percentage).slice(0, 3);

  lowestCategories.forEach((cat, index) => {
    const priority = index === 0 ? '高' : index === 1 ? '高' : '中';

    switch (cat.id) {
      case 'trait':
        actions.push({
          priority,
          action: '参加创业社群活动，与创业者建立连接',
          reason: '创业特质需要通过实践和交流来培养',
          deadline: '1个月内',
        });
        break;
      case 'motivation':
        actions.push({
          priority,
          action: '明确个人创业愿景，写下创业的三个核心目标',
          reason: '清晰的愿景是持续动力的源泉',
          deadline: '2周内',
        });
        break;
      case 'self_efficacy':
        actions.push({
          priority,
          action: '参加一门创业实战课程，获得系统指导',
          reason: '提升创业能力自信，减少不确定性恐惧',
          deadline: '1个月内',
        });
        break;
      case 'opportunity':
        actions.push({
          priority,
          action: '进行用户访谈，至少完成10次深度用户调研',
          reason: '深入了解用户需求，验证商业想法',
          deadline: '3周内',
        });
        break;
      case 'risk':
        actions.push({
          priority,
          action: '制定个人财务安全计划，储备至少6个月生活资金',
          reason: '降低财务风险，提高抗压能力',
          deadline: '2个月内',
        });
        break;
      case 'resilience':
        actions.push({
          priority,
          action: '建立支持系统，与家人沟通创业计划',
          reason: '获得情感支持，减少创业孤独感',
          deadline: '1周内',
        });
        break;
      case 'knowledge':
        actions.push({
          priority,
          action: '阅读10本目标行业相关书籍，建立知识框架',
          reason: '弥补行业知识不足，提升专业判断力',
          deadline: '1-2个月内',
        });
        break;
      case 'resources':
        actions.push({
          priority,
          action: '参加2-3场行业活动，拓展人脉网络',
          reason: '积累人脉资源，为创业做准备',
          deadline: '1个月内',
        });
        break;
      case 'finance':
        actions.push({
          priority,
          action: '优化个人财务结构，减少不必要支出',
          reason: '提高财务健康度，为创业积累资金',
          deadline: '立即开始',
        });
        break;
      case 'readiness':
        actions.push({
          priority,
          action: '开始撰写商业计划书，梳理商业模式',
          reason: '明确创业方向和路径',
          deadline: '2周内',
        });
        break;
    }
  });

  // 添加通用行动
  actions.push({
    priority: '高',
    action: '开始小规模验证：创建最小可行产品或进行预售测试',
    reason: '用行动验证想法，而非空想',
    deadline: '1个月内',
  });

  return actions;
};

// 完整创业报告
export interface StartupReport {
  totalScore: number;
  totalMaxScore: number;
  percentage: number;
  stage: StartupStage;
  stageInfo: typeof STAGE_INFO['探索期'];
  categoryScores: { id: string; name: string; icon: string; color: string; score: number; max: number; percentage: number }[];
  swot: SWOTAnalysis;
  timeline: TimelinePhase[];
  priorityAdvice: PriorityAdvice[];
  riskWarnings: RiskWarning[];
  successFactors: KeySuccessFactor[];
  immediateActions: ActionItem[];
}

// 生成完整报告
export const generateStartupReport = (answers: UserAnswer[]): StartupReport => {
  const scores = calculateCategoryScores(answers);
  
  // 计算总分
  let totalScore = 0;
  let totalMaxScore = 0;
  Object.values(scores).forEach(s => {
    totalScore += s.total;
    totalMaxScore += s.max;
  });
  const percentage = totalMaxScore > 0 ? (totalScore / totalMaxScore) * 100 : 0;

  // 判断阶段
  const stage = getStartupStage(percentage / 20); // 转换为5分制

  // 维度得分详情
  const categoryScores = CATEGORIES.map(cat => {
    const data = scores[cat.id];
    const pct = data.max > 0 ? (data.total / data.max) * 100 : 0;
    return {
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
      score: data.total,
      max: data.max,
      percentage: pct,
    };
  });

  return {
    totalScore,
    totalMaxScore,
    percentage,
    stage,
    stageInfo: STAGE_INFO[stage],
    categoryScores,
    swot: generateSWOTAnalysis(scores),
    timeline: generateTimeline(stage, scores),
    priorityAdvice: generatePriorityAdvice(scores),
    riskWarnings: generateRiskWarnings(scores),
    successFactors: generateKeySuccessFactors(scores),
    immediateActions: generateImmediateActions(scores),
  };
};
