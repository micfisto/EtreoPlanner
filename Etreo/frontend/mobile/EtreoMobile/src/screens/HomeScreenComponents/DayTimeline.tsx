import React, {useMemo, useState} from "react";
import {
    Pressable,
    Text,
    View,
} from "react-native";
import {AgendaItem} from "../../dto/AgendaItem";
import {TaskPriority, TimeSpanString} from "../../dto/Enums";
import {CompletionDetailsDto} from "../../dto/PlannedTask.dto";
import {dayTimelineI18n as content, tr, trPlural} from "../../i18n/DayTimeline.i18n";
import {AgendaItemModal} from "../../i18n/AgendaItemModal.i18n";
import {Lang} from "../../i18n/i18n";
import {dayTimelineStyles as styles} from "../../styles/screens/HomeScreen/DayTimeline.styles";
import {isAllDayAgendaItem} from "../../utils/agendaHelpers";
import {TimelineItemPill} from "./TimelineItemPill";
import {TaskCompletionModal} from "./agenda/TaskCompletionModal";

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
    onCompleteTask: (taskId: string, details: CompletionDetailsDto) => Promise<boolean | void> | boolean | void;
    onReopenTask?: (taskId: string) => Promise<boolean | void> | boolean | void;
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
    const [completionTask, setCompletionTask] = useState<{
        taskId: string;
        estimatedMinutes: number;
    } | null>(null);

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
    const eventsTitle = trPlural(content.allDayEventsTitle, allDayEvents.length, lang);
    const tasksTitle = trPlural(content.allDayTasksTitle, allDayTasks.length, lang);

    const openCompletionModal = (taskId: string, estimatedSpan?: TimeSpanString | null) => {
        const estMins = parseTimeSpanMinutes(estimatedSpan);
        setCompletionTask({
            taskId,
            estimatedMinutes: estMins && estMins > 0 ? estMins : 30,
        });
    };

    const handleCompleteTask = async (details: CompletionDetailsDto) => {
        if (!completionTask) return;
        const result = await onCompleteTask(completionTask.taskId, {
            actualDuration: details.actualDuration,
            mood: details.mood,
        });
        if (result === false) return;
        setCompletionTask(null);
    };

    const handleSkipCompletion = async () => {
        if (!completionTask) return;
        const result = await onCompleteTask(completionTask.taskId, {
            actualDuration: null,
            mood: null,
        });
        if (result === false) return;
        setCompletionTask(null);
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
                                    <View
                                        style={[
                                            styles.dashedConnector,
                                            {height: BREAK_DASH_HEIGHT},
                                        ]}
                                    />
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

            <TaskCompletionModal
                visible={completionTask !== null}
                lang={lang}
                estimatedMinutes={completionTask?.estimatedMinutes ?? null}
                onComplete={handleCompleteTask}
                onClose={handleSkipCompletion}
            />
        </View>
    );
};