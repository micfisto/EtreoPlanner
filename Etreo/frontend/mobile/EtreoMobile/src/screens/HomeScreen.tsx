import React, {useCallback, useEffect, useMemo, useState} from "react";
import {Lang} from "../i18n/i18n";
import {homeScreen} from "../i18n/HomeScreen.i18n";
import {
    KeyboardAvoidingView, View, Platform, Text, Animated,
} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {homeScreenStyle} from "../styles/screens/HomeScreen/HomeScreen.styles";
import {AgendaItem} from "../dto/AgendaItem";
import {PlannedTaskRequestDto, PlannedTaskResponseDto, UpdatePlannedTaskDto} from "../dto/PlannedTask.dto";
import {EventRequestDto} from "../dto/Event.dto";
import {ReminderRequestDto} from "../dto/Reminder.dto";
import {
    createEvent,
    createPlannedTask,
    createReminder,
    deleteEvent,
    deletePlannedTask,
    deleteReminder,
    listEvents,
    listPlannedTasks,
    listReminders,
    updateEvent,
    updatePlannedTask,
    updateReminder,
} from "../db/agendaRepository";
import {buildDayAgenda, HighlightCardItem, isSameCalendarDay} from "../utils/agendaHelpers";
import {WeekHeader} from "./HomeScreenComponents/WeekHeader";
import {EmptyDayView} from "./HomeScreenComponents/EmptyDayView";
import ScrollView = Animated.ScrollView;
import {AgendaItemModalHost} from "./HomeScreenComponents/AgendaItemModalHost";

interface HomeScreenProps {
    lang?: Lang;
    onOpenCalendar?: () => void;
    onToggleTaskComplete?: (task: PlannedTaskResponseDto) => void;
    onPressCreate?: () => void;
    onPressAssistant?: () => void;
    onPressItem?: (item: AgendaItem) => void;
}

const content = homeScreen;

function getPlansHeading(selectedDate: Date, lang: Lang): string {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (isSameCalendarDay(selectedDate, today))
        return `${content.whatPlansTitle[lang]}\n${content.whatPlansToday[lang]}`;

    if (isSameCalendarDay(selectedDate, tomorrow))
        return `${content.whatPlansTitle[lang]}\n${content.whatPlansTomorrow[lang]}`;

    if (isSameCalendarDay(selectedDate, yesterday))
        return `${content.yesterdayTitle[lang]}`;

    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfSelected = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate()
    );

    if (startOfSelected < startOfToday)
        return `${content.pastDayTitle[lang]}`;

    const daySuffix = content.whatPlansDay[selectedDate.getDay()][lang];
    return `${content.whatPlansTitle[lang]}\n${daySuffix}`;

}

export const HomeScreen: React.FC<HomeScreenProps> = ({
                                                          lang = 'ru',
                                                          onOpenCalendar = () => {
                                                          },
                                                          onToggleTaskComplete = () => {
                                                          },
                                                          onPressCreate = () => {
                                                          },
                                                          onPressAssistant = () => {
                                                          },
                                                          onPressItem = () => {
                                                          }
                                                      }) => {
    const styles = homeScreenStyle;

    const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

    const [agendaItems, setAgendaItems] = useState<AgendaItem[]>([]);

    const reloadAgenda = useCallback(async () => {
        const [tasks, events, reminders] = await Promise.all([
            listPlannedTasks(),
            listEvents(),
            listReminders(),
        ]);
        setAgendaItems([
            ...tasks.map((data) => ({ kind: 'Task' as const, data })),
            ...events.map((data) => ({ kind: 'Event' as const, data })),
            ...reminders.map((data) => ({ kind: 'Reminder' as const, data })),
        ]);
    }, []);

    useEffect(() => {
        reloadAgenda().catch((error) => {
            console.error('Failed to load agenda items', error);
        });
    }, [reloadAgenda]);

    const runMutation = useCallback(
        (mutation: () => Promise<unknown>) => {
            mutation()
                .then(() => reloadAgenda())
                .catch((error) => {
                    console.error('Agenda mutation failed', error);
                });
        },
        [reloadAgenda]
    );

    const handleCreateTask = useCallback(
        (dto: PlannedTaskRequestDto) => runMutation(() => createPlannedTask(dto)),
        [runMutation]
    );
    const handleUpdateTask = useCallback(
        (id: string, dto: UpdatePlannedTaskDto) => runMutation(() => updatePlannedTask(id, dto)),
        [runMutation]
    );
    const handleCreateEvent = useCallback(
        (dto: EventRequestDto) => runMutation(() => createEvent(dto)),
        [runMutation]
    );
    const handleUpdateEvent = useCallback(
        (id: string, dto: EventRequestDto) => runMutation(() => updateEvent(id, dto)),
        [runMutation]
    );
    const handleCreateReminder = useCallback(
        (dto: ReminderRequestDto) => runMutation(() => createReminder(dto)),
        [runMutation]
    );
    const handleUpdateReminder = useCallback(
        (id: string, dto: ReminderRequestDto) => runMutation(() => updateReminder(id, dto)),
        [runMutation]
    );
    const handleDeleteItem = useCallback(
        (item: AgendaItem) => {
            if (item.kind === 'Task') runMutation(() => deletePlannedTask(item.data.id));
            if (item.kind === 'Event') runMutation(() => deleteEvent(item.data.id));
            if (item.kind === 'Reminder') runMutation(() => deleteReminder(item.data.id));
        },
        [runMutation]
    );

    const heading = useMemo(
        () => getPlansHeading(selectedDate, lang),
        [selectedDate, lang]
    );

    const {isEmpty, sliderItems, tasks} = useMemo(
        () => buildDayAgenda(agendaItems, selectedDate),
        [agendaItems, selectedDate]
    );

    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    return (
        <SafeAreaView style={styles.container}>
            <WeekHeader selectedDate={selectedDate}
                        onSelectedDate={setSelectedDate}
                        lang={lang}
                        onOpenCalendar={() => setIsCalendarOpen(true)}
            />

            {isEmpty ? (
                <EmptyDayView
                    onPressCreate={() => setIsCreateModalOpen(true)}
                    onPressAssistant={onPressAssistant}
                    lang={lang}
                />
            ) : (
                <View>
                    <ScrollView>
                    </ScrollView>
                </View>)}

            <AgendaItemModalHost
                visible={isCreateModalOpen}
                mode="create"
                defaultKind="task"
                selectedDate={selectedDate}
                lang={lang}
                onClose={() => setIsCreateModalOpen(false)}
                onCreateTask={handleCreateTask}
                onUpdateTask={handleUpdateTask}
                onCreateEvent={handleCreateEvent}
                onUpdateEvent={handleUpdateEvent}
                onCreateReminder={handleCreateReminder}
                onUpdateReminder={handleUpdateReminder}
                onDeleteItem={handleDeleteItem}/>
        </SafeAreaView>
    );

}