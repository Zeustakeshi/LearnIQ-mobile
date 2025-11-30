import { cn } from "@/lib/cn";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

type Props = {
    className?: string;
    children: ReactNode;
    showBackButon?: boolean;
    rightItem?: ReactNode
};

const SceenHeaderBack = ({
    className,
    children,
    showBackButon = true,
    rightItem
}: Props) => {
    return (
        <View className="flex-row justify-between items-center">

            <View
                className={cn(
                    "flex-row justify-start items-center gap-2 py-4 ",
                    className
                )}
            >
                {showBackButon && (
                    <Pressable
                        onPress={() => router.back()}
                    >
                        <Ionicons name="chevron-back" size={24} color="black" />
                    </Pressable>
                )}
                <Text className="text-xl font-semibold">{children}</Text>
            </View>
            {rightItem}
        </View>
    );
};

export default SceenHeaderBack;