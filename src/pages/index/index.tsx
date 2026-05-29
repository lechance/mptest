import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { Button } from '@/components/ui/button';
import { 
  Rocket, 
  Target, 
  TrendingUp, 
  Users, 
  Award,
  ChevronRight,
  Sparkles
} from 'lucide-react-taro';
import './index.css';

const IndexPage = () => {
  const features = [
    {
      icon: <Target size={24} color="#3B82F6" />,
      title: '10大维度测评',
      desc: '全面覆盖创业必备能力',
      color: '#3B82F6',
    },
    {
      icon: <TrendingUp size={24} color="#10B981" />,
      title: '100道科学题目',
      desc: '专业创业能力评估体系',
      color: '#10B981',
    },
    {
      icon: <Users size={24} color="#8B5CF6" />,
      title: '个性化报告',
      desc: '生成专属创业规划方案',
      color: '#8B5CF6',
    },
    {
      icon: <Award size={24} color="#F59E0B" />,
      title: '行动路线图',
      desc: '清晰的阶段目标与建议',
      color: '#F59E0B',
    },
  ];

  const startQuiz = () => {
    Taro.navigateTo({
      url: '/pages/quiz/index',
    });
  };

  return (
    <View className="min-h-screen bg-gray-50 pb-safe">
      {/* 顶部区域 */}
      <View className="bg-gradient-to-br from-primary via-primary to-primary px-5 pt-12 pb-10 rounded-b-3xl">
        <View className="text-center">
          <View className="inline-flex items-center justify-center w-20 h-20 bg-white bg-opacity-20 rounded-2xl mb-4">
            <Rocket size={40} color="#fff" />
          </View>
          <Text className="block text-2xl font-bold text-white mb-2">
            一人公司创业评测
          </Text>
          <Text className="block text-sm text-white text-opacity-80 leading-relaxed px-4">
            发现你的创业潜力，制定专属创业规划
          </Text>
        </View>
      </View>

      {/* 功能介绍 */}
      <View className="px-4 -mt-6">
        <View className="bg-white rounded-2xl p-4 shadow-lg">
          <View className="grid grid-cols-2 gap-3">
            {features.map((item, index) => (
              <View key={index} className="bg-gray-50 rounded-xl p-3">
                <View 
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-2"
                  style={{ backgroundColor: item.color + '15' }}
                >
                  {item.icon}
                </View>
                <Text className="block text-sm font-semibold text-gray-800 mb-1">
                  {item.title}
                </Text>
                <Text className="block text-xs text-gray-500">
                  {item.desc}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* 评测维度 */}
      <View className="px-4 mt-6">
        <Text className="block text-base font-semibold text-gray-800 mb-3">
          评测十大维度
        </Text>
        <View className="bg-white rounded-2xl p-4 shadow-sm">
          <View className="flex flex-wrap gap-2">
            {[
              { name: '个人背景', icon: '👤', color: '#3B82F6' },
              { name: '技能评估', icon: '💪', color: '#10B981' },
              { name: '心理特质', icon: '🧠', color: '#8B5CF6' },
              { name: '资源网络', icon: '🌐', color: '#F59E0B' },
              { name: '财务状况', icon: '💰', color: '#EF4444' },
              { name: '市场洞察', icon: '🔍', color: '#06B6D4' },
              { name: '产品构思', icon: '🚀', color: '#EC4899' },
              { name: '营销策略', icon: '📢', color: '#84CC16' },
              { name: '运营管理', icon: '⚙️', color: '#6366F1' },
              { name: '目标愿景', icon: '🎯', color: '#14B8A6' },
            ].map((item, idx) => (
              <View 
                key={idx}
                className="flex items-center gap-2 bg-gray-50 rounded-full px-3 py-2"
              >
                <Text className="text-sm">{item.icon}</Text>
                <Text className="text-xs font-medium text-gray-700">{item.name}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* 适合人群 */}
      <View className="px-4 mt-6">
        <Text className="block text-base font-semibold text-gray-800 mb-3">
          你是否也有这些困惑？
        </Text>
        <View className="space-y-2">
          {[
            '想创业但不知道从何开始',
            '不确定自己是否适合创业',
            '已有想法但缺乏系统规划',
            '想要评估自己的创业准备度',
            '需要一份可执行的创业方案',
          ].map((item, idx) => (
            <View key={idx} className="flex items-center gap-3 bg-white rounded-xl p-3 shadow-sm">
              <View className="w-6 h-6 rounded-full bg-primary bg-opacity-10 flex items-center justify-center flex-shrink-0">
                <Sparkles size={14} color="#3B82F6" />
              </View>
              <Text className="block text-sm text-gray-600">{item}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 开始按钮 */}
      <View className="px-4 mt-8 mb-6">
        <Button 
          className="w-full h-14 bg-gradient-to-r from-primary to-primary rounded-xl shadow-lg"
          onClick={startQuiz}
        >
          <View className="flex items-center gap-2">
            <Rocket size={20} color="#fff" />
            <Text className="text-white text-base font-semibold">开始创业评测</Text>
            <ChevronRight size={18} color="#fff" />
          </View>
        </Button>
        <Text className="block text-xs text-gray-400 text-center mt-3">
          约需 10-15 分钟 | 100道题目
        </Text>
      </View>

      {/* 底部说明 */}
      <View className="px-4 pb-6">
        <View className="bg-gray-100 rounded-xl p-3">
          <Text className="block text-xs text-gray-500 text-center leading-relaxed">
            本评测基于创业学、管理学、心理学等学科理论设计，
            帮助您全面了解自身创业能力与准备情况。
          </Text>
        </View>
      </View>
    </View>
  );
};

export default IndexPage;
