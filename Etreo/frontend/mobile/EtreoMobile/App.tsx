import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, useWindowDimensions, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthScreen } from "./src/screens/AuthScreen";
import {HomeScreen} from "./src/screens/HomeScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { AssistantScreen } from "./src/screens/AssistantScreen";
import { AppTab, BottomNavBar } from "./src/screens/components/BottomNavBar";
import {clearAuthTokens, getAccessToken, getStoredUser, saveUser} from "./src/storage/authStorage";
import { getStoredLang, saveLang } from "./src/storage/langStorage";
import { setOnSessionExpired } from "./src/api/client";
import * as SecureStore from "expo-secure-store";
import * as SplashScreen from "expo-splash-screen";
import { getDatabase, resetDatabase } from "./src/db/database";
import { localUserExists } from "./src/services/localAuth";
import { useAppFonts } from "./src/styles/fonts";
import { DEFAULT_LANG, Lang } from "./src/i18n/i18n";
import { colors } from "./src/styles/global";
import { AgendaItem } from "./src/dto/AgendaItem";
import { AuthResponseDto, UserResponseDto } from "./src/dto/User.dto";
import { CompletionDetailsDto, PlannedTaskRequestDto, UpdatePlannedTaskDto } from "./src/dto/PlannedTask.dto";
import { EventRequestDto } from "./src/dto/Event.dto";
import { ReminderRequestDto } from "./src/dto/Reminder.dto";
import { PlannedTaskStatus } from "./src/dto/Enums";
import { isActiveTask } from "./src/utils/agendaHelpers";
import {
    createEvent,
    createPlannedTask,
    createReminder,
    cancelPlannedTask,
    completePlannedTask,
    deleteEvent,
    deletePlannedTask,
    deleteReminder,
    listEvents,
    listPlannedTasks,
    listReminders,
    reopenPlannedTask,
    updateEvent,
    updatePlannedTask,
    updateReminder,
} from "./src/db/agendaRepository";

const TABS: AppTab[] = ["profile", "schedule", "assistant"];

void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
    const { width: screenWidth } = useWindowDimensions();
    const screenWidthRef = useRef(screenWidth);
    screenWidthRef.current = screenWidth;

    const [fontsLoaded] = useAppFonts();
    const [lang, setLang] = useState<Lang>(DEFAULT_LANG);
    const [isSettingsReady, setIsSettingsReady] = useState(false);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState<UserResponseDto | null>(null);

    useEffect(() => {
        if (fontsLoaded && !isCheckingAuth && isSettingsReady) {
            void SplashScreen.hideAsync().catch(() => {});
        }
    }, [fontsLoaded, isCheckingAuth, isSettingsReady]);

    const [activeTab, setActiveTab] = useState<AppTab>("schedule");
    const [agendaItems, setAgendaItems] = useState<AgendaItem[]>([]);

    const activeIndex = TABS.indexOf(activeTab);
    const activeIndexRef = useRef(activeIndex);
    activeIndexRef.current = activeIndex;

    const userRef = useRef(user);
    userRef.current = user;

    const agendaItemsRef = useRef(agendaItems);
    agendaItemsRef.current = agendaItems;

    const translateX = useRef(new Animated.Value(-activeIndex * screenWidth)).current;

    useEffect(() => {
        const WIPE_FLAG_KEY = "etreo-db-wipe-v2";
        (async () => {

            if (__DEV__) {
                try {
                    const alreadyWiped = await SecureStore.getItemAsync(WIPE_FLAG_KEY);
                    if (!alreadyWiped) {
                        await resetDatabase();
                        await clearAuthTokens();
                        await SecureStore.setItemAsync(WIPE_FLAG_KEY, "1");
                    }
                } catch (error) {
                    console.error("Failed to reset local database", error);
                }
            }
            await getDatabase().catch((error) => {
                console.error("Failed to initialize local database", error);
            });
        })();

        const checkStoredSession = async () => {
            try {
                const [token, storedUser] = await Promise.all([
                    getAccessToken(),
                    getStoredUser(),
                ]);
                const sessionValid =
                    !!token &&
                    !!storedUser?.id &&
                    (await localUserExists(storedUser.id).catch(() => false));
                if (sessionValid && storedUser) {
                    setUser(storedUser);
                    setIsAuthenticated(true);
                    return;
                }
                setUser(null);
                setIsAuthenticated(false);
                if (token || storedUser) {
                    await clearAuthTokens();
                }
            } catch (error) {
                console.error("Failed to restore session", error);
                setUser(null);
                setIsAuthenticated(false);
                await clearAuthTokens().catch(() => {});
            } finally {
                setIsCheckingAuth(false);
            }
        };

        checkStoredSession();

        getStoredLang()
            .then((storedLang) => setLang(storedLang))
            .catch((error) =>
                console.error("Failed to load language preference", error)
            )
            .finally(() => setIsSettingsReady(true));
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

    const loadAgenda = useCallback(async (userId: string) => {
        try {
            const [tasks, events, reminders] = await Promise.all([
                listPlannedTasks(userId),
                listEvents(userId),
                listReminders(userId),
            ]);
            setAgendaItems([
                ...tasks.map((data) => ({ kind: "Task" as const, data })),
                ...events.map((data) => ({ kind: "Event" as const, data })),
                ...reminders.map((data) => ({ kind: "Reminder" as const, data })),
            ]);
        } catch (error) {
            console.error("Failed to load agenda", error);
        }
    }, []);

    useEffect(() => {
        const userId = user?.id;
        if (isAuthenticated && userId) {
            void loadAgenda(userId);
        }
    }, [isAuthenticated, user?.id, loadAgenda]);

    useEffect(() => {
        setOnSessionExpired(() => {
            setUser(null);
            setIsAuthenticated(false);
        });
        return () => setOnSessionExpired(null);
    }, []);

    const handleCreateTask = useCallback(async (dto: PlannedTaskRequestDto) => {
        const userId = userRef.current?.id;
        if (!userId) return false;
        try {
            const created = await createPlannedTask(dto, userId);
            setAgendaItems((prev) => [
                ...prev,
                { kind: "Task" as const, data: created },
            ]);
            return true;
        } catch (error) {
            console.error("Failed to create task", error);
            return false;
        }
    }, []);

    const handleUpdateTask = useCallback(async (id: string, dto: UpdatePlannedTaskDto) => {
        const userId = userRef.current?.id;
        if (!userId) return false;
        try {
            await updatePlannedTask(id, userId, dto);
        } catch (error) {
            console.error("Failed to update task", error);
            return false;
        }
        setAgendaItems((prev) =>
            prev.map((entry) =>
                entry.kind === "Task" && entry.data.id === id
                    ? {
                          ...entry,
                          data: {
                              ...entry.data,
                              ...dto,
                              priority: dto.priority ?? entry.data.priority,
                          },
                      }
                    : entry
            )
        );
        return true;
    }, []);

    const handleCompleteTask = useCallback(async (taskId: string, details: CompletionDetailsDto) => {
        const userId = userRef.current?.id;
        if (!userId) return false;
        try {
            await completePlannedTask(taskId, userId, details);
        } catch (error) {
            console.error("Failed to complete task", error);
            return false;
        }
        setAgendaItems((prev) =>
            prev.map((entry) =>
                entry.kind === "Task" && entry.data.id === taskId
                    ? {
                          ...entry,
                          data: {
                              ...entry.data,
                              status: PlannedTaskStatus.Completed,
                              actualDuration: details.actualDuration,
                              mood: details.mood,
                          },
                      }
                    : entry
            )
        );
        return true;
    }, []);

    const handleReopenTask = useCallback(async (taskId: string) => {
        const userId = userRef.current?.id;
        if (!userId) return false;
        try {
            await reopenPlannedTask(taskId, userId);
        } catch (error) {
            console.error("Failed to reopen task", error);
            return false;
        }
        setAgendaItems((prev) =>
            prev.map((entry) =>
                entry.kind === "Task" && entry.data.id === taskId
                    ? {
                          ...entry,
                          data: {
                              ...entry.data,
                              status: PlannedTaskStatus.Active,
                              actualDuration: null,
                              mood: null,
                          },
                      }
                    : entry
            )
        );
        return true;
    }, []);

    const handleCancelTask = useCallback(async (taskId: string) => {
        const userId = userRef.current?.id;
        if (!userId) return false;
        const target = agendaItemsRef.current.find(
            (entry) => entry.kind === "Task" && entry.data.id === taskId
        );
        if (!target || target.kind !== "Task" || !isActiveTask(target.data.status)) {
            return false;
        }
        try {
            await cancelPlannedTask(taskId, userId);
        } catch (error) {
            console.error("Failed to cancel task", error);
            return false;
        }
        setAgendaItems((prev) =>
            prev.map((entry) =>
                entry.kind === "Task" && entry.data.id === taskId
                    ? {
                          ...entry,
                          data: {
                              ...entry.data,
                              status: PlannedTaskStatus.Canceled,
                              actualDuration: null,
                              mood: null,
                          },
                      }
                    : entry
            )
        );
        return true;
    }, []);

    const handleCreateEvent = useCallback(async (dto: EventRequestDto) => {
        const userId = userRef.current?.id;
        if (!userId) return false;
        try {
            const created = await createEvent(dto, userId);
            setAgendaItems((prev) => [
                ...prev,
                { kind: "Event" as const, data: created },
            ]);
            return true;
        } catch (error) {
            console.error("Failed to create event", error);
            return false;
        }
    }, []);

    const handleUpdateEvent = useCallback(async (id: string, dto: EventRequestDto) => {
        const userId = userRef.current?.id;
        if (!userId) return false;
        try {
            await updateEvent(id, userId, dto);
        } catch (error) {
            console.error("Failed to update event", error);
            return false;
        }
        setAgendaItems((prev) =>
            prev.map((entry) =>
                entry.kind === "Event" && entry.data.id === id
                    ? { ...entry, data: { ...entry.data, ...dto } }
                    : entry
            )
        );
        return true;
    }, []);

    const handleCreateReminder = useCallback(async (dto: ReminderRequestDto) => {
        const userId = userRef.current?.id;
        if (!userId) return false;
        try {
            const created = await createReminder(dto, userId);
            setAgendaItems((prev) => [
                ...prev,
                { kind: "Reminder" as const, data: created },
            ]);
            return true;
        } catch (error) {
            console.error("Failed to create reminder", error);
            return false;
        }
    }, []);

    const handleUpdateReminder = useCallback(async (id: string, dto: ReminderRequestDto) => {
        const userId = userRef.current?.id;
        if (!userId) return false;
        try {
            await updateReminder(id, userId, dto);
        } catch (error) {
            console.error("Failed to update reminder", error);
            return false;
        }
        setAgendaItems((prev) =>
            prev.map((entry) =>
                entry.kind === "Reminder" && entry.data.id === id
                    ? { ...entry, data: { ...entry.data, ...dto } }
                    : entry
            )
        );
        return true;
    }, []);

    const handleDeleteItem = useCallback(async (item: AgendaItem) => {
        const userId = userRef.current?.id;
        if (!userId) return false;
        try {
            if (item.kind === "Task") await deletePlannedTask(item.data.id, userId);
            else if (item.kind === "Event") await deleteEvent(item.data.id, userId);
            else await deleteReminder(item.data.id, userId);
        } catch (error) {
            console.error("Failed to delete item", error);
            return false;
        }
        setAgendaItems((prev) => prev.filter((entry) => entry.data.id !== item.data.id));
        return true;
    }, []);

    const assistantTasks = useMemo(
        () =>
            agendaItems
                .filter(
                    (item): item is Extract<AgendaItem, { kind: "Task" }> =>
                        item.kind === "Task"
                )
                .map((item) => item.data),
        [agendaItems]
    );

    if (!fontsLoaded || isCheckingAuth || !isSettingsReady) {
        return null;
    }

    const handleAuthSuccess = async (response: AuthResponseDto) => {
        if (!response.user?.id) {
            console.error("Auth response is missing user id");
            return;
        }
        await saveUser(response.user).catch((error) =>
            console.error("Failed to save user session", error)
        );
        setAgendaItems([]);
        setUser(response.user);
        setIsAuthenticated(true);
    };

    const handleLangChange = (nextLang: Lang) => {
        setLang(nextLang);
        void saveLang(nextLang);
    };

    const handleUserUpdate = (updated: UserResponseDto) => {
        setUser(updated);
        void saveUser(updated).catch((error) =>
            console.error("Failed to save user profile", error)
        );
    };

    const handleLogout = () => {
        setUser(null);
        setIsAuthenticated(false);
        void clearAuthTokens().catch((error) =>
            console.error("Failed to clear session", error)
        );
    };

    const handleAccountDeleted = () => {
        setUser(null);
        setIsAuthenticated(false);
        setAgendaItems([]);
        void clearAuthTokens().catch((error) =>
            console.error("Failed to clear session after account deletion", error)
        );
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
                        <ProfileScreen
                            user={user}
                            lang={lang}
                            onUserUpdate={handleUserUpdate}
                            onLangChange={handleLangChange}
                            onLogout={handleLogout}
                            onAccountDeleted={handleAccountDeleted}
                        />
                    </View>
                    <View style={{ width: screenWidth, flex: 1 }}>
                        <HomeScreen
                            lang={lang}
                            items={agendaItems}
                            onPressAssistant={() => handleSelectTab("assistant")}
                            onCreateTask={handleCreateTask}
                            onUpdateTask={handleUpdateTask}
                            onCompleteTask={handleCompleteTask}
                            onReopenTask={handleReopenTask}
                            onCancelTask={handleCancelTask}
                            onCreateEvent={handleCreateEvent}
                            onUpdateEvent={handleUpdateEvent}
                            onCreateReminder={handleCreateReminder}
                            onUpdateReminder={handleUpdateReminder}
                            onDeleteItem={handleDeleteItem}
                        />
                    </View>
                    <View style={{ width: screenWidth, flex: 1 }}>
                        <AssistantScreen
                            lang={lang}
                            tasks={assistantTasks}
                            onCreateTask={handleCreateTask}
                            onUpdateTask={handleUpdateTask}
                            onOpenSchedule={() => handleSelectTab("schedule")}
                        />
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