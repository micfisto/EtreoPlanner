import React, {useMemo} from "react";
import {Pressable, StyleSheet, Text, View} from "react-native";
import {homeScreen} from "../../../i18n/HomeScreen.i18n";
import {isSameCalendarDay} from "../../../utils/agendaHelpers";
import {Lang} from "../../../i18n/i18n";
import {weekHeaderStyles} from "../../../styles/screens/HomeScreen/WeekHeader.styles";

interface WeekHeaderProps {
    selectedDate: Date;
    onSelectedDate: (date: Date) => void;
    onOpenCalendar: () => void;
    lang?: Lang;
}

export const WeekHeader: React.FC<WeekHeaderProps> = ({
                                                          selectedDate,
                                                          onSelectedDate,
                                                          onOpenCalendar,
                                                          lang = 'ru'
                                                      }) => {
    const weekDays = useMemo(() => {
        const startOfWeek = new Date(selectedDate);
        const day = startOfWeek.getDay();
        const diffToMonday = day === 0 ? -6 : 1 - day;
        startOfWeek.setDate(startOfWeek.getDate() + diffToMonday);

        return Array.from({length: 7}, (_, i) => {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            return day;
        });
    }, [selectedDate]);

    const monthLabel = `${homeScreen.months[selectedDate.getMonth()][lang]}, {${selectedDate.getFullYear()}}`;
    const styles = weekHeaderStyles;

    return (
        <View style={styles.container}>
            <View style={styles.topRow}>
                <Pressable
                    onPress={onOpenCalendar}
                    accessibilityRole="button"
                    style={styles.calendarBtn}>
                    <Text style={styles.monthText}>{monthLabel}</Text>
                </Pressable>
            </View>

            <View style={styles.weekRow}>
                {weekDays.map((date) => {
                    const isSelected = isSameCalendarDay(date, selectedDate);
                    const weekdayLabel = homeScreen.weekdaysShort[date.getDay()][lang];

                    return (
                        <Pressable
                            key={date.toISOString()}
                            style={[styles.dayPill, isSelected && styles.dayPillSelected]}
                            onPress={() => onSelectedDate(date)}>
                            <Text style={[styles.weekdayText, isSelected && styles.textSelected]}>
                                {weekdayLabel}
                            </Text>
                            <Text style={[styles.dayNumberText, isSelected && styles.textSelected]}>
                                {String(date.getDate()).padStart(2, '0')}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}