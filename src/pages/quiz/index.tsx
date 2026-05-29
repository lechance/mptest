import { View, Text } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { QUESTIONS, TOTAL_QUESTIONS, Question, UserAnswer, CATEGORIES } from '@/data/questions';
import { generateBusinessPlan, BusinessPlan } from '@/data/business-plan';
import './index.css';

// 存储答案和结果的全局变量
let savedAnswers: UserAnswer[] = [];
let savedPlan: BusinessPlan | null = null;

const QuizPage = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string[]>>({});
  const [businessPlan, setBusinessPlan] = useState<BusinessPlan | null>(null);
  const [showResult, setShowResult] = useState(false);

  const currentQuestion: Question = QUESTIONS[currentIndex];
  const progress = Math.round(((currentIndex + 1) / TOTAL_QUESTIONS) * 100);

  // 检查是否有已保存的进度
  useEffect(() => {
    if (savedAnswers.length > 0) {
      const answersMap: Record<number, string[]> = {};
      savedAnswers.forEach(ans => {
        answersMap[ans.questionId] = ans.selectedOptions;
      });
      setAnswers(answersMap);
    }
    if (savedPlan) {
      setBusinessPlan(savedPlan);
      setShowResult(true);
    }
  }, []);

  // 监听路由参数
  useEffect(() => {
    // 小程序页面间通信
    const timer = setTimeout(() => {
      if (savedAnswers.length > 0) {
        const answersMap: Record<number, string[]> = {};
        savedAnswers.forEach(ans => {
          answersMap[ans.questionId] = ans.selectedOptions;
        });
        setAnswers(answersMap);
        setCurrentIndex(savedAnswers.length);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // 保存进度到全局变量
  const saveProgress = () => {
    const answersList: UserAnswer[] = Object.entries(answers).map(([questionId, selectedOptions]) => {
      const question = QUESTIONS.find(item => item.id === parseInt(questionId));
      const scores = selectedOptions.map(optId => {
        const option = question?.options.find(o => o.id === optId);
        return option?.score || 0;
      });
      return {
        questionId: parseInt(questionId),
        selectedOptions,
        scores,
      };
    });
    savedAnswers = answersList;
    savedPlan = null;
  };

  // 处理选项选择
  const handleOptionSelect = (optionId: string) => {
    if (currentQuestion.type === 'single') {
      setAnswers(prev => ({
        ...prev,
        [currentQuestion.id]: [optionId],
      }));
    } else {
      // 多选题
      const currentSelected = answers[currentQuestion.id] || [];
      if (currentSelected.includes(optionId)) {
        setAnswers(prev => ({
          ...prev,
          [currentQuestion.id]: currentSelected.filter(id => id !== optionId),
        }));
      } else {
        setAnswers(prev => ({
          ...prev,
          [currentQuestion.id]: [...currentSelected, optionId],
        }));
      }
    }
  };

  // 检查是否已选
  const isSelected = (optionId: string) => {
    return (answers[currentQuestion.id] || []).includes(optionId);
  };

  // 上一题
  const goPrev = () => {
    if (currentIndex > 0) {
      saveProgress();
      setCurrentIndex(prev => prev - 1);
    }
  };

  // 下一题
  const goNext = () => {
    saveProgress();
    if (currentIndex < TOTAL_QUESTIONS - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  // 提交问卷
  const submitQuiz = () => {
    // 验证所有题目是否已作答
    const unanswered = QUESTIONS.filter(item => !answers[item.id] || answers[item.id].length === 0);
    
    if (unanswered.length > 0) {
      Taro.showModal({
        title: '提示',
        content: `还有 ${unanswered.length} 道题目未作答，是否继续提交？`,
        success: (res) => {
          if (res.confirm) {
            generateAndShowResult();
          }
        },
      });
      return;
    }

    generateAndShowResult();
  };

  // 生成并显示结果
  const generateAndShowResult = () => {
    // 转换为标准答案格式
    const answersList: UserAnswer[] = Object.entries(answers).map(([questionId, selectedOptions]) => {
      const question = QUESTIONS.find(item => item.id === parseInt(questionId));
      const scores = selectedOptions.map(optId => {
        const option = question?.options.find(o => o.id === optId);
        return option?.score || 0;
      });
      return {
        questionId: parseInt(questionId),
        selectedOptions,
        scores,
      };
    });

    // 确保所有题目都有答案
    QUESTIONS.forEach(questionItem => {
      if (!answers[questionItem.id] || answers[questionItem.id].length === 0) {
        // 未作答的题目给最低分
        answersList.push({
          questionId: questionItem.id,
          selectedOptions: [],
          scores: [1],
        });
      }
    });

    savedAnswers = answersList;

    // 生成创业规划
    const plan = generateBusinessPlan(answersList);
    savedPlan = plan;
    setBusinessPlan(plan);
    setShowResult(true);
  };

  // 获取维度信息
  const getCategoryInfo = (categoryId: string) => {
    return CATEGORIES.find(c => c.id === categoryId) || { icon: '', color: '#666' };
  };

  // 渲染结果页面
  if (showResult && businessPlan) {
    return (
      <View className="min-h-screen bg-gray-50 pb-safe">
        {/* 结果头部 */}
        <View className="bg-gradient-to-br from-primary to-primary text-white p-6 rounded-b-3xl">
          <View className="text-center">
            <Text className="block text-4xl font-bold mb-2">{businessPlan.overallScore}分</Text>
            <Text className="block text-lg opacity-90 mb-1">您的创业准备度</Text>
            <Text className="block text-2xl font-semibold">{businessPlan.overallLevel}</Text>
          </View>
          <View className="mt-4 bg-primary bg-opacity-20 rounded-xl p-3">
            <Text className="block text-sm leading-relaxed text-white text-opacity-90">
              {businessPlan.overallDescription}
            </Text>
          </View>
        </View>

        <View className="px-4 py-4 space-y-4">
          {/* 维度得分 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <Text className="block text-lg font-semibold text-gray-800 mb-4">各维度评估</Text>
            <View className="space-y-3">
              {businessPlan.categoryScores.map((cat) => (
                <View key={cat.id}>
                  <View className="flex items-center justify-between mb-1">
                    <View className="flex items-center gap-2">
                      <Text className="text-lg">{cat.icon}</Text>
                      <Text className="text-sm font-medium text-gray-700">{cat.name}</Text>
                    </View>
                    <View className="flex items-center gap-2">
                      <Text 
                        className="text-sm font-semibold"
                        style={{ color: cat.color }}
                      >
                        {cat.percentage}%
                      </Text>
                      <Text className="text-xs text-gray-400">({cat.levelText})</Text>
                    </View>
                  </View>
                  <Progress 
                    value={cat.percentage} 
                    className="h-2"
                    style={{ 
                      '--tw-progress-bg': cat.color,
                    } as any}
                  />
                </View>
              ))}
            </View>
          </View>

          {/* SWOT分析 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <Text className="block text-lg font-semibold text-gray-800 mb-4">SWOT分析</Text>
            <View className="grid grid-cols-2 gap-3">
              <View className="bg-green-50 rounded-xl p-3">
                <Text className="block text-sm font-semibold text-green-700 mb-2">优势</Text>
                {businessPlan.strengths.length > 0 ? (
                  businessPlan.strengths.slice(0, 3).map((item, idx) => (
                    <Text key={idx} className="block text-xs text-green-600 leading-relaxed">
                      {item}
                    </Text>
                  ))
                ) : (
                  <Text className="block text-xs text-green-500">暂无明显优势</Text>
                )}
              </View>
              <View className="bg-red-50 rounded-xl p-3">
                <Text className="block text-sm font-semibold text-red-700 mb-2">劣势</Text>
                {businessPlan.weaknesses.length > 0 ? (
                  businessPlan.weaknesses.slice(0, 3).map((item, idx) => (
                    <Text key={idx} className="block text-xs text-red-600 leading-relaxed">
                      {item}
                    </Text>
                  ))
                ) : (
                  <Text className="block text-xs text-red-500">暂无明显劣势</Text>
                )}
              </View>
              <View className="bg-blue-50 rounded-xl p-3">
                <Text className="block text-sm font-semibold text-blue-700 mb-2">机会</Text>
                {businessPlan.opportunities.slice(0, 2).map((item, idx) => (
                  <Text key={idx} className="block text-xs text-blue-600 leading-relaxed">
                    {item}
                  </Text>
                ))}
              </View>
              <View className="bg-orange-50 rounded-xl p-3">
                <Text className="block text-sm font-semibold text-orange-700 mb-2">威胁</Text>
                {businessPlan.threats.slice(0, 2).map((item, idx) => (
                  <Text key={idx} className="block text-xs text-orange-600 leading-relaxed">
                    {item}
                  </Text>
                ))}
              </View>
            </View>
          </View>

          {/* 当前阶段 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <Text className="block text-lg font-semibold text-gray-800 mb-3">当前发展阶段</Text>
            <View className="bg-primary bg-opacity-5 rounded-xl p-3">
              <Text className="block text-primary font-medium">{businessPlan.phaseText}</Text>
            </View>
          </View>

          {/* 时间线 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <Text className="block text-lg font-semibold text-gray-800 mb-4">创业路线图</Text>
            <View className="space-y-4">
              {businessPlan.timeline.map((item, idx) => (
                <View key={idx} className="relative pl-6">
                  <View className="absolute left-2 top-2 w-3 h-3 rounded-full bg-primary"></View>
                  {idx < businessPlan.timeline.length - 1 && (
                    <View className="absolute left-3 top-5 w-0 h-8 bg-primary bg-opacity-20"></View>
                  )}
                  <View>
                    <Text className="block text-sm font-semibold text-gray-800">{item.phase}</Text>
                    <Text className="block text-xs text-gray-500 mb-2">{item.duration}</Text>
                    <View className="space-y-2">
                      {item.tasks.map((task, tIdx) => (
                        <View key={tIdx} className="flex items-start gap-2">
                          <Text className="text-primary text-xs mt-1">*</Text>
                          <Text className="block text-xs text-gray-600 leading-relaxed">{task}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 优先建议 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <Text className="block text-lg font-semibold text-gray-800 mb-4">优先提升建议</Text>
            <View className="space-y-3">
              {businessPlan.recommendations
                .filter(r => r.priority === 'high')
                .slice(0, 3)
                .map((rec, idx) => (
                  <View key={idx} className="bg-orange-50 rounded-xl p-3">
                    <View className="flex items-center gap-2 mb-2">
                      <View className="bg-orange-500 text-white text-xs px-2 py-1 rounded">
                        高优先
                      </View>
                      <Text className="text-sm font-medium text-gray-800">{rec.area}</Text>
                    </View>
                    <Text className="block text-xs text-gray-600 leading-relaxed mb-2">
                      {rec.description}
                    </Text>
                    <View className="space-y-2">
                      {rec.actionSteps.map((step, sIdx) => (
                        <View key={sIdx} className="flex items-start gap-2">
                          <Text className="text-orange-500 text-xs mt-1">{sIdx + 1}.</Text>
                          <Text className="block text-xs text-gray-500">{step}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
            </View>
          </View>

          {/* 风险提示 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <Text className="block text-lg font-semibold text-gray-800 mb-4">风险提示</Text>
            <View className="space-y-2">
              {businessPlan.riskAssessment
                .filter(r => r.level === 'high')
                .map((risk, idx) => (
                  <View key={idx} className="bg-red-50 rounded-xl p-3">
                    <Text className="block text-sm font-medium text-red-700 mb-1">{risk.risk}</Text>
                    <Text className="block text-xs text-red-600">{risk.mitigation}</Text>
                  </View>
                ))}
            </View>
          </View>

          {/* 成功要素 */}
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <Text className="block text-lg font-semibold text-gray-800 mb-4">成功关键要素</Text>
            <View className="flex flex-wrap gap-2">
              {businessPlan.successFactors.map((factor, idx) => (
                <View 
                  key={idx} 
                  className="bg-primary bg-opacity-10 rounded-full px-3 py-2"
                >
                  <Text className="text-xs text-primary font-medium">{factor}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 立即行动 */}
          <View className="bg-gradient-to-br from-primary to-primary rounded-2xl p-4 text-white">
            <Text className="block text-lg font-semibold mb-3">立即开始行动</Text>
            <View className="space-y-2">
              {businessPlan.actionPlan.slice(0, 5).map((action, idx) => (
                <View key={idx} className="flex items-start gap-2">
                  <View className="bg-white bg-opacity-30 rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 mt-1">
                    <Text className="text-xs font-bold">{idx + 1}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="block text-sm font-medium">{action.action}</Text>
                    <Text className="block text-xs text-white text-opacity-70">{action.reason}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 重新测试按钮 */}
          <View className="pb-6">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                savedAnswers = [];
                savedPlan = null;
                setAnswers({});
                setBusinessPlan(null);
                setShowResult(false);
                setCurrentIndex(0);
              }}
            >
              <Text className="text-primary">重新测试</Text>
            </Button>
          </View>
        </View>
      </View>
    );
  }

  // 渲染答题页面
  return (
    <View className="min-h-screen bg-gray-50 flex flex-col pb-safe">
      {/* 顶部进度 */}
      <View className="bg-white px-4 pt-3 pb-4 shadow-sm">
        <View className="flex items-center justify-between mb-2">
          <Text className="text-sm text-gray-500">
            {currentIndex + 1} / {TOTAL_QUESTIONS}
          </Text>
          <View 
            className="px-2 py-1 rounded text-xs"
            style={{ backgroundColor: getCategoryInfo(currentQuestion.category).color + '20' }}
          >
            <Text 
              className="text-xs font-medium"
              style={{ color: getCategoryInfo(currentQuestion.category).color }}
            >
              {currentQuestion.categoryName}
            </Text>
          </View>
        </View>
        <Progress value={progress} className="h-2" />
      </View>

      {/* 题目内容 */}
      <View className="flex-1 px-4 py-6">
        <View className="bg-white rounded-2xl p-5 shadow-sm">
          {/* 题干 */}
          <View className="mb-6">
            <Text className="block text-lg font-semibold text-gray-800 leading-relaxed">
              {currentQuestion.question}
            </Text>
            <View className="flex items-center gap-2 mt-3">
              <View 
                className="px-2 py-1 rounded text-xs"
                style={{ backgroundColor: '#f3f4f6' }}
              >
                <Text className="text-xs text-gray-500">
                  {currentQuestion.type === 'single' ? '单选' : '多选'}
                </Text>
              </View>
              {currentQuestion.required && (
                <View className="px-2 py-1 rounded text-xs" style={{ backgroundColor: '#fef3c7' }}>
                  <Text className="text-xs text-amber-600">必答</Text>
                </View>
              )}
            </View>
          </View>

          {/* 选项列表 */}
          <View className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isOptionSelected = isSelected(option.id);
              const optionLetter = String.fromCharCode(65 + idx); // A, B, C, D...

              return (
                <View
                  key={option.id}
                  className={`relative flex items-start gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    isOptionSelected 
                      ? 'border-primary bg-primary bg-opacity-5' 
                      : 'border-gray-200 bg-gray-50'
                  }`}
                  onClick={() => handleOptionSelect(option.id)}
                >
                  <View 
                    className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                      isOptionSelected 
                        ? 'bg-primary text-white' 
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    <Text 
                      className="text-sm font-semibold"
                      style={{ color: isOptionSelected ? '#fff' : '#666' }}
                    >
                      {optionLetter}
                    </Text>
                  </View>
                  <Text 
                    className={`flex-1 text-sm leading-relaxed ${
                      isOptionSelected ? 'text-gray-800 font-medium' : 'text-gray-600'
                    }`}
                  >
                    {option.text}
                  </Text>
                  {isOptionSelected && (
                    <View className="absolute right-4 top-1/2 -translate-y-1/2">
                      <View className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <Text className="text-white text-xs">*</Text>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* 底部导航 */}
      <View 
        className="bg-white border-t border-gray-100 px-4 py-4"
        style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
      >
        <View className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={goPrev}
            disabled={currentIndex === 0}
          >
            <Text className={currentIndex === 0 ? 'text-gray-300' : 'text-gray-600'}>上一题</Text>
          </Button>
          
          {currentIndex === TOTAL_QUESTIONS - 1 ? (
            <Button
              className="flex-1"
              onClick={submitQuiz}
            >
              <Text className="text-white font-medium">查看报告</Text>
            </Button>
          ) : (
            <Button
              className="flex-1"
              onClick={goNext}
            >
              <Text className="text-white font-medium">
                下一题
              </Text>
            </Button>
          )}
        </View>
        
        {/* 答题进度指示 */}
        <View className="flex justify-center gap-1 mt-3">
          {QUESTIONS.slice(Math.max(0, currentIndex - 5), currentIndex + 6).map((_, idx) => {
            const realIdx = Math.max(0, currentIndex - 5) + idx;
            const isAnswered = answers[QUESTIONS[realIdx]?.id] && answers[QUESTIONS[realIdx]?.id].length > 0;
            const isCurrent = realIdx === currentIndex;
            
            return (
              <View
                key={realIdx}
                className={`w-2 h-2 rounded-full transition-all ${
                  isCurrent ? 'bg-primary w-4' : isAnswered ? 'bg-primary bg-opacity-60' : 'bg-gray-300'
                }`}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default QuizPage;
