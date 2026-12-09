import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Modal,
    Pressable,
    ScrollView,
    ScrollViewInstance,
    Text,
    View,
} from "react-native";
import { SvgProps } from "react-native-svg";
import { Mood, TimeSpanString } from "../../../dto/Enums";
import { CompletionDetailsDto } from "../../../dto/PlannedTask.dto";
import { taskCompletionModalI18n as content } from "../../../i18n/TaskCompletionModal.i18n";
import { Lang } from "../../../i18n/i18n";
import { colors } from "../../../styles/global";
import {
    TASK_COMPLETION_MOOD_ITEM_WIDTH,
    TASK_COMPLETION_PAGE_WIDTH,
    TaskCompletionModalStyles as styles,
} from "../../../styles/screens/HomeScreen/TaskCompletionModal.styles";
import { HOURS_VALUES, MINUTES_VALUES, TimeWheel } from "../../components/TimeWheel";
import ArrowRightIcon from "../../../../assets/icons/arrow-right.svg";

const MOOD_ORDER: Mood[] = [
    Mood.Angry,
    Mood.Sad,
    Mood.Tired,
    Mood.Stressed,
    Mood.Neutral,
    Mood.Calm,
    Mood.Satisfied,
    Mood.Happy,
    Mood.Proud,
];

const NEUTRAL_INDEX = MOOD_ORDER.indexOf(Mood.Neutral);
const NEUTRAL_OFFSET = NEUTRAL_INDEX * TASK_COMPLETION_MOOD_ITEM_WIDTH;

const MOOD_BACKGROUNDS: Record<Mood, string> = {
    [Mood.Angry]: colors.red,
    [Mood.Stressed]: colors.orange,
    [Mood.Sad]: colors.blue,
    [Mood.Tired]: colors.lightGrey,
    [Mood.Neutral]: colors.cream,
    [Mood.Calm]: colors.lightBlue,
    [Mood.Happy]: colors.lightOrange,
    [Mood.Satisfied]: colors.lightGreen,
    [Mood.Proud]: colors.lightViolet,
};

const MOOD_ILLUSTRATIONS: Record<Mood, React.FC<SvgProps> | null> = {
    [Mood.Angry]: null,
    [Mood.Sad]: null,
    [Mood.Tired]: null,
    [Mood.Stressed]: null,
    [Mood.Neutral]: null,
    [Mood.Calm]: null,
    [Mood.Satisfied]: null,
    [Mood.Happy]: null,
    [Mood.Proud]: null,
};

function pad2(value: number): string {
    return String(value).padStart(2, "0");
}

function minutesToTimeSpan(totalMinutes: number): TimeSpanString {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${pad2(hours)}:${pad2(minutes)}:00`;
}

export interface TaskCompletionModalProps {
    visible: boolean;
    lang: Lang;
    estimatedMinutes?: number | null;
    onComplete: (details: CompletionDetailsDto) => void;
    onClose: () => void;
}

export const TaskCompletionModal: React.FC<TaskCompletionModalProps> = ({
                                                                            visible,
                                                                            lang,
                                                                            estimatedMinutes,
                                                                            onComplete,
                                                                            onClose,
                                                                        }) => {
    const resolveDefaultMinutes = () =>
        typeof estimatedMinutes === "number" && estimatedMinutes > 0
            ? estimatedMinutes
            : 30;

    const [step, setStep] = useState<1 | 2>(1);
    const [hours, setHours] = useState<number>(() =>
        Math.floor(resolveDefaultMinutes() / 60)
    );
    const [minutes, setMinutes] = useState<number>(() =>
        resolveDefaultMinutes() % 60
    );
    const [openKey, setOpenKey] = useState(0);
    const [activeMoodIndex, setActiveMoodIndex] = useState<number>(NEUTRAL_INDEX);

    const moodListRef = useRef<ScrollViewInstance>(null);
    const hasInitializedMoodScrollRef = useRef(false);
    const moodScrollX = useRef(
        new Animated.Value(NEUTRAL_OFFSET)
    ).current;

    useEffect(() => {
        if (!visible) {
            hasInitializedMoodScrollRef.current = false;
            return;
        }
        const baseMinutes = resolveDefaultMinutes();
        setStep(1);
        setHours(Math.floor(baseMinutes / 60));
        setMinutes(baseMinutes % 60);
        setOpenKey((k) => k + 1);
        setActiveMoodIndex(NEUTRAL_INDEX);
        moodScrollX.setValue(NEUTRAL_OFFSET);
        hasInitializedMoodScrollRef.current = false;
    }, [visible]);

    useEffect(() => {
        const listener = moodScrollX.addListener(({ value }) => {
            const idx = Math.max(
                0,
                Math.min(
                    MOOD_ORDER.length - 1,
                    Math.round(value / TASK_COMPLETION_MOOD_ITEM_WIDTH)
                )
            );
            setActiveMoodIndex((prev) => (prev === idx ? prev : idx));
        });
        return () => moodScrollX.removeListener(listener);
    }, [moodScrollX]);

    const moodBackground = moodScrollX.interpolate({
        inputRange: MOOD_ORDER.map(
            (_, index) => index * TASK_COMPLETION_MOOD_ITEM_WIDTH
        ),
        outputRange: MOOD_ORDER.map((mood) => MOOD_BACKGROUNDS[mood] ?? colors.cream),
        extrapolate: "clamp",
    });

    const cardBackground = step === 1 ? colors.cream : moodBackground;

    const goToStep = (nextStep: 1 | 2) => {
        if (nextStep === 2) {
            hasInitializedMoodScrollRef.current = false;
            setActiveMoodIndex(NEUTRAL_INDEX);
            moodScrollX.setValue(NEUTRAL_OFFSET);
        }
        setStep(nextStep);
    };

    const handleSkip = () => {
        onComplete({ actualDuration: null, mood: null });
    };

    const handleClose = () => {
        onClose();
    };

    const handleSave = () => {
        const totalMinutes = hours * 60 + minutes;
        onComplete({
            actualDuration:
                totalMinutes > 0 ? minutesToTimeSpan(totalMinutes) : null,
            mood: MOOD_ORDER[activeMoodIndex],
        });
    };

    const handlePrimaryAction = () => {
        if (step === 1) {
            goToStep(2);
        } else {
            handleSave();
        }
    };

    const handleMoodItemPress = (index: number) => {
        moodListRef.current?.scrollTo({
            x: index * TASK_COMPLETION_MOOD_ITEM_WIDTH,
            animated: true,
        });
    };

    const activeMood = MOOD_ORDER[activeMoodIndex];
    const ActiveMoodArt = MOOD_ILLUSTRATIONS[activeMood];

    const handleMoodScroll = Animated.event(
        [{ nativeEvent: { contentOffset: { x: moodScrollX } } }],
        { useNativeDriver: false }
    );

    const primaryActionTextColor =
        step === 1 ? colors.cream : (MOOD_BACKGROUNDS[activeMood] ?? colors.cream);

    const primaryActionLabel =
        step === 1 ? content.actions.continue[lang] : content.actions.save[lang];

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={handleSkip}
        >
            <View style={styles.container}>
                <Animated.View
                    style={[
                        styles.card,
                        { backgroundColor: cardBackground },
                    ]}
                >
                    <View style={styles.header}>
                        <View style={styles.headerSlot}>
                            {step === 2 && (
                                <Pressable
                                    style={styles.headerSlot}
                                    onPress={() => goToStep(1)}
                                    accessibilityLabel={content.actions.back[lang]}
                                >
                                    <View style={{ transform: [{ rotate: "180deg" }] }}>
                                        <ArrowRightIcon
                                            width={16}
                                            height={16}
                                            color={colors.greyMain}
                                        />
                                    </View>
                                </Pressable>
                            )}
                        </View>
                        <View style={styles.headerSlot}>
                            <Pressable
                                style={styles.headerSlot}
                                onPress={handleClose}
                                accessibilityLabel={content.actions.close[lang]}
                            >
                                <Text style={styles.headerIconText}>×</Text>
                            </Pressable>
                        </View>
                    </View>

                    <View style={styles.titleArea}>
                        <Text style={styles.title}>
                            {step === 1
                                ? content.stepDurationTitle[lang]
                                : content.stepMoodTitle[lang]}
                        </Text>
                    </View>

                    <View style={styles.pager}>
                        {step === 1 ? (
                            <View style={styles.durationStepContent}>
                                <View style={styles.wheelsRow}>
                                    <View style={styles.wheelColumn}>
                                        <TimeWheel
                                            values={HOURS_VALUES}
                                            value={hours}
                                            openKey={openKey}
                                            onChange={setHours}
                                        />
                                        <Text style={styles.wheelUnit}>
                                            {content.hoursShort[lang]}
                                        </Text>
                                    </View>
                                    <View style={styles.wheelColumn}>
                                        <TimeWheel
                                            values={MINUTES_VALUES}
                                            value={minutes}
                                            openKey={openKey}
                                            onChange={setMinutes}
                                        />
                                        <Text style={styles.wheelUnit}>
                                            {content.minutesShort[lang]}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        ) : (
                            <View style={styles.stepContent}>
                                <Text style={styles.moodLabel}>
                                    {content.moods[activeMood][lang]}
                                </Text>

                                <View style={styles.moodArtSlot}>
                                    {ActiveMoodArt ? (
                                        <ActiveMoodArt width={100} height={100} />
                                    ) : null}
                                </View>

                                <ScrollView
                                    ref={moodListRef}
                                    style={styles.moodCarousel}
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    snapToInterval={TASK_COMPLETION_MOOD_ITEM_WIDTH}
                                    decelerationRate="fast"
                                    scrollEventThrottle={16}
                                    contentContainerStyle={{
                                        paddingHorizontal:
                                            (TASK_COMPLETION_PAGE_WIDTH -
                                                TASK_COMPLETION_MOOD_ITEM_WIDTH) /
                                            2,
                                    }}
                                    onLayout={() => {
                                        if (!hasInitializedMoodScrollRef.current) {
                                            hasInitializedMoodScrollRef.current = true;
                                            moodListRef.current?.scrollTo({
                                                x: NEUTRAL_OFFSET,
                                                animated: false,
                                            });
                                        }
                                    }}
                                    onScroll={handleMoodScroll}
                                    onMomentumScrollEnd={(event) => {
                                        const index = Math.round(
                                            event.nativeEvent.contentOffset.x /
                                            TASK_COMPLETION_MOOD_ITEM_WIDTH
                                        );
                                        moodListRef.current?.scrollTo({
                                            x: index * TASK_COMPLETION_MOOD_ITEM_WIDTH,
                                            animated: true,
                                        });
                                    }}
                                >
                                    {MOOD_ORDER.map((mood, index) => (
                                        <Pressable
                                            key={mood}
                                            style={styles.moodItem}
                                            onPress={() => handleMoodItemPress(index)}
                                        >
                                            <Text style={styles.moodItemText}>
                                                {content.moods[mood][lang]}
                                            </Text>
                                        </Pressable>
                                    ))}
                                </ScrollView>
                            </View>
                        )}
                    </View>

                    <View style={styles.buttonsContainer}>
                        <Pressable
                            style={[styles.button, { backgroundColor: "transparent" }]}
                            onPress={handleSkip}
                        >
                            <Text style={styles.cancelButtonText}>
                                {content.actions.skip[lang]}
                            </Text>
                        </Pressable>
                        <Pressable
                            style={[styles.button, { backgroundColor: colors.greyMain }]}
                            onPress={handlePrimaryAction}
                        >
                            <Text
                                style={[
                                    styles.saveButtonText,
                                    { color: primaryActionTextColor },
                                ]}
                            >
                                {primaryActionLabel}
                            </Text>
                        </Pressable>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};