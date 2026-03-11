import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const useHaptics = () => {
    const trigger = (type: 'success' | 'warning' | 'error' | 'light' | 'medium' | 'heavy' | 'selection' = 'selection') => {
        // Only trigger on mobile
        if (Platform.OS === 'web') return;

        switch (type) {
            case 'success':
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                break;
            case 'warning':
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                break;
            case 'error':
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                break;
            case 'light':
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                break;
            case 'medium':
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                break;
            case 'heavy':
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                break;
            case 'selection':
            default:
                Haptics.selectionAsync();
                break;
        }
    };

    return { trigger };
};

export default useHaptics;
