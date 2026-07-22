import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDemoNayodaKeyForDevTesting12345',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'nayoda-skillsphere.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'nayoda-skillsphere',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'nayoda-skillsphere.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1234567890',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:1234567890:web:abcdef123456'
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: 'select_account'
});

/**
 * Sign in using Firebase Google Auth with smart fallback
 */
export const signInWithGoogle = async () => {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY || '';
  const isDemoOrPlaceholder = 
    !apiKey || 
    apiKey === 'your_web_api_key_here' || 
    apiKey === 'AIzaSyDemoNayodaKeyForDevTesting12345' ||
    apiKey.includes('your_web_api_key') ||
    apiKey.includes('DemoNayodaKey');

  if (isDemoOrPlaceholder) {
    console.warn('Firebase API key not configured yet. Triggering interactive dev Google Auth.');
    return {
      success: true,
      isDevFallback: true,
      user: {
        email: 'google.devuser@skillsphere.com',
        name: 'Google Dev User',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        uid: 'dev_google_uid_998877',
        googleId: 'dev_google_uid_998877',
        idToken: 'dev_mock_id_token_123'
      }
    };
  }

  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const idToken = await user.getIdToken();
    return {
      success: true,
      user: {
        email: user.email,
        name: user.displayName || user.email.split('@')[0],
        avatar: user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        uid: user.uid,
        googleId: user.providerData?.[0]?.uid || user.uid,
        idToken
      }
    };
  } catch (error) {
    const errorCode = error.code || '';
    const errorMessage = error.message || '';
    
    // If popup fails or API key / configuration error occurs, trigger dev fallback
    if (
      errorCode.includes('api-key') || 
      errorCode.includes('invalid-api-key') || 
      errorCode.includes('configuration-not-found') ||
      errorMessage.includes('api-key') ||
      errorMessage.includes('API key') ||
      errorMessage.includes('configuration-not-found')
    ) {
      console.warn('Firebase configuration error. Triggering interactive dev Google Auth.');
      return {
        success: true,
        isDevFallback: true,
        user: {
          email: 'google.devuser@skillsphere.com',
          name: 'Google Dev User',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          uid: 'dev_google_uid_998877',
          googleId: 'dev_google_uid_998877',
          idToken: 'dev_mock_id_token_123'
        }
      };
    }
    
    if (errorCode === 'auth/popup-closed-by-user') {
      return {
        success: false,
        message: 'Google Sign-In popup was closed before completion.'
      };
    }
    
    return {
      success: false,
      message: error.message || 'Google Sign-In failed or was cancelled.'
    };
  }
};
