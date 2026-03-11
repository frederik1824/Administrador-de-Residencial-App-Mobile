import React, { useRef } from 'react';
import {
    TouchableOpacity,
    Text,
    ActivityIndicator,
    StyleProp,
    ViewStyle,
    TextStyle,
    Animated,
    View
} from 'react-native';

interface CustomButtonProps {
    title: string;
    onPress: () => void;
    isLoading?: boolean;
    disabled?: boolean;
    type?: 'primary' | 'secondary' | 'danger' | 'outline';
    style?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
    icon?: React.ReactNode;
}

export const CustomButton = ({
    title,
    onPress,
    isLoading = false,
    disabled = false,
    type = 'primary',
    style,
    textStyle,
    icon
}: CustomButtonProps) => {

    // Scale animation for press feedback
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.96,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 4,
            useNativeDriver: true,
        }).start();
    };

    // Determine styles based on type and state
    let bgClass = '';
    let textClass = '';
    let borderClass = '';

    const isDisabled = disabled || isLoading;

    switch (type) {
        case 'primary':
            bgClass = isDisabled ? 'bg-primary/50' : 'bg-primary';
            textClass = 'text-white';
            break;
        case 'secondary':
            bgClass = isDisabled ? 'bg-slate-200 dark:bg-slate-800/50' : 'bg-slate-100 dark:bg-slate-800';
            textClass = 'text-slate-900 dark:text-slate-100';
            break;
        case 'danger':
            bgClass = isDisabled ? 'bg-red-500/50' : 'bg-red-500';
            textClass = 'text-white';
            break;
        case 'outline':
            bgClass = 'bg-transparent';
            borderClass = isDisabled ? 'border-2 border-slate-300 dark:border-slate-700' : 'border-2 border-primary';
            textClass = isDisabled ? 'text-slate-400' : 'text-primary';
            break;
    }

    return (
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
                className={`flex-row justify-center items-center h-14 rounded-3xl px-6 shadow-md ${bgClass} ${borderClass}`}
                style={style}
                onPress={onPress}
                disabled={isDisabled}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                activeOpacity={0.9}
            >
                {isLoading ? (
                    <ActivityIndicator color={type === 'outline' ? '#137fec' : '#ffffff'} />
                ) : (
                    <View className="flex-row items-center justify-center">
                        {icon && <View className="mr-3">{icon}</View>}
                        <Text className={`font-black text-base tracking-tight ${textClass}`} style={textStyle}>
                            {title}
                        </Text>
                    </View>
                )}
            </TouchableOpacity>
        </Animated.View>
    );
};
