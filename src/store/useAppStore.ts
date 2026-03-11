import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { getAll, COLLECTIONS } from '../services/dbServices';

export interface Announcement {
    id: string;
    title: string;
    description: string;
    content?: string;
    imageUri: string;
    date: string;
    icon?: string;
    type?: string;
    status?: string;
    targetAudience?: string;
    startDate?: string;
    time?: string;
    validUntil?: string;
    author?: string;
}

export interface PaymentStatement {
    id: string;
    totalAmount: string;
    dueDateInfo: string;
    tagLabel: string;
    description: string;
    pendingSubtitle: string;
    isUrgent: boolean;
}

interface AppState {
    announcements: Announcement[];
    statements: PaymentStatement[];
    readAnnouncements: string[]; // Store IDs of read announcements
    isLoading: boolean;
    fetchData: () => Promise<void>;
    markAnnouncementAsRead: (id: string) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
    announcements: [],
    statements: [],
    readAnnouncements: [],
    isLoading: false,

    markAnnouncementAsRead: async (id: string) => {
        const { readAnnouncements } = get();
        if (!readAnnouncements.includes(id)) {
            const newReadList = [...readAnnouncements, id];
            set({ readAnnouncements: newReadList });
            try {
                await SecureStore.setItemAsync('read_announcements', JSON.stringify(newReadList));
            } catch (error) {
                console.log('Could not save read state', error);
            }
        }
    },

    fetchData: async () => {
        set({ isLoading: true });

        try {
            // Load read announcements from local storage
            let initialReadList: string[] = [];
            try {
                const storedReads = await SecureStore.getItemAsync('read_announcements');
                if (storedReads) {
                    initialReadList = JSON.parse(storedReads);
                }
            } catch (e) { }

            // Fetch real announcements from Firebase
            const data = await getAll(COLLECTIONS.ANNOUNCEMENTS);

            // Default image since web doesn't upload images yet
            const defaultImage = 'https://images.unsplash.com/photo-1572120360610-d971b9d7767c?q=80&w=2070&auto=format&fit=crop';

            const fetchedAnnouncements = (data as any[]).map(doc => ({
                id: doc.id,
                title: doc.title || 'Aviso General',
                description: doc.content || doc.description || '',
                content: doc.content || '',
                date: doc.date || '',
                imageUri: doc.imageUri || defaultImage,
                icon: doc.icon || 'information-circle-outline',
                type: doc.type,
                status: doc.status,
                targetAudience: doc.targetAudience,
                startDate: doc.startDate,
                time: doc.time,
                validUntil: doc.validUntil,
                author: doc.author
            }));

            // Sort by date manually or simple reverse as they usually are ordered by date roughly
            const sortedAnnouncements = fetchedAnnouncements.reverse();

            set({
                announcements: sortedAnnouncements,
                readAnnouncements: initialReadList,
                statements: [
                    {
                        id: 's1',
                        totalAmount: '$150.00 USD',
                        dueDateInfo: 'Vence en 3 días',
                        tagLabel: 'Urgente',
                        description: 'Mantenimiento Octubre',
                        pendingSubtitle: 'Pago Pendiente Casa A-12',
                        isUrgent: true,
                    }
                ],
                isLoading: false
            });
        } catch (error) {
            console.error('Error fetching data:', error);
            set({ isLoading: false });
        }
    }
}));
