import React from "react";
import {Pressable, Text, View} from "react-native";
import {AgendaItem} from "../../dto/AgendaItem";
import {PlannedTaskStatus, TaskPriority, TimeSpanString} from "../../dto/Enums";
import {AgendaItemModal as content} from "../../i18n/AgendaItemModal.i18n";
import {dayTimelineI18n} from "../../i18n/DayTimeline.i18n";
import {homeScreen} from "../../i18n/HomeScreen.i18n";
import {Lang} from "../../i18n/i18n";
import {colors} from "../../styles/global";
import {dayTimelineStyles as styles} from "../../styles/screens/HomeScreen/DayTimeline.styles";
import {
    formatShortHm,
    formatTimeRangeWithDuration,
    isCanceledTask,
    isCompletedTask,
    parseTimeSpanToMinutes,
} from "../../utils/agendaHelpers";
import {resolveAgendaIcon} from "../../utils/agendaIcons";

const DEFAULT_ACCENT_COLOR = colors.beige;

const PRIORITY_DOT_COLORS: Record<TaskPriority, string> = {
    [TaskPriority.UrgentImportant]: colors.red,
    [TaskPriority.UrgentNotImportant]: colors.orange,
    [TaskPriority.NotUrgentImportant]: colors.green,
    [TaskPriority.NotUrgentNotImportant]: colors.violet,
};

function formatDeadlineDate(isoDate: string, lang: Lang): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return "";
    const locale = lang === "ru" ? "ru-RU" : "en-US";
    const datePart = date.toLocaleDateString(locale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
    if (date.getHours() === 0 && date.getMinutes() === 0) return datePart;
    const timePart = date.toLocaleTimeString(locale, {
        hour: "2-digit",
        minute: "2-digit",
    });
    return `${datePart}, ${timePart}`;
}

function getItemStartDate(item: AgendaItem): Date {
    if (item.kind === "Event") return new Date(item.data.startAt);
    if (item.kind === "Reminder") return new Date(item.data.remindAt);
    return item.data.startAt ? new Date(item.data.startAt) : new Date();
}

export interface TimelineItemPillProps {
    item: AgendaItem;
    isAllDayItem: boolean;
    isDeadlineFact?: boolean;
    lang: Lang;
    marginBottom?: number;
    onSelect: (item: AgendaItem) => void;
    onCompleteTask?: (taskId: string, estimatedDuration?: TimeSpanString | null) => void;
    onReopenTask?: (taskId: string) => void;
}

export const TimelineItemPill: React.FC<TimelineItemPillProps> = ({
                                                                      item,
                                                                      isAllDayItem,
                                                                      isDeadlineFact = false,
                                                                      lang,
                                                                      marginBottom = 0,
                                                                      onSelect,
                                                                      onCompleteTask,
                                                                      onReopenTask,
                                                                  }) => {
    const startDate = getItemStartDate(item);
    const isTask = item.kind === "Task";
    const isFact = isDeadlineFact && isTask;
    const taskData = isTask ? item.data : null;

    const durationMinutes =
        !isAllDayItem && isTask && taskData
            ? parseTimeSpanToMinutes(taskData.estimatedDuration)
            : !isAllDayItem && item.kind === "Event"
                ? parseTimeSpanToMinutes(item.data.duration)
                : null;

    const endIso =
        !isAllDayItem && item.kind === "Event" ? item.data.endAt : null;

    const hasDuration =
        !isAllDayItem &&
        ((durationMinutes !== null && durationMinutes > 0) || Boolean(endIso));

    const endDate =
        hasDuration && endIso
            ? new Date(endIso)
            : hasDuration && durationMinutes
                ? new Date(startDate.getTime() + durationMinutes * 60_000)
                : null;

    const startIsoForRange =
        item.kind === "Event"
            ? item.data.startAt
            : item.kind === "Reminder"
                ? item.data.remindAt
                : taskData?.startAt ?? startDate.toISOString();

    const rangeLabel = !isAllDayItem
        ? formatTimeRangeWithDuration(startIsoForRange, durationMinutes, endIso, lang)
        : null;

    const locationText =
        item.kind === "Event" ? item.data.location?.trim() || "" : "";

    const deadlineText =
        isTask && taskData
            ? taskData.deadline
                ? formatDeadlineDate(taskData.deadline, lang)
                : content.noDeadlineText[lang]
            : "";

    const accentColor = item.data.colorCode || DEFAULT_ACCENT_COLOR;
    const IconComponent = resolveAgendaIcon(item.data.iconCode, item.kind);
    const isCompleted = isTask && isCompletedTask(taskData?.status);
    const isCanceled = isTask && isCanceledTask(taskData?.status);
    const isChecked = isCompleted || isCanceled;
    const titleText = item.data.title?.trim() || "";
    const descriptionText = item.data.description?.trim() || "";
    const priorityDotColor =
        isTask && taskData ? PRIORITY_DOT_COLORS[taskData.priority] ?? colors.violet : null;

    return (
        <View
            style={[
                styles.rowWrapper,
                isFact && styles.deadlineFactRow,
                isChecked && styles.completedRow,
                {marginBottom},
            ]}
        >
            {!isFact && !isAllDayItem && (
                <View style={styles.timeColumn}>
                    {!isCanceled && (
                        <>
                            <Text style={styles.timeLabel}>
                                {formatShortHm(startDate)}
                            </Text>
                            {endDate && !Number.isNaN(endDate.getTime()) && (
                                <Text style={styles.timeLabel}>
                                    {formatShortHm(endDate)}
                                </Text>
                            )}
                        </>
                    )}
                </View>
            )}

            <Pressable style={styles.contentPressable} onPress={() => onSelect(item)}>
                <View
                    style={[
                        hasDuration ? styles.badgePill : styles.badgeCircle,
                        {backgroundColor: accentColor},
                    ]}
                >
                    <IconComponent width={20} height={20} color={colors.darkGreyMain} />
                </View>

                <View style={styles.mainItemContent}>
                    {!isAllDayItem && hasDuration && rangeLabel && !isCanceled && (
                        <Text style={styles.timeRangeText} numberOfLines={1} ellipsizeMode="tail">
                            {rangeLabel}
                        </Text>
                    )}

                    {isCanceled && (
                        <View style={styles.canceledBadge}>
                            <Text
                                style={styles.canceledBadgeText}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {content.taskStatus[PlannedTaskStatus.Canceled][lang]}
                            </Text>
                        </View>
                    )}

                    {isFact && !isCanceled && (
                        <View style={styles.deadlineBadge}>
                            <Text
                                style={styles.deadlineBadgeText}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {dayTimelineI18n.deadlineToday[lang]}
                            </Text>
                        </View>
                    )}

                    <View style={styles.titleRow}>
                        <Text
                            style={[styles.titleText, isCompleted && styles.completedTitleText]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {titleText}
                        </Text>
                        {priorityDotColor && (
                            <View style={[styles.priorityDot, {backgroundColor: priorityDotColor}]} />
                        )}
                    </View>

                    {Boolean(descriptionText) && (
                        <Text style={styles.descriptionText} numberOfLines={2} ellipsizeMode="tail">
                            {descriptionText}
                        </Text>
                    )}

                    {Boolean(locationText) && (
                        <Text style={styles.metaText} numberOfLines={1} ellipsizeMode="tail">
                            {homeScreen.placeLabel[lang]}: {locationText}
                        </Text>
                    )}

                    {Boolean(deadlineText) && (
                        <Text style={styles.metaText} numberOfLines={1} ellipsizeMode="tail">
                            {content.fields.deadline[lang]}: {deadlineText}
                        </Text>
                    )}
                </View>
            </Pressable>

            {isTask && taskData && (
                <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{checked: isChecked}}
                    style={styles.completeButtonArea}
                    onPress={() =>
                        isChecked
                            ? onReopenTask?.(taskData.id)
                            : onCompleteTask?.(taskData.id, taskData.estimatedDuration)
                    }
                >
                    <View
                        style={[
                            styles.completeCircle,
                            isChecked && styles.completeCircleFilled,
                        ]}
                    />
                </Pressable>
            )}
        </View>
    );
};