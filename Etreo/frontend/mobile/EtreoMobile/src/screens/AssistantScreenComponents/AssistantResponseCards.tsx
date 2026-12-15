import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { PlannedTaskStatus, TaskPriority } from '../../dto/Enums';
import {
    PlannedTaskRequestDto,
    PlannedTaskResponseDto,
    UpdatePlannedTaskDto,
} from '../../dto/PlannedTask.dto';
import { AgendaItem } from '../../dto/AgendaItem';
import { AgendaItemModal as agendaItemContent } from '../../i18n/AgendaItemModal.i18n';
import { assistantScreen as content } from '../../i18n/AssistantScreen.i18n';
import { Lang } from '../../i18n/i18n';
import { colors } from '../../styles/global';
import { assistantScreenStyles as styles } from '../../styles/screens/AssistantScreen.styles';
import { parseTimeSpanToMinutes } from '../../utils/agendaHelpers';
import {
    AssistantOverdueReminder,
    AssistantResponse,
    AssistantTaskSuggestion,
} from '../../services/assistantService';
import { AgendaItemModalHost } from '../HomeScreenComponents/AgendaItemModalHost';

interface VisibleReminder {
    key: string;
    reminder: AssistantOverdueReminder;
}

interface AssistantResponseCardsProps {
    response: AssistantResponse;
    lang: Lang;
    tasks: PlannedTaskResponseDto[];
    visibleReminders: VisibleReminder[];
    onHideReminder: (key: string) => void;
    onPostponeReminder: (reminder: AssistantOverdueReminder, key: string) => void;
    onOpenSchedule?: () => void;
    onCreateTask?: (dto: PlannedTaskRequestDto) => Promise<boolean | void> | boolean | void;
}

function normalizeTitle(value: string): string {
    return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function isDuplicateTitle(title: string, existingTitles: string[]): boolean {
    const normalized = normalizeTitle(title);
    if (!normalized) return false;
    return existingTitles.some((existing) => normalizeTitle(existing) === normalized);
}

function minutesToTimeSpan(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
}

function toIsoDateOrNull(value: string | null): string | null {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function formatSuggestedDate(value: string | null, lang: Lang): string | null {
    const iso = toIsoDateOrNull(value);
    if (!iso) return null;
    const locale = lang === 'ru' ? 'ru-RU' : 'en-US';
    return new Date(iso).toLocaleDateString(locale);
}

function suggestionToDraft(suggestion: AssistantTaskSuggestion): PlannedTaskRequestDto {
    return {
        title: suggestion.title,
        description: null,
        deadline: toIsoDateOrNull(suggestion.suggestedDate),
        startAt: null,
        estimatedDuration:
            suggestion.estimatedMinutes > 0
                ? minutesToTimeSpan(Math.round(suggestion.estimatedMinutes))
                : null,
        priority: null,
        iconCode: null,
        colorCode: null,
    };
}

function draftToSyntheticTask(draft: PlannedTaskRequestDto): PlannedTaskResponseDto {
    return {
        id: 'assistant-suggestion',
        userId: 'assistant-suggestion',
        title: draft.title,
        description: draft.description,
        deadline: draft.deadline,
        startAt: draft.startAt,
        estimatedDuration: draft.estimatedDuration,
        status: PlannedTaskStatus.Active,
        priority: draft.priority ?? TaskPriority.NotUrgentNotImportant,
        actualDuration: null,
        mood: null,
        iconCode: draft.iconCode,
        colorCode: draft.colorCode,
    };
}

interface SuggestedTaskCardProps {
    suggestion: AssistantTaskSuggestion;
    lang: Lang;
    existingTitles: string[];
    onCreateTask?: (dto: PlannedTaskRequestDto) => Promise<boolean | void> | boolean | void;
}

const SuggestedTaskCard: React.FC<SuggestedTaskCardProps> = ({
    suggestion,
    lang,
    existingTitles,
    onCreateTask,
}) => {
    const [draft, setDraft] = useState<PlannedTaskRequestDto>(() =>
        suggestionToDraft(suggestion)
    );
    const [editOpen, setEditOpen] = useState(false);
    const [dismissed, setDismissed] = useState(false);
    const [added, setAdded] = useState(false);
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const syntheticTask = useMemo(() => draftToSyntheticTask(draft), [draft]);
    const syntheticItem = useMemo<AgendaItem>(
        () => ({ kind: 'Task', data: syntheticTask }),
        [syntheticTask]
    );

    const duplicate = isDuplicateTitle(draft.title, existingTitles);
    const canAdd = draft.title.trim().length > 0 && !added && !adding && Boolean(onCreateTask);
    const suggestedDateLabel = formatSuggestedDate(draft.deadline, lang);
    const durationMinutes = parseTimeSpanToMinutes(draft.estimatedDuration);
    const durationLabel =
        durationMinutes !== null && durationMinutes > 0
            ? `${durationMinutes} ${content.minutesLabel[lang]}`
            : null;
    const priorityLabel = draft.priority
        ? agendaItemContent.priorities[draft.priority][lang]
        : null;

    const handleAdd = async () => {
        if (!canAdd) return;
        setAdding(true);
        setError(null);
        try {
            const result = await onCreateTask?.({ ...draft, title: draft.title.trim() });
            if (result === false) {
                setError(content.createError[lang]);
            } else {
                setAdded(true);
            }
        } catch (error) {
            console.error('Failed to add suggested task', error);
            setError(content.createError[lang]);
        } finally {
            setAdding(false);
        }
    };

    const handleDraftUpdate = (_id: string, dto: UpdatePlannedTaskDto) => {
        setDraft({
            title: dto.title,
            description: dto.description,
            deadline: dto.deadline,
            startAt: dto.startAt,
            estimatedDuration: dto.estimatedDuration,
            priority: dto.priority,
            iconCode: dto.iconCode,
            colorCode: dto.colorCode,
        });
    };

    if (dismissed) return null;

    return (
        <View style={styles.taskCard}>
            <View style={styles.taskHeaderRow}>
                <View
                    style={[
                        styles.taskColorDot,
                        { backgroundColor: draft.colorCode ?? colors.beige },
                    ]}
                />
                <Text style={styles.taskTitleText} numberOfLines={2}>
                    {draft.title}
                </Text>
            </View>
            {draft.description ? (
                <Text style={styles.taskDescriptionText} numberOfLines={3}>
                    {draft.description}
                </Text>
            ) : null}
            {suggestedDateLabel || durationLabel || priorityLabel ? (
                <View style={styles.taskMetaRow}>
                    {suggestedDateLabel ? (
                        <Text style={styles.metaText}>
                            {content.dateLabel[lang]}: {suggestedDateLabel}
                        </Text>
                    ) : null}
                    {durationLabel ? (
                        <Text style={styles.metaText}>{durationLabel}</Text>
                    ) : null}
                    {priorityLabel ? (
                        <Text style={styles.metaText}>{priorityLabel}</Text>
                    ) : null}
                </View>
            ) : null}
            {duplicate && !added ? (
                <Text style={styles.duplicateWarning}>{content.duplicateWarning[lang]}</Text>
            ) : null}
            {error ? <Text style={styles.taskError}>{error}</Text> : null}
            <View style={styles.taskActions}>
                {added ? (
                    <Text style={styles.addedText}>{content.added[lang]}</Text>
                ) : (
                    <>
                        <Pressable
                            onPress={() => setEditOpen(true)}
                            style={styles.taskSecondaryButton}
                        >
                            <Text style={styles.taskSecondaryButtonText}>
                                {content.edit[lang]}
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={handleAdd}
                            disabled={!canAdd}
                            style={[styles.addButton, !canAdd && { opacity: 0.5 }]}
                        >
                            {adding ? (
                                <ActivityIndicator size="small" color={colors.cream} />
                            ) : (
                                <Text style={styles.addButtonText}>{content.add[lang]}</Text>
                            )}
                        </Pressable>
                        <Pressable
                            onPress={() => setDismissed(true)}
                            style={styles.taskSecondaryButton}
                        >
                            <Text style={styles.taskSecondaryButtonText}>
                                {content.hide[lang]}
                            </Text>
                        </Pressable>
                    </>
                )}
            </View>
            <AgendaItemModalHost
                visible={editOpen}
                mode="edit"
                selectedDate={new Date()}
                item={syntheticItem}
                lang={lang}
                onClose={() => setEditOpen(false)}
                onUpdateTask={handleDraftUpdate}
            />
        </View>
    );
};

export const AssistantResponseCards: React.FC<AssistantResponseCardsProps> = ({
    response,
    lang,
    tasks,
    visibleReminders,
    onHideReminder,
    onPostponeReminder,
    onOpenSchedule,
    onCreateTask,
}) => {
    return (
        <View style={styles.assistantExtra}>
            {response.wellbeingNote ? (
                <View style={[styles.card, styles.wellbeingCard]}>
                    <Text style={styles.cardTitle}>{content.wellbeingTitle[lang]}</Text>
                    <Text style={styles.cardText}>{response.wellbeingNote}</Text>
                </View>
            ) : null}

            {visibleReminders.map((item) => {
                const canPostpone = Boolean(
                    item.reminder.taskId && tasks.some((task) => task.id === item.reminder.taskId)
                );
                return (
                    <View key={item.key} style={[styles.card, styles.overdueCard]}>
                        <Text style={styles.cardTitle}>{item.reminder.title}</Text>
                        <Text style={styles.cardText}>{item.reminder.gentlePrompt}</Text>
                        <View style={styles.reminderActions}>
                            <Pressable
                                onPress={() => onPostponeReminder(item.reminder, item.key)}
                                disabled={!canPostpone}
                                style={[styles.smallButton, !canPostpone && { opacity: 0.4 }]}
                            >
                                <Text style={styles.smallButtonText}>{content.postpone[lang]}</Text>
                            </Pressable>
                            <Pressable onPress={onOpenSchedule} style={styles.smallButton}>
                                <Text style={styles.smallButtonText}>{content.open[lang]}</Text>
                            </Pressable>
                            <Pressable onPress={() => onHideReminder(item.key)} style={styles.smallButton}>
                                <Text style={styles.smallButtonText}>{content.hide[lang]}</Text>
                            </Pressable>
                        </View>
                    </View>
                );
            })}

            {response.tasks.length > 0 ? (
                <View style={[styles.card, styles.suggestedCard]}>
                    <Text style={[styles.cardTitle, styles.suggestedCardTitle]}>
                        {content.suggestedTitle[lang]}
                    </Text>
                    {response.tasks.map((suggestion, index) => {
                        const otherSuggestionTitles = response.tasks
                            .filter((_, i) => i !== index)
                            .map((item) => item.title);
                        const existingTitles = [
                            ...tasks.map((task) => task.title),
                            ...otherSuggestionTitles,
                        ];
                        return (
                            <SuggestedTaskCard
                                key={`${index}-${suggestion.title}`}
                                suggestion={suggestion}
                                lang={lang}
                                existingTitles={existingTitles}
                                onCreateTask={onCreateTask}
                            />
                        );
                    })}
                </View>
            ) : null}
        </View>
    );
};
