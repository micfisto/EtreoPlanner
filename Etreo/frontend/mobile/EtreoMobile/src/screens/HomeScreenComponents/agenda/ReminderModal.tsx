import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { ReminderRequestDto, ReminderResponseDto } from "../../../dto/Reminder.dto";
import { AgendaItemModal } from "../../../i18n/AgendaItemModal.i18n";
import { Lang } from "../../../i18n/i18n";
import { AddAgendaItemModalStyles } from "../../../styles/screens/HomeScreen/AddAgendaItemModal.styles";
import { AgendaModalMode } from "../AgendaItemModalHost";
import { colors } from "../../../styles/global";
import { resolveAgendaIcon } from "../../../utils/agendaIcons";
import {
    AgendaPickerKind,
    ColorPickerPanel,
    IconPickerPanel,
} from "./AgendaPickers";
import Hours from "../../../../assets/icons/hours.svg";
import DescriptionIcon from "../../../../assets/icons/description.svg";
import { AgendaFormHandle } from "./TaskModal";
import { FieldErrorTooltip } from "../../components/FieldErrorTooltip";
import {
    ReminderFormErrors,
    ReminderFormValues,
    validateReminder,
} from "../../../utils/validation/agendaValidation";
import { DateTimePickerModal, formatDateTimeLabel } from "../../components/CustomAgendaPickers";

export interface ReminderModalProps {
    mode: AgendaModalMode;
    selectedDate: Date;
    reminder?: ReminderResponseDto | null;
    lang: Lang;
    onClose: () => void;
    onCreate?: (dto: ReminderRequestDto) => Promise<boolean | void> | boolean | void;
    onUpdate?: (id: string, dto: ReminderRequestDto) => Promise<boolean | void> | boolean | void;
}

function textLinesFromHeight(height: number): number {
    const approxLineHeight = 20;
    return Math.round(height / approxLineHeight);
}

export const ReminderModal = forwardRef<AgendaFormHandle, ReminderModalProps>(
    ({ mode, selectedDate, reminder, lang, onClose, onCreate, onUpdate }, ref) => {
        const styles = AddAgendaItemModalStyles;
        const content = AgendaItemModal;
        const isReadOnly = mode === "view";

        const [title, setTitle] = useState(reminder?.title ?? "");
        const [description, setDescription] = useState(reminder?.description ?? "");
        const [isMultilineDesc, setIsMultilineDesc] = useState(false);

        const [remindDate, setRemindDate] = useState<Date>(() =>
            reminder?.remindAt ? new Date(reminder.remindAt) : new Date(selectedDate)
        );
        const [isPickerModalOpen, setIsPickerModalOpen] = useState(false);
        const [errors, setErrors] = useState<ReminderFormErrors>({});

        const [iconCode, setIconCode] = useState<string>(
            reminder?.iconCode ?? "reminder-default"
        );
        const [colorCode, setColorCode] = useState<string>(
            reminder?.colorCode ?? colors.beige
        );
        const [openPicker, setOpenPicker] = useState<AgendaPickerKind | null>(null);

        const TitleIcon = resolveAgendaIcon(iconCode, "Reminder");

        useEffect(() => {
            if (mode !== "create") return;
            const next = new Date(selectedDate);
            setRemindDate((prev) => (prev.getTime() === next.getTime() ? prev : next));
        }, [selectedDate, mode]);

        const clearFieldError = (field: keyof ReminderFormErrors) => {
            setErrors((prev) => {
                if (!prev[field]) return prev;
                const next = { ...prev };
                delete next[field];
                return next;
            });
        };

        useImperativeHandle(ref, () => ({
            submit: async () => {
                const values: ReminderFormValues = {
                    title,
                    description,
                    remindAt: remindDate.toISOString(),
                    iconCode,
                    colorCode,
                };

                const nextErrors = validateReminder(values, lang);
                if (Object.keys(nextErrors).length > 0) {
                    setErrors(nextErrors);
                    return;
                }
                setErrors({});

                const dto: ReminderRequestDto = {
                    title: title.trim(),
                    description: description.trim() || null,
                    remindAt: remindDate.toISOString(),
                    iconCode,
                    colorCode,
                };

                const result =
                    mode === "edit" && reminder
                        ? await onUpdate?.(reminder.id, dto)
                        : await onCreate?.(dto);
                if (result === false) return;
                onClose();
            },
        }));

        return (
            <View style={styles.itemProperties}>
                {!isReadOnly && (
                <View
                    style={[
                        styles.titleFieldWrap,
                        openPicker !== null && !isReadOnly
                            ? { zIndex: 60, elevation: 60 }
                            : null,
                    ]}
                >
                    <View
                        style={[
                            styles.inputWrapper,
                            errors.title ? styles.inputError : null,
                            errors.title ? { zIndex: 20, elevation: 20 } : null,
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
                                <TitleIcon color={colors.beige} height={14} width={14} />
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
                                    { backgroundColor: colorCode },
                                ]}
                            />
                        </View>
                        <FieldErrorTooltip message={errors.title} />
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

                <View style={{ position: "relative" }}>
                    <Pressable
                        style={styles.rowWrapper}
                        onPress={() => !isReadOnly && setIsPickerModalOpen(true)}
                    >
                        <Hours color={colors.beige} height={14} width={14} />
                        <Text style={styles.rowText}>
                            {content.fields.remindAt[lang]}: {formatDateTimeLabel(remindDate)}
                        </Text>
                    </Pressable>
                    <FieldErrorTooltip message={errors.remindAt} />
                </View>

                <DateTimePickerModal
                    visible={isPickerModalOpen && !isReadOnly}
                    value={remindDate}
                    lang={lang}
                    onConfirm={(next) => {
                        setRemindDate(next);
                        clearFieldError("remindAt");
                        setIsPickerModalOpen(false);
                    }}
                    onClose={() => setIsPickerModalOpen(false)}
                />

                <View
                    style={[
                        styles.inputWrapper,
                        isMultilineDesc && styles.inputWrapperMultiline,
                        errors.description ? styles.inputError : null,
                        errors.description ? { zIndex: 20, elevation: 20 } : null,
                    ]}
                >
                    <DescriptionIcon color={colors.beige} height={14} width={14} />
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
                    <FieldErrorTooltip message={errors.description} />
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