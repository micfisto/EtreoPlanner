import React, {useEffect, useMemo, useState} from "react";
import {Pressable, ScrollView, Text, useWindowDimensions, View} from "react-native";
import {AgendaItem} from "../dto/AgendaItem";
import {PlannedTaskStatus, TaskPriority} from "../dto/Enums";
import {EventRequestDto} from "../dto/Event.dto";
import {
    CompletionDetailsDto,
    PlannedTaskRequestDto,
    UpdatePlannedTaskDto,
} from "../dto/PlannedTask.dto";
import {ReminderRequestDto} from "../dto/Reminder.dto";
import {SyncStatus} from "../db/syncStatus";
import {homeScreen as content} from "../i18n/HomeScreen.i18n";
import {Lang} from "../i18n/i18n";
import {homeScreenStyle as styles} from "../styles/screens/HomeScreen/HomeScreen.styles";
import {buildDayAgenda, splitDayItemsForTimeline} from "../utils/agendaHelpers";
import {CalendarModal} from "./components/CustomAgendaPickers";
import {
    AgendaItemKind,
    AgendaItemModalHost,
    AgendaModalMode,
} from "./HomeScreenComponents/AgendaItemModalHost";
import {DayTimeline} from "./HomeScreenComponents/DayTimeline";
import {EmptyDayView} from "./HomeScreenComponents/EmptyDayView";
import {WeekHeader} from "./HomeScreenComponents/WeekHeader";
import {HighlightSlider} from "./HomeScreenComponents/HighlightSlider";

interface HomeScreenProps {
    items?: AgendaItem[];
    lang?: Lang;
    syncStatus?: SyncStatus;
    onOpenCalendar?: () => void;
    onOpenAssistant?: (selectedDate: Date, suggestedStart?: Date) => void;
    onPressAssistant?: (selectedDate: Date, suggestedStart?: Date) => void;
    onCreateTask?: (dto: PlannedTaskRequestDto) => void;
    onUpdateTask?: (id: string, dto: UpdatePlannedTaskDto) => void;
    onCompleteTask?: (taskId: string, details: CompletionDetailsDto) => void;
    onReopenTask?: (taskId: string) => void;
    onCreateEvent?: (dto: EventRequestDto) => void;
    onUpdateEvent?: (id: string, dto: EventRequestDto) => void;
    onCreateReminder?: (dto: ReminderRequestDto) => void;
    onUpdateReminder?: (id: string, dto: ReminderRequestDto) => void;
    onDeleteItem?: (item: AgendaItem) => void;
}

function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function getDayHeaderTitle(selectedDate: Date, lang: Lang): string {
    const todayStart = startOfDay(new Date());
    const targetStart = startOfDay(selectedDate);
    const diffDays = Math.round(
        (targetStart.getTime() - todayStart.getTime()) / 86_400_000
    );

    if (diffDays === 0) {
        return `${content.whatPlansTitle[lang]}\n${content.whatPlansToday[lang]}`;
    }
    if (diffDays === 1) {
        return `${content.whatPlansTitle[lang]}\n${content.whatPlansTomorrow[lang]}`;
    }
    if (diffDays === -1) {
        return content.yesterdayTitle[lang];
    }
    if (diffDays < -1) {
        return content.pastDayTitle[lang];
    }

    const dayPart = content.whatPlansDay[selectedDate.getDay()][lang];
    return `${content.whatPlansTitle[lang]}\n${dayPart}`;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
                                                          items,
                                                          lang = "ru",
                                                          syncStatus = "synchronized",
                                                          onOpenCalendar,
                                                          onOpenAssistant,
                                                          onPressAssistant,
                                                          onCreateTask,
                                                          onUpdateTask,
                                                          onCompleteTask,
                                                          onReopenTask,
                                                          onCreateEvent,
                                                          onUpdateEvent,
                                                          onCreateReminder,
                                                          onUpdateReminder,
                                                          onDeleteItem,
                                                      }) => {
        const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
        const [localItems, setLocalItems] = useState<AgendaItem[]>(() => items ?? []);

        useEffect(() => {
            if (items !== undefined) {
                setLocalItems(items);
            }
        }, [items]);

        const [modalVisible, setModalVisible] = useState(false);
        const [modalMode, setModalMode] = useState<AgendaModalMode>("create");
        const [modalKind, setModalKind] = useState<AgendaItemKind>("task");
        const [activeItem, setActiveItem] = useState<AgendaItem | null>(null);

        const [calendarOpen, setCalendarOpen] = useState(false);

        const agenda = useMemo(
            () => buildDayAgenda(localItems, selectedDate),
            [localItems, selectedDate]
        );

        const {timedItems, allDayItems} = useMemo(
            () => splitDayItemsForTimeline(agenda.scheduledItems, agenda.unscheduledTasks),
            [agenda.scheduledItems, agenda.unscheduledTasks]
        );

        const handleOpenCalendar = () => {
            setCalendarOpen(true);
            onOpenCalendar?.();
        };

        const handleAssistantPress = (date: Date, suggestedStart?: Date) => {
            onOpenAssistant?.(date, suggestedStart);
            onPressAssistant?.(date, suggestedStart);
        };

        const openCreateModal = (kind: AgendaItemKind = "task", startAt?: Date) => {
            setActiveItem(null);
            setModalKind(kind);
            setModalMode("create");
            if (startAt) {
                setSelectedDate(startAt);
            }
            setModalVisible(true);
        };

        const handleSelectTimelineItem = (item: AgendaItem) => {
            setActiveItem(item);
            setModalMode("view");
            setModalVisible(true);
        };

        const handleCreateTask = (dto: PlannedTaskRequestDto) => {
            onCreateTask?.(dto);
            if (items === undefined) {
                const created: AgendaItem = {
                    kind: "Task",
                    data: {
                        id: `local-task-${Date.now()}`,
                        userId: "local-user",
                        title: dto.title,
                        description: dto.description,
                        deadline: dto.deadline,
                        startAt: dto.startAt,
                        estimatedDuration: dto.estimatedDuration,
                        status: PlannedTaskStatus.Active,
                        priority: dto.priority ?? TaskPriority.NotUrgentNotImportant,
                        actualDuration: null,
                        mood: null,
                        iconCode: dto.iconCode,
                        colorCode: dto.colorCode,
                    },
                };
                setLocalItems((prev) => [...prev, created]);
            }
            setModalVisible(false);
        };

        const handleUpdateTask = (id: string, dto: UpdatePlannedTaskDto) => {
            onUpdateTask?.(id, dto);
            if (items === undefined) {
                setLocalItems((prev) =>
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
            }
            setModalVisible(false);
        };

        const handleCompleteTask = (taskId: string, details: CompletionDetailsDto) => {
            onCompleteTask?.(taskId, details);
            if (items === undefined) {
                setLocalItems((prev) =>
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
            }
        };

        const handleReopenTask = (taskId: string) => {
            onReopenTask?.(taskId);
            if (items === undefined) {
                setLocalItems((prev) =>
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
            }
        };

        const handleCreateEvent = (dto: EventRequestDto) => {
            onCreateEvent?.(dto);
            if (items === undefined) {
                const durationMs = dto.endAt
                    ? Math.max(0, new Date(dto.endAt).getTime() - new Date(dto.startAt).getTime())
                    : 0;
                const totalMins = Math.round(durationMs / 60_000);
                const durationSpan =
                    totalMins > 0
                        ? `${String(Math.floor(totalMins / 60)).padStart(2, "0")}:${String(totalMins % 60).padStart(2, "0")}:00`
                        : null;

                const created: AgendaItem = {
                    kind: "Event",
                    data: {
                        id: `local-event-${Date.now()}`,
                        userId: "local-user",
                        title: dto.title,
                        startAt: dto.startAt,
                        endAt: dto.endAt,
                        duration: durationSpan,
                        location: dto.location,
                        description: dto.description,
                        iconCode: dto.iconCode,
                        colorCode: dto.colorCode,
                    },
                };
                setLocalItems((prev) => [...prev, created]);
            }
            setModalVisible(false);
        };

        const handleUpdateEvent = (id: string, dto: EventRequestDto) => {
            onUpdateEvent?.(id, dto);
            if (items === undefined) {
                setLocalItems((prev) =>
                    prev.map((entry) =>
                        entry.kind === "Event" && entry.data.id === id
                            ? {...entry, data: {...entry.data, ...dto}}
                            : entry
                    )
                );
            }
            setModalVisible(false);
        };

        const handleCreateReminder = (dto: ReminderRequestDto) => {
            onCreateReminder?.(dto);
            if (items === undefined) {
                const created: AgendaItem = {
                    kind: "Reminder",
                    data: {
                        id: `local-reminder-${Date.now()}`,
                        userId: "local-user",
                        title: dto.title,
                        description: dto.description,
                        remindAt: dto.remindAt,
                        iconCode: dto.iconCode,
                        colorCode: dto.colorCode,
                    },
                };
                setLocalItems((prev) => [...prev, created]);
            }
            setModalVisible(false);
        };

        const handleUpdateReminder = (id: string, dto: ReminderRequestDto) => {
            onUpdateReminder?.(id, dto);
            if (items === undefined) {
                setLocalItems((prev) =>
                    prev.map((entry) =>
                        entry.kind === "Reminder" && entry.data.id === id
                            ? {...entry, data: {...entry.data, ...dto}}
                            : entry
                    )
                );
            }
            setModalVisible(false);
        };

        const handleDeleteItem = (item: AgendaItem) => {
            onDeleteItem?.(item);
            if (items === undefined) {
                setLocalItems((prev) => prev.filter((entry) => entry.data.id !== item.data.id));
            }
            setModalVisible(false);
        };

        const {width: screenWidth} = useWindowDimensions();

        return (
            <View style={styles.container}>
                <View style={styles.headerContainer}>
                    <WeekHeader
                        selectedDate={selectedDate}
                        onSelectedDate={setSelectedDate}
                        onOpenCalendar={handleOpenCalendar}
                        lang={lang}
                    />

                    {!agenda.isEmpty && (
                        <View style={styles.headerTitleWrapper}>
                            <Text style={styles.headerTitle}>
                                {getDayHeaderTitle(selectedDate, lang)}
                            </Text>
                        </View>
                    )}

                    <Text style={styles.syncStatusText}>
                        {content.syncStatus[syncStatus][lang]}
                    </Text>
                </View>

                {agenda.isEmpty ? (
                    <EmptyDayView
                        lang={lang}
                        onPressCreate={() => openCreateModal("task")}
                        onPressAssistant={() => handleAssistantPress(selectedDate)}
                    />
                ) : (
                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                    >
                        <HighlightSlider
                            items={agenda.sliderItems}
                            lang={lang}
                            onSelectItem={handleSelectTimelineItem}
                        />
                        <View style={[styles.dayContent, {width: screenWidth}]}>
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => openCreateModal("task")}
                                style={styles.addItemButton}>
                                <Text style={styles.addItemButtonText}>
                                    {content.addItem[lang]}
                                </Text>
                            </Pressable>

                            {timedItems.length > 0 && (
                                <DayTimeline
                                    items={timedItems}
                                    lang={lang}
                                    onSelectItem={handleSelectTimelineItem}
                                    onCompleteTask={handleCompleteTask}
                                    onReopenTask={handleReopenTask}
                                    onPressBreakSlot={(suggestedStart) =>
                                        openCreateModal("task", suggestedStart)
                                    }
                                />
                            )}

                            {(allDayItems.length > 0 || agenda.deadlineFacts.length > 0) && (
                                <>
                                    {timedItems.length > 0 && (
                                        <View style={styles.unscheduledDivider}/>
                                    )}
                                    <DayTimeline
                                        items={allDayItems}
                                        deadlineFacts={agenda.deadlineFacts}
                                        lang={lang}
                                        onSelectItem={handleSelectTimelineItem}
                                        onCompleteTask={handleCompleteTask}
                                        onReopenTask={handleReopenTask}
                                    />
                                </>
                            )}
                        </View>
                    </ScrollView>
                )}

                <CalendarModal
                    visible={calendarOpen}
                    value={selectedDate}
                    lang={lang}
                    onConfirm={(nextDate) => {
                        setSelectedDate(nextDate);
                        setCalendarOpen(false);
                    }}
                    onClose={() => setCalendarOpen(false)}
                />

                <AgendaItemModalHost
                    visible={modalVisible}
                    mode={modalMode}
                    selectedDate={selectedDate}
                    defaultKind={modalKind}
                    item={activeItem}
                    lang={lang}
                    onClose={() => setModalVisible(false)}
                    onSwitchToEdit={() => setModalMode("edit")}
                    onCreateTask={handleCreateTask}
                    onUpdateTask={handleUpdateTask}
                    onCreateEvent={handleCreateEvent}
                    onUpdateEvent={handleUpdateEvent}
                    onCreateReminder={handleCreateReminder}
                    onUpdateReminder={handleUpdateReminder}
                    onDeleteItem={handleDeleteItem}
                />
            </View>
        )
            ;
    }
;