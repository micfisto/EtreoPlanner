import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { TaskPriority } from '../../dto/Enums';
import { dayTimelineI18n, tr } from '../../i18n/DayTimeline.i18n';
import { Lang } from '../../i18n/i18n';
import { dayTimelineStyles as styles } from '../../styles/screens/HomeScreen/DayTimeline.styles';

const PRIORITY_STEPS: TaskPriority[] = [
    TaskPriority.NotUrgentNotImportant,
    TaskPriority.NotUrgentImportant,
    TaskPriority.UrgentNotImportant,
    TaskPriority.UrgentImportant,
];

interface PrioritySliderProps {
    value: TaskPriority | null;
    onChange: (next: TaskPriority) => void;
    lang?: Lang;
}

export const PrioritySlider: React.FC<PrioritySliderProps> = ({
                                                                  value,
                                                                  onChange,
                                                                  lang = 'ru',
                                                              }) => {
    const activePriority = value ?? TaskPriority.NotUrgentNotImportant;

    return (
        <View style={styles.prioritySliderRoot}>
            <Text style={styles.timeRangeText}>
                {tr(dayTimelineI18n.priorityLabel, lang)}: {tr(dayTimelineI18n.priorities[activePriority], lang)}
            </Text>
            <View style={styles.priorityTrack}>
                {PRIORITY_STEPS.map((step, index) => {
                    const selected = step === activePriority;
                    return (
                        <Pressable
                            key={step}
                            accessibilityRole="button"
                            onPress={() => onChange(step)}
                            style={[
                                styles.prioritySegment,
                                selected && styles.prioritySegmentActive,
                            ]}
                        >
                            <Text
                                numberOfLines={1}
                                style={[
                                    styles.prioritySegmentText,
                                    selected && styles.prioritySegmentTextActive,
                                ]}
                            >
                                {index + 1}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
};