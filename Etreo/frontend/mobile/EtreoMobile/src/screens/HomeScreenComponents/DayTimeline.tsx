import React, {useMemo, useState} from "react";
import {
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";
import {AgendaItem} from "../../dto/AgendaItem";
import {Mood, TaskPriority, TimeSpanString} from "../../dto/Enums";
import {CompletionDetailsDto} from "../../dto/PlannedTask.dto";
import {dayTimelineI18n as content, tr} from "../../i18n/DayTimeline.i18n";
import {AgendaItemModal} from "../../i18n/AgendaItemModal.i18n";
import {Lang} from "../../i18n/i18n";
import {colors} from "../../styles/global";
import {AddAgendaItemModalStyles} from "../../styles/screens/HomeScreen/AddAgendaItemModal.styles";
import {dayTimelineStyles as styles} from "../../styles/screens/HomeScreen/DayTimeline.styles";
import {isAllDayAgendaItem} from "../../utils/agendaHelpers";
import {TimelineItemPill} from "./TimelineItemPill";

const BREAK_THRESHOLD_MINUTES = 30;
const ITEM_GAP = 20;
const BREAK_DASH_HEIGHT = 70;

const PRIORITY_RANK: Record<TaskPriority, number> = {
    [TaskPriority.UrgentImportant]: 0,
    [TaskPriority.UrgentNotImportant]: 1,
    [TaskPriority.NotUrgentImportant]: 2,
    [TaskPriority.NotUrgentNotImportant]: 3,
};

function priorityRank(priority: TaskPriority): number {
    return PRIORITY_RANK[priority] ?? 99;
}

function capitalizeFirst(value: string): string {
    const trimmed = value.trim();
    if (!trimmed) return "";
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

interface DayTimelineProps {
    items: AgendaItem[];
    deadlineFacts?: AgendaItem[];
    lang?: Lang;
    onSelectItem: (item: AgendaItem) => void;
    onCompleteTask: (taskId: string, details: CompletionDetailsDto) => void;
    onReopenTask?: (taskId: string) => void;
    onPressBreakSlot?: (suggestedStart: Date) => void;
}

function parseTimeSpanMinutes(span: TimeSpanString | null | undefined): number | null {
    if (!span) return null;
    const match = /^(?:(\d+)\.)?(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(span.trim());
    if (!match) return null;
    const [, days = "0", hours, minutes, seconds = "0"] = match;
    return (
        Number(days) * 24 * 60 +
        Number(hours) * 60 +
        Number(minutes) +
        Math.round(Number(seconds) / 60)
    );
}

function minutesToTimeSpan(totalMinutes: number): TimeSpanString {
    const safe = Math.max(0, Math.round(totalMinutes));
    const hours = Math.floor(safe / 60);
    const mins = safe % 60;
    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00`;
}

function formatDurationShort(totalMinutes: number, lang: Lang): string {
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const hLabel = tr(content.hourShort, lang);
    const mLabel = tr(content.minuteShort, lang);
    if (hours > 0 && mins > 0) return `${hours} ${hLabel} ${mins} ${mLabel}`;
    if (hours > 0) return `${hours} ${hLabel}`;
    return `${mins} ${mLabel}`;
}

function getItemStartDate(item: AgendaItem): Date {
    if (item.kind === "Event") return new Date(item.data.startAt);
    if (item.kind === "Reminder") return new Date(item.data.remindAt);
    return item.data.startAt ? new Date(item.data.startAt) : new Date();
}

export const DayTimeline: React.FC<DayTimelineProps> = ({
                                                            items,
                                                            deadlineFacts = [],
                                                            lang = "ru",
                                                            onSelectItem,
                                                            onCompleteTask,
                                                            onReopenTask,
                                                            onPressBreakSlot,
                                                        }) => {
    const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);
    const [minutesInput, setMinutesInput] = useState<string>("30");
    const [selectedMood, setSelectedMood] = useState<Mood | null>(Mood.NotBad);

    const {timedSorted, allDaySorted} = useMemo(() => {
        const timed: AgendaItem[] = [];
        const allDay: AgendaItem[] = [];

        for (const item of items) {
            if (isAllDayAgendaItem(item)) {
                allDay.push(item);
            } else {
                timed.push(item);
            }
        }

        timed.sort((a, b) => getItemStartDate(a).getTime() - getItemStartDate(b).getTime());
        return {timedSorted: timed, allDaySorted: allDay};
    }, [items]);

    const allDayEvents = useMemo(
        () => allDaySorted.filter((item) => item.kind === "Event"),
        [allDaySorted]
    );

    const allDayTasks = useMemo(
        () =>
            allDaySorted
                .filter((item) => item.kind === "Task")
                .sort(
                    (a, b) =>
                        priorityRank(a.data.priority) - priorityRank(b.data.priority)
                ),
        [allDaySorted]
    );

    const allDayTitle = capitalizeFirst(AgendaItemModal.fields.allDay[lang]);
    const eventsTitle =
        content.allDayEventsTitle[lang][allDayEvents.length === 1 ? "one" : "other"];
    const tasksTitle =
        content.allDayTasksTitle[lang][allDayTasks.length === 1 ? "one" : "other"];

    const openCompletionModal = (taskId: string, estimatedSpan?: TimeSpanString | null) => {
        const estMins = parseTimeSpanMinutes(estimatedSpan);
        setMinutesInput(estMins && estMins > 0 ? String(estMins) : "30");
        setSelectedMood(Mood.NotBad);
        setCompletingTaskId(taskId);
    };

    const handleConfirmCompletion = () => {
        if (!completingTaskId) return;
        const parsedMinutes = Number(minutesInput);
        const actualDuration =
            Number.isFinite(parsedMinutes) && parsedMinutes > 0
                ? minutesToTimeSpan(parsedMinutes)
                : null;

        onCompleteTask(completingTaskId, {
            actualDuration,
            mood: selectedMood,
        });
        setCompletingTaskId(null);
    };

    const handleSkipCompletion = () => {
        if (!completingTaskId) return;
        onCompleteTask(completingTaskId, {
            actualDuration: null,
            mood: null,
        });
        setCompletingTaskId(null);
    };

    return (
        <View style={styles.container}>
            {deadlineFacts.map((item) => (
                <TimelineItemPill
                    key={`deadline-fact-${item.data.id}`}
                    item={item}
                    isAllDayItem
                    isDeadlineFact
                    lang={lang}
                    marginBottom={ITEM_GAP}
                    onSelect={onSelectItem}
                    onCompleteTask={openCompletionModal}
                    onReopenTask={onReopenTask}
                />
            ))}

            {timedSorted.map((item, idx) => {
                const startDate = getItemStartDate(item);
                const durationMinutes =
                    item.kind === "Task"
                        ? parseTimeSpanMinutes(item.data.estimatedDuration)
                        : item.kind === "Event"
                            ? parseTimeSpanMinutes(item.data.duration)
                            : null;
                const endDate =
                    durationMinutes !== null && durationMinutes > 0
                        ? new Date(startDate.getTime() + durationMinutes * 60_000)
                        : null;

                const isLast = idx === timedSorted.length - 1;
                const nextItem = !isLast ? timedSorted[idx + 1] : null;

                let breakMinutes: number | null = null;
                let breakStartDate: Date | null = null;

                if (nextItem) {
                    const anchorEnd = endDate ?? startDate;
                    const nextStart = getItemStartDate(nextItem);
                    const diffMin = Math.round((nextStart.getTime() - anchorEnd.getTime()) / 60_000);
                    if (diffMin > BREAK_THRESHOLD_MINUTES) {
                        breakMinutes = diffMin;
                        breakStartDate = anchorEnd;
                    }
                }

                const hasBreakAfter = breakMinutes !== null && breakStartDate !== null;

                return (
                    <React.Fragment key={item.data.id}>
                        <TimelineItemPill
                            item={item}
                            isAllDayItem={false}
                            lang={lang}
                            onSelect={onSelectItem}
                            onCompleteTask={openCompletionModal}
                            onReopenTask={onReopenTask}
                        />

                        {hasBreakAfter && breakMinutes !== null && breakStartDate && (
                            <View style={styles.breakRow}>
                                <View style={styles.timeColumn}/>
                                <View style={styles.connectorAxis}>
                                    <View style={{height: BREAK_DASH_HEIGHT,}}/>
                                </View>
                                <View
                                    style={styles.contentPressable}>
                                    <View
                                        style={styles.breakCircle}/>
                                    <View>
                                        <Text style={styles.breakText}>
                                            {tr(content.breakPrefix, lang)}{" "}
                                            {formatDurationShort(breakMinutes, lang)}.
                                        </Text>
                                        <Pressable onPress={() => onPressBreakSlot?.(breakStartDate)}>
                                            <Text style={styles.breakActionText}>
                                                {tr(content.addHereAction, lang)}
                                            </Text>
                                        </Pressable>
                                    </View>
                                </View>
                            </View>
                        )}

                        {!hasBreakAfter && !isLast && (
                            <View style={styles.connectorWrapper}>
                                <View style={styles.timeColumn}/>
                                <View style={styles.connectorAxis}>
                                    <View style={styles.solidConnector}/>
                                </View>
                            </View>
                        )}
                    </React.Fragment>
                );
            })}

            {allDaySorted.length > 0 && (
                <View style={styles.allDaySection}>
                    <Text style={styles.sectionHeader}>{allDayTitle}</Text>

                    {allDayEvents.length > 0 && (
                        <>
                            <Text style={styles.subsectionHeader}>{eventsTitle}</Text>
                            {allDayEvents.map((item) => (
                                <TimelineItemPill
                                    key={item.data.id}
                                    item={item}
                                    isAllDayItem
                                    lang={lang}
                                    onSelect={onSelectItem}
                                    onCompleteTask={openCompletionModal}
                                    onReopenTask={onReopenTask}
                                />
                            ))}
                        </>
                    )}

                    {allDayTasks.length > 0 && (
                        <>
                            <Text style={styles.subsectionHeader}>{tasksTitle}</Text>
                            {allDayTasks.map((item) => (
                                <TimelineItemPill
                                    key={item.data.id}
                                    item={item}
                                    isAllDayItem
                                    lang={lang}
                                    onSelect={onSelectItem}
                                    onCompleteTask={openCompletionModal}
                                    onReopenTask={onReopenTask}
                                />
                            ))}
                        </>
                    )}
                </View>
            )}

            <Modal
                visible={completingTaskId !== null}
                transparent
                animationType="fade"
                onRequestClose={handleSkipCompletion}
            >
                <View style={AddAgendaItemModalStyles.container}>
                    <View style={AddAgendaItemModalStyles.modalCard}>
                        <Text style={AddAgendaItemModalStyles.title}>
                            {tr(content.completionTitle, lang)}
                        </Text>

                        <Text style={styles.timeRangeText}>
                            {tr(content.actualDurationLabel, lang)}
                        </Text>
                        <TextInput
                            value={minutesInput}
                            onChangeText={setMinutesInput}
                            keyboardType="number-pad"
                            placeholderTextColor={colors.greyMain}
                            style={{
                                backgroundColor: colors.cream,
                                color: colors.greyMain,
                                borderRadius: 10,
                                paddingHorizontal: 12,
                                paddingVertical: 8,
                                marginBottom: 12,
                            }}
                        />

                        <Text style={styles.timeRangeText}>
                            {tr(content.moodLabel, lang)}
                        </Text>
                        <View style={[styles.priorityTrack, {marginBottom: 16}]}>
                            {Object.values(Mood).map((moodItem) => {
                                const active = selectedMood === moodItem;
                                return (
                                    <Pressable
                                        key={moodItem}
                                        onPress={() => setSelectedMood(moodItem)}
                                        style={[
                                            styles.prioritySegment,
                                            active && styles.prioritySegmentActive,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.prioritySegmentText,
                                                active && styles.prioritySegmentTextActive,
                                            ]}
                                        >
                                            {tr(content.moods[moodItem], lang)}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>

                        <View style={AddAgendaItemModalStyles.buttonsContainer}>
                            <Pressable
                                style={AddAgendaItemModalStyles.cancelButton}
                                onPress={handleSkipCompletion}
                            >
                                <Text style={AddAgendaItemModalStyles.cancelButtonText}>
                                    {tr(content.skipCompletion, lang)}
                                </Text>
                            </Pressable>
                            <Pressable
                                style={AddAgendaItemModalStyles.saveButton}
                                onPress={handleConfirmCompletion}
                            >
                                <Text style={AddAgendaItemModalStyles.saveButtonText}>
                                    {tr(content.saveCompletion, lang)}
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};