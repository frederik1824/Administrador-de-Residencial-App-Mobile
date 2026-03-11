import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInLeft, Layout } from 'react-native-reanimated';

interface PaymentCardProps {
    title: string;
    dueDate: string;
    amount: string;
    status: string;
    icon: keyof typeof Ionicons.glyphMap;
    index: number;
    onPayPress: () => void;
    onReceiptPress: () => void;
    payButtonText?: string;
}

const PaymentCard: React.FC<PaymentCardProps> = ({
    title,
    dueDate,
    amount,
    status,
    icon,
    index,
    onPayPress,
    onReceiptPress,
    payButtonText = 'Pagar'
}) => {
    return (
        <Animated.View
            entering={FadeInLeft.delay(index * 100).springify()}
            layout={Layout.springify()}
            className="flex-col gap-5 rounded-3xl bg-white dark:bg-slate-900 p-6 border border-slate-100 dark:border-slate-800 shadow-sm mb-5 active:scale-[0.98]"
        >
            <View className="flex-row justify-between items-start">
                <View className="flex-1 pr-4">
                    <View
                        className={`self-start px-2 py-0.5 rounded-full ${status === 'Pagado'
                            ? 'bg-emerald-50 dark:bg-emerald-950/30'
                            : status === 'En Verificación'
                                ? 'bg-amber-50 dark:bg-amber-950/30'
                                : 'bg-orange-50 dark:bg-orange-950/30'
                            }`}
                    >
                        <Text
                            className={`text-[9px] font-black uppercase tracking-widest ${status === 'Pagado'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : status === 'En Verificación'
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-orange-600 dark:text-orange-400'
                                }`}
                        >
                            {status}
                        </Text>
                    </View>
                    <Text className="text-slate-900 dark:text-slate-100 text-lg font-black tracking-tight leading-tight mt-3">{title}</Text>
                    <View className="flex-row items-center mt-2 bg-slate-50 dark:bg-slate-800 self-start px-2 py-0.5 rounded-full">
                        <Ionicons name="calendar-outline" size={10} color="#94a3b8" />
                        <Text className="text-slate-500 dark:text-slate-400 text-[10px] font-bold ml-1">{dueDate}</Text>
                    </View>
                </View>
                <View
                    className={`w-14 h-14 rounded-2xl items-center justify-center shadow-sm ${status === 'Pagado' ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : status === 'En Verificación' ? 'bg-amber-50/50 dark:bg-amber-900/10' : 'bg-soft-blue dark:bg-blue-900/10'
                        }`}
                >
                    <Ionicons
                        name={icon}
                        size={28}
                        color={status === 'Pagado' ? '#10b981' : status === 'En Verificación' ? '#D97706' : '#137fec'}
                    />
                </View>
            </View>

            <View className="flex-row items-center justify-between border-t border-slate-50 dark:border-slate-800 pt-5 mt-1">
                <View>
                    <Text className="text-slate-400 dark:text-slate-500 text-[9px] font-black uppercase tracking-widest">Monto Total</Text>
                    <Text className="text-primary font-black text-2xl tracking-tighter">{amount}</Text>
                </View>
                <View className="flex-row gap-3">
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={onReceiptPress}
                        className="items-center justify-center rounded-2xl h-12 w-12 bg-slate-50 dark:bg-slate-800"
                    >
                        <Ionicons
                            name={status === 'Pagado' ? 'download-outline' : 'receipt-outline'}
                            size={20}
                            color="#64748b"
                        />
                    </TouchableOpacity>
                    {status !== 'Pagado' && status !== 'En Verificación' && (
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={onPayPress}
                            className={`items-center justify-center rounded-2xl h-12 px-7 bg-primary shadow-lg shadow-primary/30`}
                        >
                            <Text className="text-white text-sm font-black tracking-tight">{payButtonText}</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </Animated.View>
    );
};

export default PaymentCard;
