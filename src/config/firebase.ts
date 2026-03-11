import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
    apiKey: "AIzaSyBqWF22fOfoKdlxQniIxDLPCFQq4ZMm4c0",
    authDomain: "stitch-system-9k4.firebaseapp.com",
    projectId: "stitch-system-9k4",
    storageBucket: "stitch-system-9k4.firebasestorage.app",
    messagingSenderId: "518049576195",
    appId: "1:518049576195:web:ec7f3a523822a0eda4e536",
    projectNumber: "518049576195"
};

const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
export const db = getFirestore(app);
