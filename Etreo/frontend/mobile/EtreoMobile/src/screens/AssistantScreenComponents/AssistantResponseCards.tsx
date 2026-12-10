import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { PlannedTaskRequestDto, PlannedTaskResponseDto } from '../../dto/PlannedTask.dto';
import { assistantScreen as content } from '../../i18n/AssistantScreen.i18n';
import { Lang } from '../../i18n/i18n';
import { colors } from '../../styles/global';
import { assistantScreenStyles as styles } from '../../styles/screens/AssistantScreen.styles';
import {
    AssistantOverdueReminder,
    AssistantResponse,
    AssistantTaskSuggestion,
} from '../../services/assistantService';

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

function buildTaskDto(
    suggestion: AssistantTaskSuggestion,
    title: string,
    minutesText: string
): PlannedTaskRequestDto {
    const minutes = Number(minutesText);
    const estimatedDuration =
        Number.isFinite(minutes) && minutes > 0
            ? minutesToTimeSpan(Math.round(minutes))
            : null;

    return {
        title: title.trim(),
        description: null,
        deadline: toIsoDateOrNull(suggestion.suggestedDate),
        startAt: null,
        estimatedDuration,
        priority: null,
        iconCode: null,
        colorCode: null,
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
    const [title, setTitle] = useState(suggestion.title);
    const [minutes, setMinutes] = useState(
        suggestion.estimatedMinutes > 0 ? String(suggestion.estimatedMinutes) : ''
    );
    const [added, setAdded] = useState(false);
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const duplicate = isDuplicateTitle(title, existingTitles);
    const canAdd = title.trim().length > 0 && !added && !adding && Boolean(onCreateTask);
    const suggestedDateLabel = formatSuggestedDate(suggestion.suggestedDate, lang);

    const handleAdd = async () => {
        if (!canAdd) return;
        setAdding(true);
        setError(null);
        try {
            const result = await onCreateTask?.(buildTaskDto(suggestion, title, minutes));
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

    return (
        <View style={styles.taskCard}>
            <TextInput
                value={title}
                onChangeText={setTitle}
                editable={!added}
                placeholder={content.suggestedTitle[lang]}
                placeholderTextColor={colors.beige}
                style={styles.taskTitleInput}
            />
            <View style={styles.taskMetaRow}>
                <TextInput
                    value={minutes}
                    onChangeText={setMinutes}
                    editable={!added}
                    keyboardType="number-pad"
                    placeholder="0"
                    placeholderTextColor={colors.beige}
                    style={styles.minutesInput}
                />
                <Text style={styles.metaText}>{content.minutesLabel[lang]}</Text>
                {suggestedDateLabel ? (
                    <Text style={styles.metaText}>
                        {content.dateLabel[lang]}: {suggestedDateLabel}
                    </Text>
                ) : null}
            </View>
            {duplicate && !added ? (
                <Text style={styles.duplicateWarning}>{content.duplicateWarning[lang]}</Text>
            ) : null}
            {error ? <Text style={styles.taskError}>{error}</Text> : null}
            <View style={styles.taskActions}>
                {added ? (
                    <Text style={styles.addedText}>{content.added[lang]}</Text>
                ) : (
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
                )}
            </View>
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
