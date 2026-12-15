import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, AppState, Easing, useWindowDimensions, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthScreen } from "./src/screens/AuthScreen";
import {HomeScreen} from "./src/screens/HomeScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { AssistantScreen } from "./src/screens/AssistantScreen";
import { AppTab, BottomNavBar } from "./src/screens/components/BottomNavBar";
import { getAccessToken, getStoredUserId, saveUserId } from "./src/storage/authStorage";
import { setOnSessionExpired } from "./src/api/client";
import { flushSyncQueue } from "./src/db/syncEngine";
import { getSyncStatus, SyncStatus } from "./src/db/syncStatus";
import * as SecureStore from "expo-secure-store";
import { getDatabase, resetDatabase } from "./src/db/database";
import { useAppFonts } from "./src/styles/fonts";
import { DEFAULT_LANG, Lang } from "./src/i18n/i18n";
import { colors } from "./src/styles/global";
import { AgendaItem } from "./src/dto/AgendaItem";
import { AuthResponseDto, UserResponseDto } from "./src/dto/User.dto";
import { CompletionDetailsDto, PlannedTaskRequestDto, UpdatePlannedTaskDto } from "./src/dto/PlannedTask.dto";
import { EventRequestDto } from "./src/dto/Event.dto";
import { ReminderRequestDto } from "./src/dto/Reminder.dto";
import { PlannedTaskStatus, TaskPriority } from "./src/dto/Enums";
import {
    createEvent,
    createPlannedTask,
    createReminder,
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

export default function App() {
    const { width: screenWidth } = useWindowDimensions();
    const screenWidthRef = useRef(screenWidth);
    screenWidthRef.current = screenWidth;

    const [fontsLoaded] = useAppFonts();
    const [lang, setLang] = useState<Lang>(DEFAULT_LANG);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState<UserResponseDto | null>(null);
    const [syncStatus, setSyncStatus] = useState<SyncStatus>("synchronized");

    const [activeTab, setActiveTab] = useState<AppTab>("schedule");
    const [agendaItems, setAgendaItems] = useState<AgendaItem[] | undefined>(undefined);

    const activeIndex = TABS.indexOf(activeTab);
    const activeIndexRef = useRef(activeIndex);
    activeIndexRef.current = activeIndex;

    const isAuthenticatedRef = useRef(isAuthenticated);
    isAuthenticatedRef.current = isAuthenticated;
    const userRef = useRef(user);
    userRef.current = user;
    const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const translateX = useRef(new Animated.Value(-activeIndex * screenWidth)).current;

    useEffect(() => {
        const WIPE_FLAG_KEY = "etreo-db-wipe-v1";
        (async () => {
            try {
                const alreadyWiped = await SecureStore.getItemAsync(WIPE_FLAG_KEY);
                if (!alreadyWiped) {
                    await resetDatabase();
                    await SecureStore.setItemAsync(WIPE_FLAG_KEY, "1");
                }
            } catch (error) {
                console.error("Failed to reset local database", error);
            }
            await getDatabase().catch((error) => {
                console.error("Failed to initialize local database", error);
            });
        })();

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

    const loadAgenda = useCallback(async () => {
        try {
            const [tasks, events, reminders] = await Promise.all([
                listPlannedTasks(),
                listEvents(),
                listReminders(),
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
        if (isAuthenticated) {
            loadAgenda();
        }
    }, [isAuthenticated, loadAgenda]);

    const runSync = useCallback(async () => {
        if (!isAuthenticatedRef.current) return;
        setSyncStatus("synchronizing");
        try {
            await flushSyncQueue();
            await loadAgenda();
        } catch (error) {
            console.error("Sync failed", error);
        } finally {
            setSyncStatus(await getSyncStatus().catch((): SyncStatus => "pending"));
        }
    }, [loadAgenda]);

    const scheduleSync = useCallback(() => {
        if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
        syncTimerRef.current = setTimeout(() => {
            void runSync();
        }, 1500);
    }, [runSync]);

    useEffect(() => {
        if (!isAuthenticated) return;
        void runSync();
        const subscription = AppState.addEventListener("change", (state) => {
            if (state === "active") void runSync();
        });
        return () => subscription.remove();
    }, [isAuthenticated, runSync]);

    useEffect(() => {
        setOnSessionExpired(() => {
            setUser(null);
            setIsAuthenticated(false);
        });
        return () => setOnSessionExpired(null);
    }, []);

    const handleCreateTask = useCallback(async (dto: PlannedTaskRequestDto) => {
        try {
            const created = await createPlannedTask(dto, userRef.current?.id ?? "");
            scheduleSync();
            setAgendaItems((prev) =>
                prev
                    ? [...prev, { kind: "Task" as const, data: created }]
                    : [{ kind: "Task" as const, data: created }]
            );
            return true;
        } catch (error) {
            console.error("Failed to create task", error);
            return false;
        }
    }, []);

    const handleUpdateTask = useCallback(async (id: string, dto: UpdatePlannedTaskDto) => {
        try {
            await updatePlannedTask(id, dto);
            scheduleSync();
        } catch (error) {
            console.error("Failed to update task", error);
            return false;
        }
        setAgendaItems((prev) =>
            prev?.map((entry) =>
                entry.kind === "Task" && entry.data.id === id
                    ? {
                          ...entry,
                          data: {
                              ...entry.data,
                              ...dto,
                              priority: dto.priority ?? TaskPriority.NotUrgentNotImportant,
                          },
                      }
                    : entry
            )
        );
        return true;
    }, []);

    const handleCompleteTask = useCallback(async (taskId: string, details: CompletionDetailsDto) => {
        try {
            await completePlannedTask(taskId, details);
            scheduleSync();
        } catch (error) {
            console.error("Failed to complete task", error);
        }
        setAgendaItems((prev) =>
            prev?.map((entry) =>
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
    }, []);

    const handleReopenTask = useCallback(async (taskId: string) => {
        try {
            await reopenPlannedTask(taskId);
            scheduleSync();
        } catch (error) {
            console.error("Failed to reopen task", error);
        }
        setAgendaItems((prev) =>
            prev?.map((entry) =>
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
    }, []);

    const handleCreateEvent = useCallback(async (dto: EventRequestDto) => {
        try {
            const created = await createEvent(dto, userRef.current?.id ?? "");
            scheduleSync();
            setAgendaItems((prev) =>
                prev
                    ? [...prev, { kind: "Event" as const, data: created }]
                    : [{ kind: "Event" as const, data: created }]
            );
        } catch (error) {
            console.error("Failed to create event", error);
        }
    }, []);

    const handleUpdateEvent = useCallback(async (id: string, dto: EventRequestDto) => {
        try {
            await updateEvent(id, dto);
            scheduleSync();
        } catch (error) {
            console.error("Failed to update event", error);
        }
        setAgendaItems((prev) =>
            prev?.map((entry) =>
                entry.kind === "Event" && entry.data.id === id
                    ? { ...entry, data: { ...entry.data, ...dto } }
                    : entry
            )
        );
    }, []);

    const handleCreateReminder = useCallback(async (dto: ReminderRequestDto) => {
        try {
            const created = await createReminder(dto, userRef.current?.id ?? "");
            scheduleSync();
            setAgendaItems((prev) =>
                prev
                    ? [...prev, { kind: "Reminder" as const, data: created }]
                    : [{ kind: "Reminder" as const, data: created }]
            );
        } catch (error) {
            console.error("Failed to create reminder", error);
        }
    }, []);

    const handleUpdateReminder = useCallback(async (id: string, dto: ReminderRequestDto) => {
        try {
            await updateReminder(id, dto);
            scheduleSync();
        } catch (error) {
            console.error("Failed to update reminder", error);
        }
        setAgendaItems((prev) =>
            prev?.map((entry) =>
                entry.kind === "Reminder" && entry.data.id === id
                    ? { ...entry, data: { ...entry.data, ...dto } }
                    : entry
            )
        );
    }, []);

    const handleDeleteItem = useCallback(async (item: AgendaItem) => {
        try {
            if (item.kind === "Task") await deletePlannedTask(item.data.id);
            else if (item.kind === "Event") await deleteEvent(item.data.id);
            else await deleteReminder(item.data.id);
            scheduleSync();
        } catch (error) {
            console.error("Failed to delete item", error);
        }
        setAgendaItems((prev) => prev?.filter((entry) => entry.data.id !== item.data.id));
    }, []);

    const assistantTasks = useMemo(
        () =>
            (agendaItems ?? [])
                .filter(
                    (item): item is Extract<AgendaItem, { kind: "Task" }> =>
                        item.kind === "Task"
                )
                .map((item) => item.data),
        [agendaItems]
    );

    if (!fontsLoaded || isCheckingAuth) {
        return null;
    }

    const handleAuthSuccess = async (response: AuthResponseDto) => {
        try {
            const storedUserId = await getStoredUserId();
            if (storedUserId && storedUserId !== response.user.id) {
                // смена аккаунта — локальные данные предыдущего пользователя недопустимы
                await resetDatabase();
            }
            await saveUserId(response.user.id);
        } catch (error) {
            console.error("Failed to prepare local data", error);
        }
        setUser(response.user);
        setIsAuthenticated(true);
    };

    const handleUserUpdate = (updated: UserResponseDto) => {
        setUser(updated);
    };

    const handleLogout = () => {
        setUser(null);
        setIsAuthenticated(false);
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
                            onLangChange={setLang}
                            onLogout={handleLogout}
                        />
                    </View>
                    <View style={{ width: screenWidth, flex: 1 }}>
                        <HomeScreen
                            lang={lang}
                            syncStatus={syncStatus}
                            items={agendaItems}
                            onPressAssistant={() => handleSelectTab("assistant")}
                            onCreateTask={handleCreateTask}
                            onUpdateTask={handleUpdateTask}
                            onCompleteTask={handleCompleteTask}
                            onReopenTask={handleReopenTask}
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