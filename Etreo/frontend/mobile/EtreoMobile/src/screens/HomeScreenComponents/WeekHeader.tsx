import React, { useCallback, useMemo, useRef, useState } from "react";
import {
    Animated,
    LayoutChangeEvent,
    PanResponder,
    Pressable,
    Text,
    View,
} from "react-native";
import CalendarIcon from "../../../assets/icons/calendar.svg";
import { homeScreen as content } from "../../i18n/HomeScreen.i18n";
import { Lang } from "../../i18n/i18n";
import { colors } from "../../styles/global";
import { weekHeaderStyles as styles } from "../../styles/screens/HomeScreen/WeekHeader.styles";
import { getIsoWeekNumber, isSameCalendarDay } from "../../utils/agendaHelpers";
import { DayPill } from "./DayPill";

interface WeekHeaderProps {
    selectedDate: Date;
    onSelectedDate: (date: Date) => void;
    onOpenCalendar: () => void;
    lang?: Lang;
}

const WEEK_GAP = 16;
const DAY_GAP = 5;
const SWIPE_THRESHOLD = 45;

function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function getWeekDays(anchorDate: Date): Date[] {
    const startOfWeek = startOfDay(anchorDate);
    const day = startOfWeek.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    startOfWeek.setDate(startOfWeek.getDate() + diffToMonday);

    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        return d;
    });
}

export const WeekHeader: React.FC<WeekHeaderProps> = ({
                                                          selectedDate,
                                                          onSelectedDate,
                                                          onOpenCalendar,
                                                          lang = "ru",
                                                      }) => {
    const [rowWidth, setRowWidth] = useState<number>(0);

    const selectedDateRef = useRef(selectedDate);
    selectedDateRef.current = selectedDate;

    const onSelectedDateRef = useRef(onSelectedDate);
    onSelectedDateRef.current = onSelectedDate;

    const rowWidthRef = useRef(rowWidth);
    rowWidthRef.current = rowWidth;

    const baseOffset = rowWidth > 0 ? -(rowWidth + WEEK_GAP) : 0;
    const translateX = useRef(new Animated.Value(0)).current;
    const isAnimatingRef = useRef(false);

    const handleRowLayout = useCallback(
        (e: LayoutChangeEvent) => {
            const width = e.nativeEvent.layout.width;
            if (width > 0 && width !== rowWidthRef.current) {
                setRowWidth(width);
                translateX.setValue(-(width + WEEK_GAP));
            }
        },
        [translateX]
    );

    const commitWeekShift = useCallback(
        (deltaWeeks: number) => {
            const w = rowWidthRef.current;
            const currentBase = w > 0 ? -(w + WEEK_GAP) : 0;
            const targetX = currentBase - deltaWeeks * (w + WEEK_GAP);

            if (w <= 0) {
                const next = startOfDay(selectedDateRef.current);
                next.setDate(next.getDate() + deltaWeeks * 7);
                onSelectedDateRef.current(next);
                return;
            }

            isAnimatingRef.current = true;
            Animated.timing(translateX, {
                toValue: targetX,
                duration: 200,
                useNativeDriver: true,
            }).start(() => {
                const next = startOfDay(selectedDateRef.current);
                next.setDate(next.getDate() + deltaWeeks * 7);
                onSelectedDateRef.current(next);

                translateX.setValue(currentBase);
                isAnimatingRef.current = false;
            });
        },
        [translateX]
    );

    const panResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponder: (_, gestureState) => {
                if (isAnimatingRef.current) return false;
                return (
                    Math.abs(gestureState.dx) > Math.abs(gestureState.dy) &&
                    Math.abs(gestureState.dx) > 12
                );
            },
            onPanResponderMove: (_, gestureState) => {
                const w = rowWidthRef.current;
                const currentBase = w > 0 ? -(w + WEEK_GAP) : 0;
                const maxDrag = w > 0 ? w * 0.85 : 180;
                const clampedDx = Math.max(-maxDrag, Math.min(maxDrag, gestureState.dx));
                translateX.setValue(currentBase + clampedDx);
            },
            onPanResponderRelease: (_, gestureState) => {
                const w = rowWidthRef.current;
                const currentBase = w > 0 ? -(w + WEEK_GAP) : 0;

                if (gestureState.dx <= -SWIPE_THRESHOLD) {
                    commitWeekShift(1);
                } else if (gestureState.dx >= SWIPE_THRESHOLD) {
                    commitWeekShift(-1);
                } else {
                    Animated.spring(translateX, {
                        toValue: currentBase,
                        useNativeDriver: true,
                        friction: 8,
                        tension: 120,
                    }).start();
                }
            },
            onPanResponderTerminate: () => {
                const w = rowWidthRef.current;
                const currentBase = w > 0 ? -(w + WEEK_GAP) : 0;
                Animated.spring(translateX, {
                    toValue: currentBase,
                    useNativeDriver: true,
                }).start();
            },
        })
    ).current;

    const weekNumber = useMemo(() => getIsoWeekNumber(selectedDate), [selectedDate]);

    const threeWeeks = useMemo(() => {
        const prevAnchor = new Date(selectedDate);
        prevAnchor.setDate(selectedDate.getDate() - 7);

        const nextAnchor = new Date(selectedDate);
        nextAnchor.setDate(selectedDate.getDate() + 7);

        return [
            { key: "prev", days: getWeekDays(prevAnchor), isCurrent: false },
            { key: "current", days: getWeekDays(selectedDate), isCurrent: true },
            { key: "next", days: getWeekDays(nextAnchor), isCurrent: false },
        ];
    }, [selectedDate]);

    const monthLabel = `${content.months[selectedDate.getMonth()][lang]}, ${selectedDate.getFullYear()}`;

    const pillWidth = rowWidth > 0 ? (rowWidth - DAY_GAP * 6) / 7 : undefined;

    return (
        <View style={styles.container}>
            <View style={styles.calendarContainer}>
                <Pressable
                    onPress={onOpenCalendar}
                    accessibilityRole="button"
                    style={styles.calendarBtn}
                    hitSlop={10}
                >
                    <Text style={styles.monthText}>{monthLabel}</Text>
                    <CalendarIcon height={16} width={16} color={colors.cream} />
                </Pressable>
                <Text style={styles.weekText}>
                    {content.weekLabel[lang]} {weekNumber}
                </Text>
            </View>

            <View style={{ overflow: "hidden", width: "100%" }} onLayout={handleRowLayout}>
                <Animated.View
                    {...panResponder.panHandlers}
                    style={{
                        flexDirection: "row",
                        gap: WEEK_GAP,
                        width: rowWidth > 0 ? rowWidth * 3 + WEEK_GAP * 2 : "300%",
                        transform: [{ translateX: rowWidth > 0 ? translateX : baseOffset }],
                    }}
                >
                    {threeWeeks.map((week) => (
                        <View
                            key={week.key}
                            style={[
                                styles.weekRow,
                                {
                                    width: rowWidth > 0 ? rowWidth : undefined,
                                    opacity: week.isCurrent ? 1 : 0.32,
                                },
                            ]}
                        >
                            {week.days.map((date) => {
                                const isSelected = isSameCalendarDay(date, selectedDate);
                                const weekdayLabel = content.weekdaysShort[date.getDay()][lang];

                                return (
                                    <DayPill
                                        key={date.toISOString()}
                                        weekdayLabel={weekdayLabel}
                                        dayNumber={String(date.getDate()).padStart(2, "0")}
                                        isSelected={isSelected}
                                        pillWidth={pillWidth}
                                        onPress={() => onSelectedDate(startOfDay(date))}
                                    />
                                );
                            })}
                        </View>
                    ))}
                </Animated.View>
            </View>
        </View>
    );
};