import React, {useMemo, useState} from "react";
import {Pressable, ScrollView, Text, useWindowDimensions, View} from "react-native";
import {AgendaItem} from "../dto/AgendaItem";
import {EventRequestDto} from "../dto/Event.dto";
import {
    CompletionDetailsDto,
    PlannedTaskRequestDto,
    UpdatePlannedTaskDto,
} from "../dto/PlannedTask.dto";
import {ReminderRequestDto} from "../dto/Reminder.dto";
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
    items: AgendaItem[];
    lang?: Lang;
    onOpenCalendar?: () => void;
    onOpenAssistant?: (selectedDate: Date, suggestedStart?: Date) => void;
    onPressAssistant?: (selectedDate: Date, suggestedStart?: Date) => void;
    onCreateTask?: (dto: PlannedTaskRequestDto) => Promise<boolean | void> | boolean | void;
    onUpdateTask?: (id: string, dto: UpdatePlannedTaskDto) => Promise<boolean | void> | boolean | void;
    onCompleteTask?: (taskId: string, details: CompletionDetailsDto) => Promise<boolean | void> | boolean | void;
    onReopenTask?: (taskId: string) => Promise<boolean | void> | boolean | void;
    onCancelTask?: (taskId: string) => Promise<boolean | void> | boolean | void;
    onCreateEvent?: (dto: EventRequestDto) => Promise<boolean | void> | boolean | void;
    onUpdateEvent?: (id: string, dto: EventRequestDto) => Promise<boolean | void> | boolean | void;
    onCreateReminder?: (dto: ReminderRequestDto) => Promise<boolean | void> | boolean | void;
    onUpdateReminder?: (id: string, dto: ReminderRequestDto) => Promise<boolean | void> | boolean | void;
    onDeleteItem?: (item: AgendaItem) => Promise<boolean | void> | boolean | void;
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
                                                          onOpenCalendar,
                                                          onOpenAssistant,
                                                          onPressAssistant,
                                                          onCreateTask,
                                                          onUpdateTask,
                                                          onCompleteTask,
                                                          onReopenTask,
                                                          onCancelTask,
                                                          onCreateEvent,
                                                          onUpdateEvent,
                                                          onCreateReminder,
                                                          onUpdateReminder,
                                                          onDeleteItem,
                                                      }) => {
        const [selectedDate, setSelectedDate] = useState<Date>(() => startOfDay(new Date()));

        const [modalVisible, setModalVisible] = useState(false);
        const [modalMode, setModalMode] = useState<AgendaModalMode>("create");
        const [modalKind, setModalKind] = useState<AgendaItemKind>("task");
        const [activeItem, setActiveItem] = useState<AgendaItem | null>(null);

        const [calendarOpen, setCalendarOpen] = useState(false);

        const agenda = useMemo(
            () => buildDayAgenda(items, selectedDate),
            [items, selectedDate]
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

        const handleCreateTask = async (dto: PlannedTaskRequestDto) => {
            const result = await onCreateTask?.(dto);
            if (result === false) return;
            setModalVisible(false);
        };

        const handleUpdateTask = async (id: string, dto: UpdatePlannedTaskDto) => {
            const result = await onUpdateTask?.(id, dto);
            if (result === false) return;
            setModalVisible(false);
        };

        const handleCompleteTask = (taskId: string, details: CompletionDetailsDto) => {
            onCompleteTask?.(taskId, details);
        };

        const handleReopenTask = (taskId: string) => {
            onReopenTask?.(taskId);
        };

        const handleCreateEvent = async (dto: EventRequestDto) => {
            const result = await onCreateEvent?.(dto);
            if (result === false) return;
            setModalVisible(false);
        };

        const handleUpdateEvent = async (id: string, dto: EventRequestDto) => {
            const result = await onUpdateEvent?.(id, dto);
            if (result === false) return;
            setModalVisible(false);
        };

        const handleCreateReminder = async (dto: ReminderRequestDto) => {
            const result = await onCreateReminder?.(dto);
            if (result === false) return;
            setModalVisible(false);
        };

        const handleUpdateReminder = async (id: string, dto: ReminderRequestDto) => {
            const result = await onUpdateReminder?.(id, dto);
            if (result === false) return;
            setModalVisible(false);
        };

        const handleDeleteItem = async (item: AgendaItem) => {
            const result = await onDeleteItem?.(item);
            if (result === false) return;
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
                        setSelectedDate(startOfDay(nextDate));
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
                    onCancelTask={onCancelTask}
                />
            </View>
        )
            ;
    }
;