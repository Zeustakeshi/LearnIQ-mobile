import TabIcon from '@/components/ui/TabIcon';
import TabLabel from '@/components/ui/TabLabel';
import {
    Feather, Octicons
} from "@expo/vector-icons";
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { Tabs } from 'expo-router';
export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#3b82f6',
                tabBarInactiveTintColor: '#94a3b8',
                tabBarStyle: {
                    height: 65,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 0,
                    backgroundColor: "#fff",
                    borderColor: "#e2e8f0",
                    shadowColor: "#334155",

                },
                animation: "shift",
                tabBarLabel: (props) => <TabLabel {...props} />,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Trang chủ',
                    tabBarIcon: (props) =>
                        <TabIcon
                            Icon={Octicons}
                            iconName="home"
                            {...props}
                            size={20}
                        />
                }}
            />

            <Tabs.Screen
                name="myCourse"
                options={{
                    title: 'Khóa học',
                    tabBarIcon: (props) =>
                        <TabIcon
                            Icon={Feather}
                            iconName="book"
                            {...props}
                            size={20}
                        />
                }}
            />

            <Tabs.Screen
                name="chat"
                options={{
                    title: 'AI Chat',
                    tabBarIcon: (props) =>
                        <TabIcon
                            Icon={Feather}
                            iconName="message-circle"
                            {...props}
                            size={20}
                        />
                }}
            />

            <Tabs.Screen
                name="completion"
                options={{
                    title: 'Completion',
                    tabBarIcon: (props) =>
                        <TabIcon
                            Icon={Feather}
                            iconName="edit"
                            {...props}
                            size={20}
                        />
                }}
            />


            <Tabs.Screen
                name="practices"
                options={{
                    title: 'Luyện tập',
                    tabBarIcon: (props) =>
                        <TabIcon
                            Icon={FontAwesome6}
                            iconName="dumbbell"
                            {...props}
                            size={20}
                        />
                }}
            />




            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Tôi',
                    tabBarIcon: (props) =>
                        <TabIcon
                            Icon={Feather}
                            iconName="user"
                            {...props}
                            size={20}
                        />
                }}
            />
        </Tabs>
    );
}


