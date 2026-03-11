import React, { useState, useRef } from 'react';
import {
    View,
    TextInput,
    Text,
    TouchableOpacity,
    TextInputProps,
    Animated,
    Platform
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

interface CustomInputProps extends TextInputProps {
    label: string;
    error?: string;
    icon?: keyof typeof Ionicons.glyphMap;
    isPassword?: boolean;
}

export const CustomInput = ({
    label,
    error,
    icon,
    isPassword,
    onFocus,
    onBlur,
    ...props
}: CustomInputProps) => {
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    // Animation value for focus state (border color / active label)
    const focusAnim = useRef(new Animated.Value(0)).current;

    const handleFocus = (e: any) => {
        setIsFocused(true);
        Animated.timing(focusAnim, {
            toValue: 1,
            duration: 150,
            useNativeDriver: false,
        }).start();
        onFocus && onFocus(e);
    };

    const handleBlur = (e: any) => {
        setIsFocused(false);
        Animated.timing(focusAnim, {
            toValue: 0,
            duration: 150,
            useNativeDriver: false,
        }).start();
        onBlur && onBlur(e);
    };

    const hasError = !!error;
    const isSuccess = !hasError && props.value && props.value.length > 0 && !isFocused;

    // Interpolate colors based on state
    const borderColor = hasError
        ? '#ef4444' // red-500
        : focusAnim.interpolate({
            inputRange: [0, 1],
            outputRange: ['#e2e8f0', '#137fec'] // slate-200 to primary
        });

    const iconColor = hasError
        ? '#ef4444'
        : isFocused
            ? '#137fec'
            : '#94a3b8'; // slate-400

    return (
        <View className="mb-5">
            <Text className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2 ml-1">
                {label}
            </Text>

            <Animated.View style={{ borderColor, borderWidth: isFocused ? 1.5 : 1 }} className="flex-row items-center w-full rounded-2xl bg-white dark:bg-slate-900 h-16 px-5 shadow-sm shadow-black/5">
                {icon && (
                    <Ionicons
                        name={icon}
                        size={20}
                        color={iconColor as string}
                        className="mr-2"
                    />
                )}

                <TextInput
                    className="flex-1 text-slate-900 dark:text-slate-100 font-medium h-full"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={isPassword && !isPasswordVisible}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    {...props}
                    style={[props.style, Platform.OS === 'web' && { outlineStyle: 'none' } as any]}
                />

                {isPassword && (
                    <TouchableOpacity
                        onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                        className="p-2 -mr-2"
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
                            size={20}
                            color="#94a3b8"
                        />
                    </TouchableOpacity>
                )}

                {isSuccess && !isPassword && (
                    <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                )}
            </Animated.View>

            {hasError && (
                <View className="flex-row items-center mt-1.5 ml-1">
                    <Ionicons name="alert-circle" size={12} color="#ef4444" />
                    <Text className="text-red-500 text-xs ml-1 font-medium">{error}</Text>
                </View>
            )}
        </View>
    );
};
