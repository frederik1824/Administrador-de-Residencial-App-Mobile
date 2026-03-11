import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import useHaptics from '../hooks/useHaptics';
import { useAuth } from '../context/AuthContext';
import { getAll, add, COLLECTIONS } from '../services/dbServices';

export function MessagesScreen() {
    const navigation = useNavigation<any>();
    const { trigger } = useHaptics();
    const { user } = useAuth();

    const [messages, setMessages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [newMessageText, setNewMessageText] = useState('');
    const flatListRef = useRef<FlatList>(null);

    const fetchMessages = async () => {
        try {
            const data = await getAll(COLLECTIONS.MESSAGES);

            // Filter only messages belonging to this user
            const userMessages = data.filter((m: any) => m.residentEmail === user?.email);

            // Sort by createdAt ascending
            const sorted = userMessages.sort((a: any, b: any) => {
                const timeA = a.createdAt?.seconds || 0;
                const timeB = b.createdAt?.seconds || 0;
                return timeA - timeB;
            });

            setMessages(sorted);
        } catch (error) {
            console.error('Failed to fetch messages:', error);
        } finally {
            setLoading(false);
        }
    };

    // Polling setup since we are not using firestore snapshot subscriptions
    useEffect(() => {
        setLoading(true);
        fetchMessages();

        // Poll every 5 seconds for new messages
        const interval = setInterval(() => {
            fetchMessages();
        }, 5000);

        return () => clearInterval(interval);
    }, [user]);

    const handleSendMessage = async () => {
        if (!newMessageText.trim()) return;

        setSending(true);
        try {
            const newMsg = {
                residentEmail: user?.email || '',
                residentName: user?.name || 'Residente',
                senderRole: 'resident',
                text: newMessageText.trim(),
                read: false
            };

            await add(COLLECTIONS.MESSAGES, newMsg);

            setNewMessageText('');
            trigger('light');
            // Fetch immediately to show the new message seamlessly
            await fetchMessages();
        } catch (error) {
            console.error(error);
            trigger('error');
        } finally {
            setSending(false);
        }
    };

    const formatTime = (seconds: number) => {
        if (!seconds) return '';
        const d = new Date(seconds * 1000);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const renderMessage = ({ item }: { item: any }) => {
        const isFromUser = item.senderRole === 'resident';

        return (
            <View className={`mb-4 max-w-[80%] ${isFromUser ? 'self-end' : 'self-start'}`}>
                <View
                    className={`px-4 py-3 rounded-[24px] shadow-sm ${isFromUser
                        ? 'bg-primary rounded-tr-sm shadow-primary/20'
                        : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-tl-sm'
                        }`}
                >
                    <Text className={`text-[15px] leading-relaxed ${isFromUser ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                        {item.text}
                    </Text>
                    <View className="flex-row items-center justify-end mt-1.5 gap-1.5">
                        <Text className={`text-[9px] font-black uppercase tracking-wider ${isFromUser ? 'text-primary-100/80' : 'text-slate-400'}`}>
                            {formatTime(item.createdAt?.seconds)}
                        </Text>
                        {isFromUser && (
                            <Ionicons
                                name={item.read ? "checkmark-done" : "checkmark"}
                                size={12}
                                color="rgba(255,255,255,0.7)"
                            />
                        )}
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                {/* Header Area */}
                <View className="px-5 py-3 flex-row items-center bg-white border-b border-slate-100 dark:bg-slate-900 dark:border-slate-800 shadow-sm z-10">
                    <TouchableOpacity
                        onPress={() => {
                            trigger('light');
                            navigation.goBack();
                        }}
                        className="size-10 flex items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 mr-3"
                    >
                        <Ionicons name="chevron-back" size={22} color="#137fec" />
                    </TouchableOpacity>

                    <View className="size-10 bg-emerald-50 dark:bg-emerald-900/20 rounded-[14px] items-center justify-center mr-3 border border-emerald-100 dark:border-emerald-800/30 shadow-sm">
                        <Ionicons name="chatbubbles" size={20} color="#10b981" />
                    </View>

                    <View className="flex-1 justify-center">
                        <Text className="text-slate-900 dark:text-white text-lg font-black tracking-tight leading-none mb-1">
                            Administración
                        </Text>
                        <View className="flex-row items-center gap-1.5 align-middle">
                            <View className="size-1.5 rounded-full bg-emerald-500" />
                            <Text className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">
                                En línea
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Messages Area */}
                <View className="flex-1 bg-slate-50/50 dark:bg-[#0b1120]">
                    {loading && messages.length === 0 ? (
                        <View className="flex-1 items-center justify-center">
                            <ActivityIndicator size="large" color="#137fec" />
                            <Text className="text-slate-400 mt-4 text-sm font-medium">Conectando...</Text>
                        </View>
                    ) : messages.length === 0 ? (
                        <View className="flex-1 items-center justify-center px-8">
                            <View className="size-20 bg-slate-100 dark:bg-slate-800/50 rounded-full items-center justify-center mb-5 border border-slate-200 dark:border-slate-800">
                                <Ionicons name="chatbubbles-outline" size={32} color="#94a3b8" />
                            </View>
                            <Text className="text-slate-600 dark:text-slate-300 text-xl font-black text-center mb-2 tracking-tight">
                                ¿En qué te ayudamos?
                            </Text>
                            <Text className="text-slate-400 text-center text-sm font-medium leading-relaxed px-4 text-balance">
                                Escríbenos directamente y la administración te responderá a la brevedad.
                            </Text>
                        </View>
                    ) : (
                        <FlatList
                            ref={flatListRef}
                            data={messages}
                            keyExtractor={(item, index) => item.id || `msg-${index}`}
                            renderItem={renderMessage}
                            contentContainerStyle={{ padding: 16, paddingBottom: 24, paddingTop: 24 }}
                            showsVerticalScrollIndicator={false}
                            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                            onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
                        />
                    )}
                </View>

                {/* Input Area */}
                <View className="px-4 py-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                    <View className="flex-row items-end gap-2 bg-slate-50 dark:bg-slate-800 rounded-[28px] pl-5 pr-1.5 py-1.5 border border-slate-200 dark:border-slate-700">
                        <TextInput
                            className="flex-1 text-slate-900 dark:text-white text-[15px] font-medium py-3 max-h-32 min-h-[44px]"
                            placeholder="Escribe un mensaje..."
                            placeholderTextColor="#94a3b8"
                            multiline
                            value={newMessageText}
                            onChangeText={setNewMessageText}
                            style={{ textAlignVertical: 'center' }}
                            textAlignVertical="center"
                        />
                        <TouchableOpacity
                            onPress={handleSendMessage}
                            disabled={!newMessageText.trim() || sending}
                            className={`size-[44px] rounded-full items-center justify-center shadow-sm 
                                ${!newMessageText.trim() ? 'bg-slate-200 dark:bg-slate-700' : 'bg-primary shadow-primary/30'}
                            `}
                        >
                            {sending ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Ionicons
                                    name="send"
                                    size={18}
                                    color={!newMessageText.trim() ? '#94a3b8' : '#ffffff'}
                                    style={{ marginLeft: 3 }} // Optical adjustment for send icon
                                />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
