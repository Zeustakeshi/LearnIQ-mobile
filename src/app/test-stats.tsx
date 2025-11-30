import React from 'react';
import { Dimensions, ScrollView, Text, View } from 'react-native';
import { BarChart, LineChart, PieChart, ProgressChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';

const screenWidth = Dimensions.get('window').width;

export default function TestStatsScreen() {
    const chartConfig = {
        backgroundGradientFrom: '#ffffff',
        backgroundGradientTo: '#ffffff',
        color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
        strokeWidth: 2,
        barPercentage: 0.7,
        useShadowColorFromDataset: false,
    };

    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            <ScrollView className="p-6">
                <Text className="text-2xl font-bold mb-6">Test Charts</Text>

                {/* Line Chart */}
                <View className="bg-white rounded-2xl p-4 mb-6">
                    <Text className="text-lg font-bold mb-4">Line Chart</Text>
                    <LineChart
                        data={{
                            labels: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
                            datasets: [
                                {
                                    data: [70, 75, 80, 65, 85, 78, 82],
                                },
                            ],
                        }}
                        width={screenWidth - 80}
                        height={220}
                        chartConfig={chartConfig}
                        bezier
                        style={{
                            borderRadius: 16,
                        }}
                    />
                </View>

                {/* Bar Chart */}
                <View className="bg-white rounded-2xl p-4 mb-6">
                    <Text className="text-lg font-bold mb-4">Bar Chart</Text>
                    <BarChart
                        data={{
                            labels: ['JS', 'React', 'Python', 'Node'],
                            datasets: [
                                {
                                    data: [85, 72, 90, 68],
                                },
                            ],
                        }}
                        width={screenWidth - 80}
                        height={220}
                        yAxisLabel=""
                        yAxisSuffix="%"
                        chartConfig={chartConfig}
                        style={{
                            borderRadius: 16,
                        }}
                        showValuesOnTopOfBars
                    />
                </View>

                {/* Pie Chart */}
                <View className="bg-white rounded-2xl p-4 mb-6">
                    <Text className="text-lg font-bold mb-4">Pie Chart</Text>
                    <PieChart
                        data={[
                            { name: 'JS', score: 85, color: '#FF6B6B', legendFontColor: '#6B7280', legendFontSize: 12 },
                            { name: 'React', score: 72, color: '#4ECDC4', legendFontColor: '#6B7280', legendFontSize: 12 },
                            { name: 'Python', score: 90, color: '#45B7D1', legendFontColor: '#6B7280', legendFontSize: 12 },
                            { name: 'Node', score: 68, color: '#FFA07A', legendFontColor: '#6B7280', legendFontSize: 12 },
                        ]}
                        width={screenWidth - 80}
                        height={220}
                        chartConfig={chartConfig}
                        accessor="score"
                        backgroundColor="transparent"
                        paddingLeft="15"
                        absolute
                    />
                </View>

                {/* Progress Chart */}
                <View className="bg-white rounded-2xl p-4 mb-6">
                    <Text className="text-lg font-bold mb-4">Progress Chart</Text>
                    <ProgressChart
                        data={{
                            labels: ['JS', 'React', 'Python', 'Node'],
                            data: [0.65, 0.45, 0.80, 0.30],
                        }}
                        width={screenWidth - 80}
                        height={220}
                        strokeWidth={16}
                        radius={32}
                        chartConfig={chartConfig}
                        hideLegend={false}
                    />
                </View>

                <Text className="text-center text-gray-500 mb-6">
                    Nếu bạn thấy các biểu đồ ở trên, charts đang hoạt động!
                </Text>
            </ScrollView>
        </SafeAreaView>
    );
}
