import React, {forwardRef, useEffect, useImperativeHandle, useState} from "react";
import {Pressable, Text, TextInput, View} from "react-native";
import {EventTimeStatus} from "../../../dto/Enums";
import {EventRequestDto, EventResponseDto} from "../../../dto/Event.dto";
import {AgendaItemModal} from "../../../i18n/AgendaItemModal.i18n";
import {Lang} from "../../../i18n/i18n";
import {AddAgendaItemModalStyles} from "../../../styles/screens/HomeScreen/AddAgendaItemModal.styles";
import {AgendaModalMode} from "../AgendaItemModalHost";
import {colors, typography} from "../../../styles/global";
import {resolveAgendaIcon} from "../../../utils/agendaIcons";
import {
    AgendaPickerKind,
    ColorPickerPanel,
    IconPickerPanel,
} from "./AgendaPickers";
import Hours from "../../../../assets/icons/hours.svg";
import Location from "../../../../assets/icons/location.svg";
import DescriptionIcon from "../../../../assets/icons/description.svg";
import ArrowIcon from "../../../../assets/icons/arrow-right.svg";
import {AgendaFormHandle} from "./TaskModal";
import {FieldErrorTooltip} from "../../components/FieldErrorTooltip";
import {
    EventFormErrors,
    EventFormValues,
    validateEvent,
} from "../../../utils/validation/agendaValidation";
import {DateTimePickerModal} from "../../components/CustomAgendaPickers";
import {isSameCalendarDay, parseTimeSpanToMinutes} from "../../../utils/agendaHelpers";

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function getEventTimeStatus(
    startAtIso?: string | null,
    endAtIso?: string | null,
    duration?: string | null,
    now: Date = new Date()
): EventTimeStatus {
    if (!startAtIso) return EventTimeStatus.Later;

    const startMs = new Date(startAtIso).getTime();
    if (Number.isNaN(startMs)) return EventTimeStatus.Later;

    const startDate = new Date(startMs);
    const nowMs = now.getTime();

    let endDate: Date | null = null;
    if (endAtIso) {
        const parsedEnd = new Date(endAtIso);
        if (!Number.isNaN(parsedEnd.getTime())) endDate = parsedEnd;
    }
    if (!endDate && duration) {
        const durationMinutes = parseTimeSpanToMinutes(duration);
        if (durationMinutes !== null && durationMinutes > 0) {
            endDate = new Date(startMs + durationMinutes * 60_000);
        }
    }

    if (endDate) {
        const endMs = endDate.getTime();
        if (nowMs > endMs) return EventTimeStatus.Past;
        if (nowMs >= startMs) return EventTimeStatus.InProgress;
    } else {
        if (isSameCalendarDay(startDate, now)) return EventTimeStatus.InProgress;
        if (startMs < nowMs) {
            const startDay = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
            const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            if (startDay.getTime() < nowDay.getTime()) return EventTimeStatus.Past;
        }
    }

    const diffMs = startMs - nowMs;
    if (diffMs <= ONE_WEEK_MS) return EventTimeStatus.Upcoming;
    return EventTimeStatus.Later;
}

export interface EventModalProps {
    mode: AgendaModalMode;
    selectedDate: Date;
    event?: EventResponseDto | null;
    lang: Lang;
    onClose: () => void;
    onCreate?: (dto: EventRequestDto) => Promise<boolean | void> | boolean | void;
    onUpdate?: (id: string, dto: EventRequestDto) => Promise<boolean | void> | boolean | void;
}

function textLinesFromHeight(height: number): number {
    const approxLineHeight = 20;
    return Math.round(height / approxLineHeight);
}

const WEEKDAYS_SHORT_RU = ["ВС", "ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ"];
const WEEKDAYS_SHORT_EN = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function formatTwoLineDateTime(date: Date, lang: Lang): {
    topLine: string;
    bottomLine: string;
} {
    const weekday =
        lang === "ru"
            ? WEEKDAYS_SHORT_RU[date.getDay()]
            : WEEKDAYS_SHORT_EN[date.getDay()];
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");

    const datePart = lang === "ru" ? `${dd}.${mm}` : `${mm}/${dd}`;
    return {
        topLine: `${weekday}, ${datePart}`,
        bottomLine: `${hh}:${min}`,
    };
}

export const EventModal = forwardRef<AgendaFormHandle, EventModalProps>(
    ({mode, selectedDate, event, lang, onClose, onCreate, onUpdate}, ref) => {
        const styles = AddAgendaItemModalStyles;
        const content = AgendaItemModal;
        const isReadOnly = mode === "view";

        const [title, setTitle] = useState(event?.title ?? "");
        const [location, setLocation] = useState(event?.location ?? "");
        const [description, setDescription] = useState(event?.description ?? "");
        const [isMultilineDesc, setIsMultilineDesc] = useState(false);

        const [isAllDay, setIsAllDay] = useState<boolean>(() =>
            mode !== "create" && event ? !event.endAt : false
        );
        const [startDate, setStartDate] = useState<Date>(() =>
            event?.startAt ? new Date(event.startAt) : new Date(selectedDate)
        );
        const [endDate, setEndDate] = useState<Date>(() => {
            if (event?.endAt) return new Date(event.endAt);
            const base = event?.startAt ? new Date(event.startAt) : new Date(selectedDate);
            return new Date(base.getTime() + 60 * 60 * 1000);
        });
        const [editingSlot, setEditingSlot] = useState<"start" | "end" | null>(null);
        const [errors, setErrors] = useState<EventFormErrors>({});

        const [iconCode, setIconCode] = useState<string>(
            event?.iconCode ?? "event-default"
        );
        const [colorCode, setColorCode] = useState<string>(
            event?.colorCode ?? colors.beige
        );
        const [openPicker, setOpenPicker] = useState<AgendaPickerKind | null>(null);

        const TitleIcon = resolveAgendaIcon(iconCode, "Event");

        useEffect(() => {
            if (mode !== "create") return;
            const nextStart = new Date(selectedDate);
            const nextEnd = new Date(nextStart.getTime() + 60 * 60 * 1000);
            setStartDate((prev) => (prev.getTime() === nextStart.getTime() ? prev : nextStart));
            setEndDate((prev) => (prev.getTime() === nextEnd.getTime() ? prev : nextEnd));
        }, [selectedDate, mode]);

        const clearFieldError = (field: keyof EventFormErrors) => {
            setErrors((prev) => {
                if (!prev[field]) return prev;
                const next = {...prev};
                delete next[field];
                return next;
            });
        };

        const status = getEventTimeStatus(event?.startAt, event?.endAt, event?.duration);

        useImperativeHandle(ref, () => ({
            submit: async () => {
                const resolvedEndAt = isAllDay ? null : endDate.toISOString();

                const values: EventFormValues = {
                    title,
                    startAt: startDate.toISOString(),
                    endAt: resolvedEndAt,
                    location,
                    description,
                    iconCode,
                    colorCode,
                };

                const nextErrors = validateEvent(values, lang);
                if (!isAllDay && Object.keys(nextErrors).length > 0) {
                    setErrors(nextErrors);
                    return;
                }
                if (isAllDay) {
                    const {endAt: _ignoredEndAt, ...restErrors} = nextErrors;
                    if (Object.keys(restErrors).length > 0) {
                        setErrors(restErrors);
                        return;
                    }
                }
                setErrors({});

                const dto: EventRequestDto = {
                    title: title.trim(),
                    startAt: startDate.toISOString(),
                    endAt: resolvedEndAt,
                    location: location.trim() || null,
                    description: description.trim() || null,
                    iconCode,
                    colorCode,
                };

                const result =
                    mode === "edit" && event
                        ? await onUpdate?.(event.id, dto)
                        : await onCreate?.(dto);
                if (result === false) return;
                onClose();
            },
        }));

        const handleConfirmSlot = (next: Date) => {
            if (editingSlot === "start") {
                setStartDate(next);
                clearFieldError("startAt");
                clearFieldError("endAt");
                if (endDate.getTime() <= next.getTime()) {
                    setEndDate(new Date(next.getTime() + 60 * 60 * 1000));
                }
            } else if (editingSlot === "end") {
                setEndDate(
                    next.getTime() > startDate.getTime()
                        ? next
                        : new Date(startDate.getTime() + 60 * 60 * 1000)
                );
                clearFieldError("endAt");
            }
            setEditingSlot(null);
        };

        const startParts = formatTwoLineDateTime(startDate, lang);
        const endParts = formatTwoLineDateTime(endDate, lang);

        return (
            <View style={styles.itemProperties}>
                {mode !== "create" && (
                    <Text style={styles.status}>{content.eventStatus[status][lang]}</Text>
                )}

                {!isReadOnly && (
                <View
                    style={[
                        styles.titleFieldWrap,
                        openPicker !== null && !isReadOnly
                            ? {zIndex: 60, elevation: 60}
                            : null,
                    ]}
                >
                    <View
                        style={[
                            styles.inputWrapper,
                            errors.title ? styles.inputError : null,
                            errors.title ? {zIndex: 20, elevation: 20} : null,
                        ]}
                    >
                        <TextInput
                            key="item-title"
                            editable={!isReadOnly}
                            placeholder={content.fields.title[lang]}
                            placeholderTextColor={colors.beige}
                            value={title}
                            onChangeText={(val) => {
                                setTitle(val);
                                clearFieldError("title");
                            }}
                            style={styles.input}
                        />
                        <View style={styles.iconsWrapper}>
                            <Pressable
                                disabled={isReadOnly}
                                hitSlop={6}
                                onPress={() =>
                                    setOpenPicker((prev) =>
                                        prev === "icon" ? null : "icon"
                                    )
                                }
                            >
                                <TitleIcon color={colors.beige} height={14} width={14}/>
                            </Pressable>
                            <Pressable
                                disabled={isReadOnly}
                                hitSlop={6}
                                onPress={() =>
                                    setOpenPicker((prev) =>
                                        prev === "color" ? null : "color"
                                    )
                                }
                                style={[
                                    styles.itemColor,
                                    {backgroundColor: colorCode},
                                ]}
                            />
                        </View>
                        <FieldErrorTooltip message={errors.title}/>
                    </View>

                    {openPicker === "color" && !isReadOnly && (
                        <ColorPickerPanel
                            value={colorCode}
                            onSelect={(nextColor) => {
                                setColorCode(nextColor);
                                setOpenPicker(null);
                            }}
                            style={styles.pickerPanel}
                        />
                    )}
                    {openPicker === "icon" && !isReadOnly && (
                        <IconPickerPanel
                            value={iconCode}
                            onSelect={(nextIcon) => {
                                setIconCode(nextIcon);
                                setOpenPicker(null);
                            }}
                            style={styles.pickerPanel}
                        />
                    )}
                </View>
                )}

                <Pressable
                    style={[styles.rowWrapper, {justifyContent: 'space-between'}]}
                    onPress={() => {
                        if (isReadOnly) return;
                        setIsAllDay((prev) => {
                            const next = !prev;
                            if (next) {
                                setEditingSlot(null);
                                clearFieldError("endAt");
                            }
                            return next;
                        });
                    }}
                >
                    <View style={{
                        gap: 5,
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'flex-start',
                        alignItems: "center",
                        flex:1
                    }}>
                        <Hours color={colors.beige} height={14} width={14}/>
                        <Text style={styles.rowText}>
                            {content.fields.allDay[lang]}
                        </Text>
                    </View>

                    <View style={[styles.switchTrack, isAllDay && styles.switchTrackActive]}>
                        <View style={[styles.switchThumb, isAllDay && styles.switchThumbActive]}/>
                    </View>
                </Pressable>

                {!isAllDay && (
                    <View style={{position: "relative"}}>
                        <View style={styles.dateWrapper}>
                            <Pressable
                                style={[
                                    styles.inputDateWrapper,
                                    {alignItems: "center", justifyContent: "center", gap: 2},
                                ]}
                                onPress={() => !isReadOnly && setEditingSlot("start")}
                            >
                                <Text
                                    style={[styles.dateText, {fontFamily: typography.geologicaRegular}]}>
                                    {startParts.topLine}
                                </Text>
                                <Text
                                    style={[styles.dateText, {fontFamily: typography.geologicaSemibold,}]}>
                                    {startParts.bottomLine}
                                </Text>
                            </Pressable>

                            <ArrowIcon color={colors.beige} height={16} width={16}/>

                            <Pressable
                                style={[
                                    styles.inputDateWrapper,
                                    {alignItems: "center", justifyContent: "center", gap: 2},
                                ]}
                                onPress={() => !isReadOnly && setEditingSlot("end")}
                            >
                                <Text
                                    style={[styles.rowText, {fontFamily: typography.geologicaRegular}]}>
                                    {endParts.topLine}
                                </Text>
                                <Text
                                    style={[styles.rowText, {fontFamily: typography.geologicaSemibold}]}>
                                    {endParts.bottomLine}
                                </Text>
                            </Pressable>
                        </View>
                        <FieldErrorTooltip message={errors.startAt ?? errors.endAt}/>
                    </View>
                )}

                <DateTimePickerModal
                    visible={Boolean(editingSlot) && !isAllDay && !isReadOnly}
                    value={editingSlot === "start" ? startDate : endDate}
                    lang={lang}
                    onConfirm={handleConfirmSlot}
                    onClose={() => setEditingSlot(null)}
                />

                <View
                    style={[
                        styles.inputWrapper,
                        errors.location ? styles.inputError : null,
                        errors.location ? {zIndex: 20, elevation: 20} : null,
                    ]}
                >
                    <Location color={colors.beige} height={14} width={14}/>
                    <TextInput
                        key="item-location"
                        editable={!isReadOnly}
                        placeholder={content.fields.location[lang]}
                        placeholderTextColor={colors.beige}
                        value={location}
                        onChangeText={(val) => {
                            setLocation(val);
                            clearFieldError("location");
                        }}
                        style={styles.input}
                    />
                    <FieldErrorTooltip message={errors.location}/>
                </View>

                <View
                    style={[
                        styles.inputWrapper,
                        isMultilineDesc && styles.inputWrapperMultiline,
                        errors.description ? styles.inputError : null,
                        errors.description ? {zIndex: 20, elevation: 20} : null,
                    ]}
                >
                    <DescriptionIcon color={colors.beige} height={14} width={14}/>
                    <TextInput
                        key="item-description"
                        editable={!isReadOnly}
                        multiline
                        placeholder={content.fields.description[lang]}
                        placeholderTextColor={colors.beige}
                        value={description}
                        onChangeText={(text) => {
                            setDescription(text);
                            clearFieldError("description");
                            if (text.split("\n").length >= 4) {
                                setIsMultilineDesc(true);
                            }
                        }}
                        onContentSizeChange={(e) => {
                            const lineCount = textLinesFromHeight(e.nativeEvent.contentSize.height);
                            setIsMultilineDesc(
                                lineCount >= 4 || description.split("\n").length >= 4
                            );
                        }}
                        style={[styles.input, isMultilineDesc && styles.inputMultiline]}
                    />
                    <FieldErrorTooltip message={errors.description}/>
                </View>

                {openPicker !== null && !isReadOnly && (
                    <Pressable
                        style={styles.pickerBackdrop}
                        onPress={() => setOpenPicker(null)}
                    />
                )}
            </View>
        );
    }
);