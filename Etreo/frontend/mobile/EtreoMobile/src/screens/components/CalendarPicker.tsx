import React, { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Lang } from "../../i18n/i18n";
import { colors, typography } from "../../styles/global";
import { AddAgendaItemModalStyles } from "../../styles/screens/HomeScreen/AddAgendaItemModal.styles";

const MONTHS_RU = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

const MONTHS_EN = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const WEEKDAYS_RU = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const WEEKDAYS_EN = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function formatDateOnly(date: Date, lang: Lang): string {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = date.getFullYear();
    return lang === "ru" ? `${dd}.${mm}.${yyyy}` : `${mm}/${dd}/${yyyy}`;
}

interface CalendarPickerProps {
    value: Date;
    openKey?: number;
    lang: Lang;
    onChange: (nextDate: Date) => void;
}

export const CalendarPicker: React.FC<CalendarPickerProps> = ({
                                                                  value,
                                                                  openKey = 0,
                                                                  lang,
                                                                  onChange,
                                                              }) => {
    const styles = AddAgendaItemModalStyles;

    const [viewYear, setViewYear] = useState<number>(() => value.getFullYear());
    const [viewMonth, setViewMonth] = useState<number>(() => value.getMonth());

    useEffect(() => {
        setViewYear(value.getFullYear());
        setViewMonth(value.getMonth());
    }, [openKey, value]);

    const months = lang === "ru" ? MONTHS_RU : MONTHS_EN;
    const weekdays = lang === "ru" ? WEEKDAYS_RU : WEEKDAYS_EN;

    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const calendarCells: (number | null)[] = [
        ...Array.from({ length: startOffset }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    const prevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    };

    const nextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    };

    const selectDay = (day: number) => {
        const next = new Date(value);
        next.setFullYear(viewYear, viewMonth, day);
        onChange(next);
    };

    return (
        <View style={{ width: "100%", gap: 10 }}>
            <View
                style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                <Pressable
                    onPress={prevMonth}
                    style={{ paddingHorizontal: 10, paddingVertical: 4 }}
                >
                    <Text style={styles.rowText}>‹</Text>
                </Pressable>
                <Text style={[styles.rowText, { fontFamily: typography.geologicaRegular }]}>
                    {months[viewMonth]} {viewYear}
                </Text>
                <Pressable
                    onPress={nextMonth}
                    style={{ paddingHorizontal: 10, paddingVertical: 4 }}
                >
                    <Text style={styles.rowText}>›</Text>
                </Pressable>
            </View>

            <View style={{ flexDirection: "row" }}>
                {weekdays.map((wd) => (
                    <Text
                        key={wd}
                        style={{
                            flex: 1,
                            textAlign: "center",
                            fontSize: 11,
                            color: colors.beige,
                            fontFamily: typography.geologicaRegular,
                        }}
                    >
                        {wd}
                    </Text>
                ))}
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {calendarCells.map((day, idx) => {
                    if (!day) {
                        return (
                            <View
                                key={`empty-${idx}`}
                                style={{ width: "14.28%", height: 30 }}
                            />
                        );
                    }

                    const isSelected =
                        value.getDate() === day &&
                        value.getMonth() === viewMonth &&
                        value.getFullYear() === viewYear;

                    return (
                        <Pressable
                            key={`day-${day}`}
                            onPress={() => selectDay(day)}
                            style={{
                                width: "14.28%",
                                height: 30,
                                borderRadius: 999,
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: isSelected ? colors.greyMain : "transparent",
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 12,
                                    fontFamily: typography.geologicaRegular,
                                    color: isSelected ? colors.cream : colors.darkGreyMain,
                                }}
                            >
                                {day}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
};