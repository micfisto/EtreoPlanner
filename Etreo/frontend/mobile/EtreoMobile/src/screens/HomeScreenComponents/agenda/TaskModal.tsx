import React, {forwardRef, useEffect, useImperativeHandle, useMemo, useState} from "react";
import {Pressable, Text, TextInput, View} from "react-native";
import {PlannedTaskStatus, TaskPriority} from "../../../dto/Enums";
import {
    PlannedTaskRequestDto,
    PlannedTaskResponseDto,
    UpdatePlannedTaskDto,
} from "../../../dto/PlannedTask.dto";
import {AgendaItemModal as content} from "../../../i18n/AgendaItemModal.i18n";
import {Lang} from "../../../i18n/i18n";
import {AddAgendaItemModalStyles as styles} from "../../../styles/screens/HomeScreen/AddAgendaItemModal.styles";
import {AgendaModalMode} from "../AgendaItemModalHost";
import {FieldErrorTooltip} from "../../components/FieldErrorTooltip";
import {
    PlannedTaskFormErrors,
    PlannedTaskFormValues,
    validatePlannedTask,
} from "../../../utils/validation/agendaValidation";
import {
    hasTimeOfDay,
    parseTimeSpanToMinutes,
} from "../../../utils/agendaHelpers";
import Description from "../../../../assets/icons/description.svg";
import Hourglass from "../../../../assets/icons/hourglass.svg";
import Hours from "../../../../assets/icons/hours.svg";
import Bolt from "../../../../assets/icons/bolt.svg";
import {colors} from "../../../styles/global";
import {resolveAgendaIcon} from "../../../utils/agendaIcons";
import {
    AgendaPickerKind,
    ColorPickerPanel,
    IconPickerPanel,
} from "./AgendaPickers";
import {
    DateTimePickerModal,
    DurationPickerModal,
    formatDateTimeLabel,
} from "../../components/CustomAgendaPickers";
import {formatDateOnly} from "../../components/CalendarPicker";

export interface AgendaFormHandle {
    submit: () => Promise<void>;
}

export interface TaskModalProps {
    mode: AgendaModalMode;
    selectedDate: Date;
    task?: PlannedTaskResponseDto | null;
    lang: Lang;
    onClose: () => void;
    onCreate?: (dto: PlannedTaskRequestDto) => Promise<boolean | void> | boolean | void;
    onUpdate?: (id: string, dto: UpdatePlannedTaskDto) => Promise<boolean | void> | boolean | void;
}

const PRIORITY_META: { value: TaskPriority; color: string }[] = [
    {value: TaskPriority.UrgentImportant, color: colors.red},
    {value: TaskPriority.UrgentNotImportant, color: colors.orange},
    {value: TaskPriority.NotUrgentImportant, color: colors.green},
    {value: TaskPriority.NotUrgentNotImportant, color: colors.violet},
];

function textLinesFromHeight(height: number): number {
    const approxLineHeight = 20;
    return Math.round(height / approxLineHeight);
}

function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function hasTimeComponent(date: Date): boolean {
    return (
        date.getHours() !== 0 ||
        date.getMinutes() !== 0 ||
        date.getSeconds() !== 0 ||
        date.getMilliseconds() !== 0
    );
}

function defaultStartDate(selected: Date): Date {
    if (hasTimeComponent(selected)) return new Date(selected);
    const next = new Date(selected);
    const now = new Date();
    next.setHours(now.getHours(), now.getMinutes(), 0, 0);
    return next;
}

function formatMinutesToTimeSpan(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`;
}

export const TaskModal = forwardRef<AgendaFormHandle, TaskModalProps>(
    ({mode, selectedDate, task, lang, onClose, onCreate, onUpdate}, ref) => {
        const isReadOnly = mode === "view";

        const [title, setTitle] = useState(task?.title ?? "");
        const [description, setDescription] = useState(task?.description ?? "");
        const [isMultilineDesc, setIsMultilineDesc] = useState(false);

        const [hasDeadline, setHasDeadline] = useState<boolean>(() =>
            mode === "create" ? false : Boolean(task?.deadline)
        );
        const [deadlineDate, setDeadlineDate] = useState<Date>(() =>
            task?.deadline ? new Date(task.deadline) : new Date(selectedDate)
        );
        const [isDeadlineModalOpen, setIsDeadlineModalOpen] = useState(false);

        const [hasStartAt, setHasStartAt] = useState<boolean>(() =>
            mode === "create" ? false : Boolean(task?.startAt && hasTimeOfDay(task.startAt))
        );
        const [startDate, setStartDate] = useState<Date>(() =>
            task?.startAt ? new Date(task.startAt) : defaultStartDate(selectedDate)
        );
        const [isStartModalOpen, setIsStartModalOpen] = useState(false);

        useEffect(() => {
            if (mode !== "create") return;
            const next = new Date(selectedDate);
            setDeadlineDate((prev) => (prev.getTime() === next.getTime() ? prev : next));
            const candidate = defaultStartDate(selectedDate);
            setStartDate((prev) => (prev.getTime() === candidate.getTime() ? prev : candidate));
        }, [selectedDate, mode]);

        const [totalMinutes, setTotalMinutes] = useState<number>(() => {
            const mins = task?.estimatedDuration
                ? parseTimeSpanToMinutes(task.estimatedDuration)
                : null;
            return mins !== null && mins > 0 ? mins : 0;
        });
        const maxDurationMinutes = useMemo(() => {
            const effectiveStart = hasStartAt ? startDate : startOfDay(startDate);
            const endOfDay = new Date(effectiveStart);
            endOfDay.setHours(23, 59, 0, 0);
            return Math.max(
                0,
                Math.round((endOfDay.getTime() - effectiveStart.getTime()) / 60_000)
            );
        }, [hasStartAt, startDate]);

        const [isDurationModalOpen, setIsDurationModalOpen] = useState(false);
        const [errors, setErrors] = useState<PlannedTaskFormErrors>({});

        const clearFieldError = (field: keyof PlannedTaskFormErrors) => {
            setErrors((prev) => {
                if (!prev[field]) return prev;
                const next = {...prev};
                delete next[field];
                return next;
            });
        };

        const [priority, setPriority] = useState<TaskPriority>(
            task?.priority ?? TaskPriority.NotUrgentNotImportant
        );
        const [isPriorityOpen, setIsPriorityOpen] = useState(false);

        const [iconCode, setIconCode] = useState<string>(
            task?.iconCode ?? "task-default"
        );
        const [colorCode, setColorCode] = useState<string>(
            task?.colorCode ?? colors.beige
        );
        const [openPicker, setOpenPicker] = useState<AgendaPickerKind | null>(null);

        const TitleIcon = resolveAgendaIcon(iconCode, "Task");

        const status = task?.status ?? PlannedTaskStatus.Active;

        const priorityOptions = PRIORITY_META.map((item) => ({
            ...item,
            label: content.priorities[item.value][lang],
        }));

        const selectedPriorityMeta =
            priorityOptions.find((p) => p.value === priority) ?? priorityOptions[3];

        useImperativeHandle(ref, () => ({
            submit: async () => {
                const clampedMinutes =
                    totalMinutes > 0
                        ? Math.min(totalMinutes, maxDurationMinutes)
                        : 0;
                const estimatedDuration =
                    clampedMinutes > 0 ? formatMinutesToTimeSpan(clampedMinutes) : null;
                const deadlineIso = hasDeadline ? deadlineDate.toISOString() : null;
                const startAtIso = hasStartAt
                    ? startDate.toISOString()
                    : startOfDay(startDate).toISOString();

                const values: PlannedTaskFormValues = {
                    title,
                    description,
                    deadline: deadlineIso,
                    startAt: startAtIso,
                    estimatedDuration,
                    iconCode,
                    colorCode,
                };

                const nextErrors = validatePlannedTask(values, lang);
                if (Object.keys(nextErrors).length > 0) {
                    setErrors(nextErrors);
                    return;
                }
                setErrors({});

                const dto = {
                    title: title.trim(),
                    description: description.trim() || null,
                    deadline: deadlineIso,
                    startAt: startAtIso,
                    estimatedDuration,
                    priority,
                    iconCode,
                    colorCode,
                };

                const result =
                    mode === "edit" && task
                        ? await onUpdate?.(task.id, dto)
                        : await onCreate?.(dto);
                if (result === false) return;
                onClose();
            },
        }));

        const clampedTotalMinutes =
            totalMinutes > 0 ? Math.min(totalMinutes, maxDurationMinutes) : 0;
        const durationLabel =
            clampedTotalMinutes > 0
                ?  `${Math.floor(clampedTotalMinutes / 60)} ${content.hours[lang]} ${clampedTotalMinutes % 60} ${content.minutes[lang]}`
                : content.unknown[lang];

        return (
            <View style={styles.itemProperties}>
                {mode !== "create" && mode !== "edit" && (
                    <Text style={styles.status}>{content.taskStatus[status][lang]}</Text>
                )}

                {!isReadOnly && (
                <View
                    style={[styles.titleFieldWrap,
                        openPicker !== null && !isReadOnly
                            ? {zIndex: 60, elevation: 60}
                            : null,]}>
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

                <View style={{position: "relative"}}>
                    <View style={[styles.rowWrapper, {justifyContent: "space-between"}]}>
                        <Pressable
                            style={[styles.rowWrapper, {flex: 1}]}
                            onPress={() => {
                                if (isReadOnly) return;
                                if (!hasStartAt) {
                                    setHasStartAt(true);
                                }
                                setIsStartModalOpen(true);
                            }}
                        >
                            <Hours color={colors.beige} height={14} width={14}/>
                            <Text style={styles.rowText}>
                                {content.fields.startAt[lang]}:{" "}
                                {hasStartAt
                                    ? formatDateTimeLabel(startDate)
                                    : formatDateOnly(startDate, lang)}
                            </Text>
                        </Pressable>

                        {!isReadOnly && (
                            <Pressable
                                accessibilityRole="switch"
                                accessibilityState={{checked: hasStartAt}}
                                onPress={() => {
                                    setHasStartAt((prev) => {
                                        const next = !prev;
                                        if (!next) {
                                            setIsStartModalOpen(false);
                                            clearFieldError("startAt");
                                        }
                                        return next;
                                    });
                                }}
                                style={[
                                    styles.switchTrack,
                                    hasStartAt && styles.switchTrackActive,
                                ]}
                            >
                                <View
                                    style={[
                                        styles.switchThumb,
                                        hasStartAt && styles.switchThumbActive,
                                    ]}
                                />
                            </Pressable>
                        )}
                    </View>
                    <FieldErrorTooltip message={errors.startAt}/>
                </View>

                <DateTimePickerModal
                    visible={isStartModalOpen && hasStartAt && !isReadOnly}
                    value={startDate}
                    lang={lang}
                    onConfirm={(next) => {
                        setStartDate(next);
                        setHasStartAt(true);
                        clearFieldError("startAt");
                        setIsStartModalOpen(false);
                    }}
                    onClose={() => setIsStartModalOpen(false)}
                />

                <View style={{position: "relative"}}>
                    <View style={[styles.rowWrapper, {justifyContent: "space-between"}]}>
                        <Pressable
                            style={[styles.rowWrapper, {flex: 1}]}
                            onPress={() => {
                                if (isReadOnly) return;
                                if (!hasDeadline) {
                                    setHasDeadline(true);
                                }
                                setIsDeadlineModalOpen(true);
                            }}
                        >
                            <Bolt color={colors.beige} height={14} width={14}/>
                            <Text style={styles.rowText}>
                                {content.fields.deadline[lang]}:{" "}
                                {hasDeadline ? formatDateTimeLabel(deadlineDate) : content.noDeadlineText[lang]}
                            </Text>
                        </Pressable>

                        {!isReadOnly && (
                            <Pressable
                                accessibilityRole="switch"
                                accessibilityState={{checked: hasDeadline}}
                                onPress={() => {
                                    setHasDeadline((prev) => {
                                        const next = !prev;
                                        if (!next) {
                                            setIsDeadlineModalOpen(false);
                                            clearFieldError("deadline");
                                        }
                                        return next;
                                    });
                                }}
                                style={[
                                    styles.switchTrack,
                                    hasDeadline && styles.switchTrackActive,
                                ]}
                            >
                                <View
                                    style={[
                                        styles.switchThumb,
                                        hasDeadline && styles.switchThumbActive,
                                    ]}
                                />
                            </Pressable>
                        )}
                    </View>
                    <FieldErrorTooltip message={errors.deadline}/>
                </View>

                <DateTimePickerModal
                    visible={isDeadlineModalOpen && hasDeadline && !isReadOnly}
                    value={deadlineDate}
                    lang={lang}
                    onConfirm={(next) => {
                        setDeadlineDate(next);
                        setHasDeadline(true);
                        clearFieldError("deadline");
                        setIsDeadlineModalOpen(false);
                    }}
                    onClose={() => setIsDeadlineModalOpen(false)}
                />

                <View style={{position: "relative"}}>
                    <Pressable
                        style={styles.rowWrapper}
                        onPress={() => !isReadOnly && setIsDurationModalOpen(true)}
                    >
                        <Hourglass color={colors.beige} height={14} width={14}/>
                        <Text style={styles.rowText}>
                            {content.fields.estimatedDuration[lang]} {"~"} {durationLabel}
                        </Text>
                    </Pressable>
                    <FieldErrorTooltip message={errors.estimatedDuration}/>
                </View>

                <DurationPickerModal
                    visible={isDurationModalOpen && !isReadOnly}
                    totalMinutes={totalMinutes}
                    maxMinutes={maxDurationMinutes}
                    lang={lang}
                    onConfirm={(nextMins) => {
                        setTotalMinutes(nextMins);
                        clearFieldError("estimatedDuration");
                        setIsDurationModalOpen(false);
                    }}
                    onClose={() => setIsDurationModalOpen(false)}
                />

                <Pressable
                    style={styles.rowWrapper}
                    onPress={() => !isReadOnly && setIsPriorityOpen((prev) => !prev)}
                >
                    <View
                        style={[
                            styles.itemColor,
                            {backgroundColor: selectedPriorityMeta.color},
                        ]}
                    />
                    <Text style={styles.rowText}>
                        {content.fields.priority[lang]}: {selectedPriorityMeta.label}
                    </Text>
                </Pressable>

                {isPriorityOpen && !isReadOnly && (
                    <View style={styles.priorityBox}>
                        {priorityOptions.map((option) => {
                            const active = option.value === priority;
                            return (
                                <Pressable
                                    key={option.value}
                                    style={styles.priorityOptionRow}
                                    onPress={() => {
                                        setPriority(option.value);
                                        setIsPriorityOpen(false);
                                    }}
                                >
                                    <View style={[styles.radioOuter, active && styles.radioOuterActive]}>
                                        {active && <View style={styles.radioInner}/>}
                                    </View>
                                    <Text style={[styles.rowText, {flex: 1}]}>
                                        {option.label}
                                    </Text>
                                    <View
                                        style={[
                                            styles.priorityDot,
                                            {backgroundColor: option.color},
                                        ]}
                                    />
                                </Pressable>
                            );
                        })}
                    </View>
                )}

                <View
                    style={[
                        styles.inputWrapper,
                        isMultilineDesc && styles.inputWrapperMultiline,
                        errors.description ? styles.inputError : null,
                        errors.description ? {zIndex: 20, elevation: 20} : null,
                    ]}
                >
                    <Description color={colors.beige} height={14} width={14}/>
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