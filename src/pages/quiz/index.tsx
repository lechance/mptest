import { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import { QUESTIONS, CATEGORIES, TOTAL_QUESTIONS, UserAnswer } from '../../data/questions';
import { generateStartupReport, StartupReport } from '../../data/business-plan';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';
import { Checkbox } from '../../components/ui/checkbox';
import './index.css';

export default function QuizPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [report, setReport] = useState<StartupReport | null>(null);

  const currentQuestion = QUESTIONS[currentIndex];
  const progress = ((currentIndex + 1) / TOTAL_QUESTIONS) * 100;
  const categoryInfo = CATEGORIES.find(c => c.id === currentQuestion?.category);

  // 计算当前维度的答题进度
  const categoryProgress = useMemo(() => {
    const categoryQuestions = QUESTIONS.filter(q => q.category === currentQuestion?.category);
    const answeredInCategory = categoryQuestions.filter(q => 
      answers.some(a => a.questionId === q.id)
    ).length;
    return {
      current: answeredInCategory,
      total: categoryQuestions.length,
    };
  }, [currentIndex, answers]);

  const handleOptionSelect = (optionId: string) => {
    if (currentQuestion.type === 'single' || currentQuestion.type === 'scale') {
      setSelectedOptions([optionId]);
    } else {
      // 多选题
      setSelectedOptions(prev => {
        if (prev.includes(optionId)) {
          return prev.filter(id => id !== optionId);
        }
        return [...prev, optionId];
      });
    }
  };

  const handleNext = () => {
    if (selectedOptions.length === 0) return;

    // 计算得分
    const scores = selectedOptions.map(optId => {
      const option = currentQuestion.options.find(o => o.id === optId);
      return option ? option.score : 0;
    });

    // 保存答案
    setAnswers(prev => {
      const existingIndex = prev.findIndex(a => a.questionId === currentQuestion.id);
      if (existingIndex >= 0) {
        const newAnswers = [...prev];
        newAnswers[existingIndex] = {
          questionId: currentQuestion.id,
          selectedOptions,
          scores,
        };
        return newAnswers;
      }
      return [...prev, {
        questionId: currentQuestion.id,
        selectedOptions,
        scores,
      }];
    });

    // 移动到下一题或生成报告
    if (currentIndex < TOTAL_QUESTIONS - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOptions([]);
    } else {
      // 生成报告
      const newAnswers = answers.filter(a => a.questionId !== currentQuestion.id);
      newAnswers.push({
        questionId: currentQuestion.id,
        selectedOptions,
        scores,
      });
      const newReport = generateStartupReport(newAnswers);
      setReport(newReport);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      // 恢复上一题的答案
      const prevAnswer = answers.find(a => a.questionId === QUESTIONS[currentIndex - 1].id);
      if (prevAnswer) {
        setSelectedOptions(prevAnswer.selectedOptions);
      } else {
        setSelectedOptions([]);
      }
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setAnswers([]);
    setSelectedOptions([]);
    setReport(null);
  };

  const isOptionSelected = (optionId: string) => selectedOptions.includes(optionId);
  const canProceed = selectedOptions.length > 0;
  const isLastQuestion = currentIndex === TOTAL_QUESTIONS - 1;

  // 渲染报告页面
  if (report) {
    return (
      <View className="min-h-screen bg-gray-50 pb-safe">
        <ScrollView scrollY className="h-screen">
          <View className="px-4 py-6">
            {/* 报告头部 */}
            <View className="text-center mb-6">
              <Text className="block text-2xl font-bold text-gray-900 mb-2">
                您的创业评测报告
              </Text>
              <View 
                className="inline-block px-4 py-2 rounded-full"
                style={{ backgroundColor: report.stageInfo.color + '20' }}
              >
                <Text 
                  className="text-lg font-bold"
                  style={{ color: report.stageInfo.color }}
                >
                  {report.stageInfo.title}
                </Text>
              </View>
            </View>

            {/* 综合评分卡片 */}
            <Card className="mb-4">
              <CardContent className="p-4">
                <View className="flex items-center justify-between mb-2">
                  <Text className="text-sm text-gray-600">综合评分</Text>
                  <Text className="text-2xl font-bold text-primary">
                    {report.percentage.toFixed(1)}%
                  </Text>
                </View>
                <Progress value={report.percentage} className="h-2" />
                <Text className="block text-sm text-gray-500 mt-2">
                  {report.totalScore} / {report.totalMaxScore} 分
                </Text>
              </CardContent>
            </Card>

            {/* 阶段说明 */}
            <Card className="mb-4">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-gray-900 mb-2">
                  阶段解读
                </Text>
                <Text className="block text-sm text-gray-600 leading-relaxed">
                  {report.stageInfo.desc}
                </Text>
              </CardContent>
            </Card>

            {/* 各维度得分 */}
            <Card className="mb-4">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-gray-900 mb-3">
                  能力雷达图
                </Text>
                <View className="space-y-3">
                  {report.categoryScores.map(cat => (
                    <View key={cat.id} className="flex items-center gap-3">
                      <Text className="text-lg w-6 text-center">{cat.icon}</Text>
                      <View className="flex-1">
                        <View className="flex justify-between mb-1">
                          <Text className="text-sm text-gray-700">{cat.name}</Text>
                          <Text className="text-sm font-medium" style={{ color: cat.color }}>
                            {cat.percentage.toFixed(0)}%
                          </Text>
                        </View>
                        <Progress 
                          value={cat.percentage} 
                          className="h-2"
                          style={{ '--tw-progress-color': cat.color } as any}
                        />
                      </View>
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>

            {/* SWOT分析 */}
            <Card className="mb-4">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-gray-900 mb-3">
                  SWOT分析
                </Text>
                
                <View className="grid grid-cols-2 gap-3">
                  {/* 优势 */}
                  <View className="bg-green-50 rounded-xl p-3">
                    <View className="flex items-center gap-2 mb-2">
                      <View className="w-2 h-2 rounded-full bg-green-500" />
                      <Text className="text-sm font-semibold text-green-700">优势</Text>
                    </View>
                    {report.swot.strengths.slice(0, 3).map((s, i) => (
                      <Text key={i} className="block text-xs text-green-600 leading-relaxed">
                        • {s}
                      </Text>
                    ))}
                  </View>

                  {/* 劣势 */}
                  <View className="bg-red-50 rounded-xl p-3">
                    <View className="flex items-center gap-2 mb-2">
                      <View className="w-2 h-2 rounded-full bg-red-500" />
                      <Text className="text-sm font-semibold text-red-700">劣势</Text>
                    </View>
                    {report.swot.weaknesses.slice(0, 3).map((w, i) => (
                      <Text key={i} className="block text-xs text-red-600 leading-relaxed">
                        • {w}
                      </Text>
                    ))}
                  </View>

                  {/* 机会 */}
                  <View className="bg-blue-50 rounded-xl p-3">
                    <View className="flex items-center gap-2 mb-2">
                      <View className="w-2 h-2 rounded-full bg-blue-500" />
                      <Text className="text-sm font-semibold text-blue-700">机会</Text>
                    </View>
                    {report.swot.opportunities.slice(0, 3).map((o, i) => (
                      <Text key={i} className="block text-xs text-blue-600 leading-relaxed">
                        • {o}
                      </Text>
                    ))}
                  </View>

                  {/* 威胁 */}
                  <View className="bg-orange-50 rounded-xl p-3">
                    <View className="flex items-center gap-2 mb-2">
                      <View className="w-2 h-2 rounded-full bg-orange-500" />
                      <Text className="text-sm font-semibold text-orange-700">威胁</Text>
                    </View>
                    {report.swot.threats.slice(0, 3).map((t, i) => (
                      <Text key={i} className="block text-xs text-orange-600 leading-relaxed">
                        • {t}
                      </Text>
                    ))}
                  </View>
                </View>
              </CardContent>
            </Card>

            {/* 创业路线图 */}
            <Card className="mb-4">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-gray-900 mb-3">
                  四阶段创业路线图
                </Text>
                <View className="space-y-4">
                  {report.timeline.map((phase, index) => (
                    <View key={index} className="flex gap-3">
                      <View className="flex flex-col items-center">
                        <View className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </View>
                        {index < report.timeline.length - 1 && (
                          <View className="w-1 flex-1 bg-gray-200 my-2" />
                        )}
                      </View>
                      <View className="flex-1 pb-4">
                        <View className="flex items-center gap-2 mb-1">
                          <Text className="text-sm font-semibold text-gray-900">{phase.title}</Text>
                          <Text className="text-xs text-gray-500">{phase.duration}</Text>
                        </View>
                        <View className="space-y-2">
                          {phase.tasks.slice(0, 3).map((task, i) => (
                            <Text key={i} className="block text-xs text-gray-600">
                              • {task}
                            </Text>
                          ))}
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>

            {/* 高优先级建议 */}
            <Card className="mb-4">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-gray-900 mb-3">
                  高优先级提升建议
                </Text>
                <View className="space-y-3">
                  {report.priorityAdvice.map((advice, index) => (
                    <View key={index} className="bg-gray-50 rounded-xl p-3">
                      <View className="flex items-center gap-2 mb-2">
                        <Text className="text-lg">{advice.icon}</Text>
                        <Text className="text-sm font-semibold text-gray-900">{advice.title}</Text>
                      </View>
                      <View className="space-y-2">
                        {advice.suggestions.map((s, i) => (
                          <Text key={i} className="block text-xs text-gray-600">
                            {i + 1}. {s}
                          </Text>
                        ))}
                      </View>
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>

            {/* 风险提示 */}
            {report.riskWarnings.length > 0 && (
              <Card className="mb-4">
                <CardContent className="p-4">
                  <Text className="block text-base font-semibold text-gray-900 mb-3">
                    风险提示
                  </Text>
                  <View className="space-y-3">
                    {report.riskWarnings.map((risk, index) => (
                      <View key={index} className="bg-orange-50 rounded-xl p-3">
                        <View className="flex items-center gap-2 mb-1">
                          <View 
                            className="px-2 py-1 rounded text-xs font-bold"
                            style={{ 
                              backgroundColor: risk.level === '高' ? '#DC2626' : risk.level === '中' ? '#D97706' : '#059669',
                              color: 'white'
                            }}
                          >
                            {risk.level}
                          </View>
                          <Text className="text-sm font-semibold text-gray-900">{risk.title}</Text>
                        </View>
                        <Text className="block text-xs text-gray-600 mb-1">{risk.description}</Text>
                        <Text className="block text-xs text-orange-600">应对: {risk.mitigation}</Text>
                      </View>
                    ))}
                  </View>
                </CardContent>
              </Card>
            )}

            {/* 成功关键要素 */}
            <Card className="mb-4">
              <CardContent className="p-4">
                <Text className="block text-base font-bold text-gray-900 mb-3">
                  成功关键要素
                </Text>
                <View className="flex flex-wrap gap-2">
                  {report.successFactors.map((factor, index) => (
                    <View key={index} className="bg-blue-100 rounded-full px-3 py-2">
                      <Text className="text-sm font-semibold text-blue-800">{factor.title}</Text>
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>

            {/* 立即行动计划 */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <Text className="block text-base font-semibold text-gray-900 mb-3">
                  立即行动计划
                </Text>
                <View className="space-y-3">
                  {report.immediateActions.map((action, index) => (
                    <View key={index} className="flex gap-3">
                      <View 
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0"
                        style={{ 
                          backgroundColor: action.priority === '高' ? '#EF4444' : action.priority === '中' ? '#F59E0B' : '#10B981'
                        }}
                      >
                        {index + 1}
                      </View>
                      <View className="flex-1">
                        <Text className="block text-sm font-medium text-gray-900">{action.action}</Text>
                        <Text className="block text-xs text-gray-500 mt-1">
                          {action.reason} | 截止: {action.deadline}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>

            {/* 重新测试按钮 */}
            <View className="text-center mb-6">
              <Button variant="outline" onClick={handleRestart} className="px-8">
                <Text>重新测试</Text>
              </Button>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 pb-safe">
      {/* 顶部进度 */}
      <View className="sticky top-0 bg-white shadow-sm z-10 px-4 py-3">
        <View className="flex items-center justify-between mb-2">
          <Text className="text-base font-semibold text-gray-800">
            第 {currentIndex + 1} / {TOTAL_QUESTIONS} 题
          </Text>
          <View className="flex items-center gap-2">
            <Text className="text-xl">{categoryInfo?.icon}</Text>
            <Text className="text-base font-bold" style={{ color: categoryInfo?.color }}>
              {categoryInfo?.name}
            </Text>
          </View>
        </View>
        <Progress value={progress} className="h-2" />
        
        {/* 维度内进度 */}
        <View className="mt-2">
          <View className="flex justify-between">
            <Text className="text-xs text-gray-400">本维度进度</Text>
            <Text className="text-xs text-gray-400">
              {categoryProgress.current} / {categoryProgress.total}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView scrollY className="h-screen px-4 py-6" style={{ paddingBottom: '120px' }}>
        {/* 题目卡片 */}
        <Card className="mb-6">
          <CardContent className="p-4">
            {/* 问题类型标签 */}
            <View className="flex items-center gap-2 mb-3">
              <View 
                className="px-3 py-1 rounded text-sm font-semibold"
                style={{ backgroundColor: (categoryInfo?.color || '#3B82F6') + '20', color: categoryInfo?.color || '#3B82F6' }}
              >
                {currentQuestion.type === 'single' ? '单选题' : currentQuestion.type === 'multiple' ? '多选题' : '量表题'}
              </View>
              {currentQuestion.required && (
                <Text className="text-sm font-semibold text-red-600">* 必答</Text>
              )}
            </View>

            {/* 题目内容 */}
            <Text className="block text-lg font-medium text-gray-900 mb-2">
              {currentQuestion.question}
            </Text>
            
            {currentQuestion.subText && (
              <Text className="block text-sm text-gray-500 mb-4">
                {currentQuestion.subText}
              </Text>
            )}

            {/* 选项列表 */}
            <View className="space-y-2">
              {currentQuestion.options.map((option) => {
                const isSelected = isOptionSelected(option.id);
                return (
                  <View
                    key={option.id}
                    onClick={() => handleOptionSelect(option.id)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      isSelected 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <View className="flex items-center gap-3">
                      {currentQuestion.type === 'multiple' ? (
                        <Checkbox 
                          checked={isSelected} 
                          className="flex-shrink-0"
                        />
                      ) : (
                        <View 
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-300 bg-white'
                          }`}
                        >
                          {isSelected && (
                            <View className="w-2 h-2 rounded-full bg-white" />
                          )}
                        </View>
                      )}
                      <Text className={`text-base flex-1 ${isSelected ? 'text-blue-700 font-semibold' : 'text-gray-800'}`}>
                        {option.text}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </CardContent>
        </Card>

        {/* 题目导航指示 */}
        <View className="flex flex-wrap justify-center gap-1 mb-4">
          {QUESTIONS.filter(q => q.category === currentQuestion.category).map((q) => {
            const answer = answers.find(a => a.questionId === q.id);
            const isCurrent = q.id === currentQuestion.id;
            return (
              <View
                key={q.id}
                className={`w-2 h-2 rounded-full ${
                  isCurrent ? 'bg-primary' : answer ? 'bg-green-500' : 'bg-gray-300'
                }`}
              />
            );
          })}
        </View>

        {/* 维度说明 */}
        <Card className="mb-6">
          <CardContent className="p-3">
            <View className="flex items-center gap-2 mb-1">
              <Text className="text-lg">{categoryInfo?.icon}</Text>
              <Text className="text-sm font-semibold text-gray-900">{categoryInfo?.name}</Text>
            </View>
            <Text className="block text-xs text-gray-500">{categoryInfo?.desc}</Text>
          </CardContent>
        </Card>
      </ScrollView>

      {/* 底部导航按钮 */}
      <View 
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-20"
        style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}
      >
        <View className="flex gap-3">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex-1"
          >
            <Text>上一题</Text>
          </Button>
          <Button
            onClick={handleNext}
            disabled={!canProceed}
            className="flex-1"
          >
            <Text>{isLastQuestion ? '查看报告' : '下一题'}</Text>
          </Button>
        </View>
      </View>
    </View>
  );
}
