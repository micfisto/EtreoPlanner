import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Easing, useWindowDimensions, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthScreen } from "./src/screens/AuthScreen";
import {HomeScreen} from "./src/screens/HomeScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { AssistantScreen } from "./src/screens/AssistantScreen";
import { AppTab, BottomNavBar } from "./src/screens/components/BottomNavBar";
import { getAccessToken } from "./src/storage/authStorage";
import { getDatabase } from "./src/db/database";
import { useAppFonts } from "./src/styles/fonts";
import { DEFAULT_LANG, Lang } from "./src/i18n/i18n";
import { colors } from "./src/styles/global";

const TABS: AppTab[] = ["profile", "schedule", "assistant"];

export default function App() {
    const { width: screenWidth } = useWindowDimensions();
    const screenWidthRef = useRef(screenWidth);
    screenWidthRef.current = screenWidth;

    const [fontsLoaded] = useAppFonts();
    const [lang] = useState<Lang>(DEFAULT_LANG);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const [activeTab, setActiveTab] = useState<AppTab>("schedule");

    const activeIndex = TABS.indexOf(activeTab);
    const activeIndexRef = useRef(activeIndex);
    activeIndexRef.current = activeIndex;

    const translateX = useRef(new Animated.Value(-activeIndex * screenWidth)).current;

    useEffect(() => {
        getDatabase().catch((error) => {
            console.error("Failed to initialize local database", error);
        });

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

    useEffect(() => {
        if (isAuthenticated && screenWidth > 0) {
            translateX.setValue(-activeIndexRef.current * screenWidth);
        }
    }, [isAuthenticated, screenWidth, translateX]);

    const handleSelectTab = useCallback(
        (tab: AppTab) => {
            const idx = TABS.indexOf(tab);
            if (idx === -1) return;

            const w = screenWidthRef.current;
            setActiveTab(tab);

            translateX.stopAnimation();
            Animated.timing(translateX, {
                toValue: -idx * w,
                duration: 240,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }).start();
        },
        [translateX]
    );

    if (!fontsLoaded || isCheckingAuth) {
        return null;
    }

    const handleAuthSuccess = async () => {
        setIsAuthenticated(true);
    };

    if (!isAuthenticated) {
        return (
            <SafeAreaProvider>
                <AuthScreen lang={lang} onAuthSuccess={handleAuthSuccess} />
            </SafeAreaProvider>
        );
    }

    return (
        <SafeAreaProvider>
            <View style={{ flex: 1, backgroundColor: colors.greyMain, overflow: "hidden" }}>
                <Animated.View
                    style={{
                        flex: 1,
                        flexDirection: "row",
                        width: screenWidth * TABS.length,
                        transform: [{ translateX }],
                    }}
                >
                    <View style={{ width: screenWidth, flex: 1 }}>
                        <ProfileScreen />
                    </View>
                    <View style={{ width: screenWidth, flex: 1 }}>
                        <HomeScreen lang={lang} onPressAssistant={() => handleSelectTab("assistant")} />
                    </View>
                    <View style={{ width: screenWidth, flex: 1 }}>
                        <AssistantScreen />
                    </View>
                </Animated.View>

                <BottomNavBar
                    activeTab={activeTab}
                    onSelectTab={handleSelectTab}
                    lang={lang}
                />
            </View>
        </SafeAreaProvider>
    );
}