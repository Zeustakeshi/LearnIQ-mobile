import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Dimensions, FlatList, Image, Pressable, Text, View, ViewToken } from 'react-native';

const { width } = Dimensions.get('window');

type OnboardingItem = {
  id: string;
  title: string;
  highlight: string;
  description: string;
  image: any;
};

const onboardingData: OnboardingItem[] = [
  {
    id: '1',
    title: 'Học tập trực tuyến',
    highlight: 'Lựa chọn tốt nhất cho tất cả mọi người',
    description: '',
    image: require('@/assets/onboarding_1.png'),
  },
  {
    id: '2',
    title: 'Nền tảng tốt nhất cho',
    highlight: 'Người dạy và người học',
    description: '',
    image: require('@/assets/onboarding_2.png'),
  },
  {
    id: '3',
    title: 'Học bất kì nơi đâu, bất cứ lúc nào',
    highlight: 'Tương lai của bạn và hơn thế nữa.',
    description: 'Bắt đầu học ngay!',
    image: require('@/assets/onboarding_3.png'),
  },
];

export default function Onboarding() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index || 0);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      router.push('/(auth)/login');
    }
  };

  const renderItem = ({ item }: { item: OnboardingItem }) => (
    <View style={{ width }} className="items-center justify-center px-8 bg-white">
      <Text className='text-4xl font-semibold text-primary-600 mb-8'>LearnIQ</Text>
      <View className="mb-8 h-80 w-full items-center justify-center">
        <Image source={item.image} className="h-full w-full" resizeMode="contain" />
      </View>
      <View className="items-center">
        <Text className="mb-4 text-center text-xl text-gray-600">{item.title}</Text>
        <Text className="text-center text-3xl font-bold text-gray-900">{item.highlight}</Text>
        {item.description ? (
          <Text className="mt-4 text-center text-lg text-gray-700">{item.description}</Text>
        ) : null}
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-white ">
      <FlatList
        ref={flatListRef}
        data={onboardingData}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />

      <View className="absolute bottom-16  w-full items-center px-8">

        <View className="mb-8 flex-row">
          {onboardingData.map((_, index) => (
            <View
              key={index}
              className={`mx-1 h-2 rounded-full ${index === currentIndex ? 'bg-primary-600 w-8' : 'w-2 bg-gray-300'
                }`}
            />
          ))}
        </View>

        <Pressable
          onPress={handleNext}
          className="border-primary-600 h-16 w-16 items-center justify-center rounded-full border-4 bg-white">
          <Feather name="arrow-right" size={24} className="text-primary-600" color="#2563eb" />
        </Pressable>
      </View>

      <StatusBar style="dark" />
    </View>
  );
}
