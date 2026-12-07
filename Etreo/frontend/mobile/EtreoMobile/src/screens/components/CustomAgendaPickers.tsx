import React, { useEffect, useRef, useState } from "react";
import {
    Modal,
    NativeScrollEvent,
    NativeSyntheticEvent,
    Pressable,
    ScrollView,
    ScrollViewInstance,
    Text,
    View,
} from "react-native";
import { AgendaItemModal } from "../../i18n/AgendaItemModal.i18n";
import { Lang } from "../../i18n/i18n";
import { AddAgendaItemModalStyles } from "../../styles/screens/HomeScreen/AddAgendaItemModal.styles";
import { colors, typography } from "../../styles/global";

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

const HOURS_VALUES = Array.from({ length: 24 }, (_, i) => i);
const MINUTES_VALUES = Array.from({ length: 60 }, (_, i) => i);

const ITEM_HEIGHT = 36;
const VISIBLE_COUNT = 5;
const PAD_COUNT = Math.floor(VISIBLE_COUNT / 2);

export function formatDateTimeLabel(date: Date): string {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
}

export function formatShortDateTime(date: Date): string {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    return `${dd}.${mm} ${hh}:${min}`;
}

interface TimeWheelProps {
    values: number[];
    value: number;
    openKey: number;
    onChange: (next: number) => void;
}

const TimeWheel: React.FC<TimeWheelProps> = ({
                                                 values,
                                                 value,
                                                 openKey,
                                                 onChange,
                                             }) => {
    const listRef = useRef<ScrollViewInstance>(null);
    const ignoreNextScrollEvents = useRef(false);
    const lastEmittedValue = useRef(value);

    const initialIndex = Math.max(0, values.indexOf(value));
    const [centeredIndex, setCenteredIndex] = useState<number>(initialIndex);

    const getIndexFromOffset = (offsetY: number) => {
        const idx = Math.round(offsetY / ITEM_HEIGHT);
        return Math.max(0, Math.min(values.length - 1, idx));
    };

    const syncToValue = (targetVal: number, animated: boolean) => {
        const idx = Math.max(0, values.indexOf(targetVal));
        setCenteredIndex(idx);
        lastEmittedValue.current = values[idx];
        ignoreNextScrollEvents.current = true;
        listRef.current?.scrollTo({
            y: idx * ITEM_HEIGHT,
            animated,
        });
        requestAnimationFrame(() => {
            ignoreNextScrollEvents.current = false;
        });
    };

    useEffect(() => {
        if (openKey === 0) return;
        syncToValue(value, false);
    }, [openKey]);

    useEffect(() => {
        if (value === lastEmittedValue.current) return;
        syncToValue(value, false);
    }, [value]);

    const commitIndex = (idx: number) => {
        const safeIdx = Math.max(0, Math.min(values.length - 1, idx));
        setCenteredIndex(safeIdx);

        const targetOffset = safeIdx * ITEM_HEIGHT;
        ignoreNextScrollEvents.current = true;
        listRef.current?.scrollTo({ y: targetOffset, animated: true });
        setTimeout(() => {
            ignoreNextScrollEvents.current = false;
        }, 180);

        const nextVal = values[safeIdx];
        if (nextVal !== undefined && nextVal !== lastEmittedValue.current) {
            lastEmittedValue.current = nextVal;
            onChange(nextVal);
        }
    };

    const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (ignoreNextScrollEvents.current) return;
        const idx = getIndexFromOffset(e.nativeEvent.contentOffset.y);
        setCenteredIndex((prev) => (prev === idx ? prev : idx));
    };

    const handleScrollEndDrag = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const velocityY = e.nativeEvent.velocity?.y ?? 0;
        if (Math.abs(velocityY) < 0.05) {
            commitIndex(getIndexFromOffset(e.nativeEvent.contentOffset.y));
        }
    };

    const handleMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        commitIndex(getIndexFromOffset(e.nativeEvent.contentOffset.y));
    };

    return (
        <View
            style={{
                width: 54,
                height: ITEM_HEIGHT * VISIBLE_COUNT,
                overflow: "hidden",
                justifyContent: "center",
            }}
        >
            <View
                pointerEvents="none"
                style={{
                    position: "absolute",
                    top: ITEM_HEIGHT * PAD_COUNT,
                    left: 4,
                    right: 4,
                    height: ITEM_HEIGHT,
                    borderTopWidth: 1,
                    borderBottomWidth: 1,
                    borderColor: colors.beige,
                }}
            />

            <ScrollView
                ref={listRef}
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
                snapToInterval={ITEM_HEIGHT}
                decelerationRate="fast"
                scrollEventThrottle={16}
                contentContainerStyle={{
                    paddingVertical: ITEM_HEIGHT * PAD_COUNT,
                }}
                onScroll={handleScroll}
                onScrollEndDrag={handleScrollEndDrag}
                onMomentumScrollEnd={handleMomentumScrollEnd}
            >
                {values.map((item, idx) => {
                    const isActive = idx === centeredIndex;
                    return (
                        <Pressable
                            key={item}
                            onPress={() => commitIndex(idx)}
                            style={{
                                height: ITEM_HEIGHT,
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: isActive ? 17 : 13,
                                    fontFamily: typography.geologicaRegular,
                                    color: isActive ? colors.greyMain : colors.beige,
                                }}
                            >
                                {String(item).padStart(2, "0")}
                            </Text>
                        </Pressable>
                    );
                })}
            </ScrollView>
        </View>
    );
};

interface DateTimePickerModalProps {
    visible: boolean;
    value?: Date;
    lang: Lang;
    onConfirm: (nextDate: Date) => void;
    onClose: () => void;
}

export const DateTimePickerModal: React.FC<DateTimePickerModalProps> = ({
                                                                            visible,
                                                                            value,
                                                                            lang,
                                                                            onConfirm,
                                                                            onClose,
                                                                        }) => {
    const styles = AddAgendaItemModalStyles;
    const content = AgendaItemModal;

    const [openKey, setOpenKey] = useState(0);
    const [draft, setDraft] = useState<Date>(() => (value ? new Date(value) : new Date()));
    const [viewYear, setViewYear] = useState<number>(() =>
        (value ? new Date(value) : new Date()).getFullYear()
    );
    const [viewMonth, setViewMonth] = useState<number>(() =>
        (value ? new Date(value) : new Date()).getMonth()
    );

    useEffect(() => {
        if (!visible) return;
        const base = value ? new Date(value) : new Date();
        setDraft(base);
        setViewYear(base.getFullYear());
        setViewMonth(base.getMonth());
        setOpenKey((k) => k + 1);
    }, [visible, value]);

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
        const next = new Date(draft);
        next.setFullYear(viewYear, viewMonth, day);
        setDraft(next);
    };

    const selectHours = (h: number) => {
        const next = new Date(draft);
        next.setHours(h);
        setDraft(next);
    };

    const selectMinutes = (m: number) => {
        const next = new Date(draft);
        next.setMinutes(m);
        setDraft(next);
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                <Pressable
                    style={{
                        flex: 1,
                        width: "100%",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                    onPress={onClose}
                >
                    <Pressable
                        style={[styles.modalCard, { maxHeight: undefined }]}
                        onPress={(e) => e.stopPropagation()}
                    >
                        <Text style={styles.title}>
                            {formatDateTimeLabel(draft)}
                        </Text>

                        <View style={{ width: "100%", gap: 10 }}>
                            <View
                                style={{
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <Pressable onPress={prevMonth} style={{ paddingHorizontal: 10, paddingVertical: 4 }}>
                                    <Text style={styles.rowText}>‹</Text>
                                </Pressable>
                                <Text style={[styles.rowText, { fontFamily: typography.geologicaRegular }]}>
                                    {months[viewMonth]} {viewYear}
                                </Text>
                                <Pressable onPress={nextMonth} style={{ paddingHorizontal: 10, paddingVertical: 4 }}>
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
                                        return <View key={`empty-${idx}`} style={{ width: "14.28%", height: 30 }} />;
                                    }

                                    const isSelected =
                                        draft.getDate() === day &&
                                        draft.getMonth() === viewMonth &&
                                        draft.getFullYear() === viewYear;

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

                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    paddingTop: 8,
                                    borderTopWidth: 1,
                                    borderTopColor: colors.beige,
                                }}
                            >
                                <Text style={styles.rowText}>
                                    {lang === "ru" ? "Время" : "Time"}:
                                </Text>

                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                    <TimeWheel
                                        values={HOURS_VALUES}
                                        value={draft.getHours()}
                                        openKey={openKey}
                                        onChange={selectHours}
                                    />
                                    <Text style={[styles.rowText, { paddingHorizontal: 4 }]}>
                                        :
                                    </Text>
                                    <TimeWheel
                                        values={MINUTES_VALUES}
                                        value={draft.getMinutes()}
                                        openKey={openKey}
                                        onChange={selectMinutes}
                                    />
                                </View>
                            </View>
                        </View>

                        <View style={[styles.buttonsContainer, { width: "100%" }]}>
                            <Pressable style={styles.cancelButton} onPress={onClose}>
                                <Text style={styles.cancelButtonText}>
                                    {content.actions.cancel[lang]}
                                </Text>
                            </Pressable>
                            <Pressable
                                style={styles.saveButton}
                                onPress={() => onConfirm(draft)}
                            >
                                <Text style={styles.saveButtonText}>
                                    {content.actions.save[lang]}
                                </Text>
                            </Pressable>
                        </View>
                    </Pressable>
                </Pressable>
            </View>
        </Modal>
    );
};

interface DurationPickerModalProps {
    visible: boolean;
    totalMinutes?: number;
    lang: Lang;
    onConfirm: (nextTotalMinutes: number) => void;
    onClose: () => void;
}

export const DurationPickerModal: React.FC<DurationPickerModalProps> = ({
                                                                            visible,
                                                                            totalMinutes,
                                                                            lang,
                                                                            onConfirm,
                                                                            onClose,
                                                                        }) => {
    const styles = AddAgendaItemModalStyles;
    const content = AgendaItemModal;

    const getDefaultMinutes = () => {
        if (typeof totalMinutes === "number" && totalMinutes > 0) {
            return totalMinutes;
        }
        const now = new Date();
        return now.getHours() * 60 + now.getMinutes();
    };

    const [openKey, setOpenKey] = useState(0);
    const [hours, setHours] = useState<number>(() => Math.floor(getDefaultMinutes() / 60));
    const [minutes, setMinutes] = useState<number>(() => getDefaultMinutes() % 60);

    useEffect(() => {
        if (!visible) return;
        const baseMins = getDefaultMinutes();
        setHours(Math.floor(baseMins / 60));
        setMinutes(baseMins % 60);
        setOpenKey((k) => k + 1);
    }, [visible, totalMinutes]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                <Pressable
                    style={{
                        flex: 1,
                        width: "100%",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                    onPress={onClose}
                >
                    <Pressable
                        style={[styles.modalCard, { maxHeight: undefined }]}
                        onPress={(e) => e.stopPropagation()}
                    >
                        <Text style={styles.title}>
                            {content.fields.estimatedDuration[lang]}
                        </Text>

                        <View
                            style={{
                                width: "100%",
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "space-around",
                                paddingVertical: 6,
                            }}
                        >
                            <TimeWheel
                                values={HOURS_VALUES}
                                value={hours}
                                openKey={openKey}
                                onChange={setHours}
                            />
                            <TimeWheel
                                values={MINUTES_VALUES}
                                value={minutes}
                                openKey={openKey}
                                onChange={setMinutes}
                            />
                        </View>

                        <View style={[styles.buttonsContainer, { width: "100%" }]}>
                            <Pressable style={styles.cancelButton} onPress={onClose}>
                                <Text style={styles.cancelButtonText}>
                                    {content.actions.cancel[lang]}
                                </Text>
                            </Pressable>
                            <Pressable
                                style={styles.saveButton}
                                onPress={() => onConfirm(hours * 60 + minutes)}
                            >
                                <Text style={styles.saveButtonText}>
                                    {content.actions.save[lang]}
                                </Text>
                            </Pressable>
                        </View>
                    </Pressable>
                </Pressable>
            </View>
        </Modal>
    );
};