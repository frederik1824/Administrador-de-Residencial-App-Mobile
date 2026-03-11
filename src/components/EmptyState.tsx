import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

interface EmptyStateProps {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
    icon,
    title,
    description,
    actionLabel,
    onAction
}) => {
    return (
        <View className="flex-col items-center justify-center p-12 bg-soft-blue/30 dark:bg-slate-900/40 rounded-4xl border border-dashed border-slate-200/50 dark:border-slate-800">
            <View className="bg-white dark:bg-slate-800 size-20 items-center justify-center rounded-3xl shadow-lg shadow-black/5 mb-6">
                <Ionicons name={icon} size={36} color="#94a3b8" />
            </View>
            <Text className="text-slate-900 dark:text-slate-100 text-xl font-black tracking-tight text-center">
                {title}
            </Text>
            <Text className="text-slate-500 dark:text-slate-400 text-sm font-bold text-center mt-3 leading-tight px-2">
                {description}
            </Text>

            {actionLabel && onAction && (
                <TouchableOpacity
                    activeOpacity={0.7}
                    className="mt-8 bg-primary px-8 py-3 rounded-2xl shadow-lg shadow-primary/30"
                    onPress={onAction}
                >
                    <Text className="text-white font-black text-sm tracking-tight">
                        {actionLabel}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

export default EmptyState;
