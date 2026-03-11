import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';

interface AnnouncementCardProps {
    title: string;
    description: string;
    imageUri: string;
    onPress?: () => void;
}

export function AnnouncementCard({
    title,
    description,
    imageUri,
    onPress
}: AnnouncementCardProps) {
    return (
        <TouchableOpacity
            className="flex-row gap-4 p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm active:scale-[0.98]"
            onPress={onPress}
            activeOpacity={0.8}
        >
            <View className="shadow-lg shadow-black/5 rounded-2xl">
                <Image
                    source={{ uri: imageUri }}
                    className="h-20 w-20 rounded-2xl bg-slate-100 dark:bg-slate-800"
                />
            </View>
            <View className="flex-1 justify-center">
                <Text className="text-slate-900 dark:text-slate-100 text-base font-black tracking-tight mb-1">
                    {title}
                </Text>
                <Text
                    className="text-slate-500 dark:text-slate-400 text-xs leading-5"
                    numberOfLines={4}
                >
                    {description}
                </Text>
            </View>
        </TouchableOpacity>
    );
}
