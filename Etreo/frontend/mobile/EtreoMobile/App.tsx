import React, {useState, useEffect} from 'react';
import {AuthScreen} from './src/screens/AuthScreen';
import {HomeScreen} from "./src/screens/HomeScreen/HomeScreen";
import {
    clearAuthTokens,
    getAccessToken,
    getRefreshToken,
    saveAuthToken
} from "./src/storage/authStorage";
import {useAppFonts} from "./src/styles/fonts";
import {Lang, DEFAULT_LANG} from "./src/i18n/i18n";

export default function App() {
    const [fontsLoaded] = useAppFonts();
    const [lang, setLang] = useState<Lang>(DEFAULT_LANG);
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
        setIsAuthenticated(true);
    };


    if (!isAuthenticated) {
        return (
            <AuthScreen
                lang={lang}
                onAuthSuccess={() => handleAuthSuccess('mock-dev-token')}
            />
        );
    }

    return <HomeScreen lang={lang}/>;
}