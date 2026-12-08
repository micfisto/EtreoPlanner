import React from "react";
import { Pressable, Text, View } from "react-native";
import { AgendaItem } from "../../dto/AgendaItem";
import { PlannedTaskStatus, TaskPriority, TimeSpanString } from "../../dto/Enums";
import { AgendaItemModal } from "../../i18n/AgendaItemModal.i18n";
import { dayTimelineI18n, tr } from "../../i18n/DayTimeline.i18n";
import { Lang } from "../../i18n/i18n";
import { colors } from "../../styles/global";
import { dayTimelineStyles as styles } from "../../styles/screens/HomeScreen/DayTimeline.styles";

const DEFAULT_ACCENT_COLOR = "#C8A992";

const PRIORITY_DOT_COLORS: Record<TaskPriority, string> = {
    [TaskPriority.UrgentImportant]: colors.red,
    [TaskPriority.UrgentNotImportant]: colors.orange,
    [TaskPriority.NotUrgentImportant]: colors.green,
    [TaskPriority.NotUrgentNotImportant]: colors.violet,
};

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

function formatHm(date: Date): string {
    return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function formatDurationShort(totalMinutes: number, lang: Lang): string {
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const hLabel = tr(dayTimelineI18n.hourShort, lang);
    const mLabel = tr(dayTimelineI18n.minuteShort, lang);
    if (hours > 0 && mins > 0) return `${hours} ${hLabel} ${mins} ${mLabel}`;
    if (hours > 0) return `${hours} ${hLabel}`;
    return `${mins} ${mLabel}`;
}

function getItemStartDate(item: AgendaItem): Date {
    if (item.kind === "Event") return new Date(item.data.startAt);
    if (item.kind === "Reminder") return new Date(item.data.remindAt);
    return item.data.deadline ? new Date(item.data.deadline) : new Date();
}

export interface TimelineItemPillProps {
    item: AgendaItem;
    isAllDayItem: boolean;
    lang: Lang;
    marginBottom?: number;
    onSelect: (item: AgendaItem) => void;
    onCompleteTask?: (taskId: string, estimatedDuration?: TimeSpanString | null) => void;
}

export const TimelineItemPill: React.FC<TimelineItemPillProps> = ({
                                                                      item,
                                                                      isAllDayItem,
                                                                      lang,
                                                                      marginBottom = 0,
                                                                      onSelect,
                                                                      onCompleteTask,
                                                                  }) => {
    const startDate = getItemStartDate(item);
    const isTask = item.kind === "Task";
    const taskData = isTask ? item.data : null;

    const durationMinutes =
        !isAllDayItem && isTask && taskData
            ? parseTimeSpanMinutes(taskData.estimatedDuration)
            : !isAllDayItem && item.kind === "Event"
                ? parseTimeSpanMinutes(item.data.duration)
                : null;

    const hasDuration = !isAllDayItem && durationMinutes !== null && durationMinutes > 0;
    const endDate = hasDuration
        ? new Date(startDate.getTime() + durationMinutes * 60_000)
        : null;

    const accentColor = item.data.colorCode || DEFAULT_ACCENT_COLOR;
    const isCompleted = isTask && taskData?.status === PlannedTaskStatus.Completed;
    const descriptionText = item.data.description?.trim();

    return (
        <View style={[styles.rowWrapper, { marginBottom }]}>
            <View style={styles.timeColumn}>
                {isAllDayItem ? (
                    <Text style={styles.timeLabel} numberOfLines={2}>
                        {AgendaItemModal.fields.allDay[lang]}
                    </Text>
                ) : (
                    <>
                        <Text style={styles.timeLabel}>{formatHm(startDate)}</Text>
                        {endDate && <Text style={styles.timeLabel}>{formatHm(endDate)}</Text>}
                    </>
                )}
            </View>

            <Pressable style={styles.axisColumn} onPress={() => onSelect(item)}>
                <View
                    style={[
                        hasDuration ? styles.badgePill : styles.badgeCircle,
                        { backgroundColor: accentColor },
                    ]}
                >
                    <View style={styles.badgeInnerHole} />
                </View>
            </Pressable>

            <Pressable style={styles.contentPressable} onPress={() => onSelect(item)}>
                {hasDuration && endDate && durationMinutes && (
                    <Text style={styles.timeRangeText}>
                        {formatHm(startDate)} - {formatHm(endDate)} (
                        {formatDurationShort(durationMinutes, lang)})
                    </Text>
                )}

                <View style={styles.titleRow}>
                    <Text style={styles.titleText} numberOfLines={1}>
                        {item.data.title}
                    </Text>
                    {isTask && taskData && (
                        <View
                            style={[
                                styles.priorityDot,
                                { backgroundColor: PRIORITY_DOT_COLORS[taskData.priority] },
                            ]}
                        />
                    )}
                </View>

                {Boolean(descriptionText) && (
                    <Text style={styles.descriptionText} numberOfLines={2}>
                        {descriptionText}
                    </Text>
                )}
            </Pressable>

            {isTask && taskData && (
                <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isCompleted }}
                    style={styles.completeButtonArea}
                    onPress={() => onCompleteTask?.(taskData.id, taskData.estimatedDuration)}
                >
                    <View
                        style={[
                            styles.completeCircle,
                            isCompleted && styles.completeCircleFilled,
                        ]}
                    />
                </Pressable>
            )}
        </View>
    );
};