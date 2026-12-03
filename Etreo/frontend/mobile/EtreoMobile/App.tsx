import React, {useState, useEffect} from 'react';
import {AuthScreen} from './src/screens/AuthScreen';
import {HomeScreen} from "./src/screens/HomeScreen";
import {
    clearAuthTokens,
    getAccessToken,
    getRefreshToken,
    saveAuthToken
} from "./src/storage/authStorage";
import {useAppFonts} from "./styles/fonts";

export default function App() {
    const [fontsLoaded] = useAppFonts();
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const checkStoredSession = async () => {
            try {
                const token = await getAccessToken();
                setIsAuthenticated(Boolean(token));
            } finally {
                setIsCheckingAuth(false);
            }
        };

        checkStoredSession();
    }, []);

    if (!fontsLoaded || isCheckingAuth) {
        return null;
    }

    const handleAuthSuccess = async (token = 'mock-dev-token') => {
      await clearAuthTokens();
      setIsAuthenticated(false);
    };


    if (!isAuthenticated) {
        return (
            <AuthScreen
                lang="ru"
                onAuthSuccess={() => handleAuthSuccess('mock-dev-token')}
            />
        );
    }

    return <HomeScreen lang="ru"/>;
}