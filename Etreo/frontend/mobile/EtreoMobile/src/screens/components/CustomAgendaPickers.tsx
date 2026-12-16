import React, { useEffect, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { AgendaItemModal } from "../../i18n/AgendaItemModal.i18n";
import { Lang } from "../../i18n/i18n";
import { colors } from "../../styles/global";
import { AddAgendaItemModalStyles } from "../../styles/screens/HomeScreen/AddAgendaItemModal.styles";
import { CalendarPicker, formatDateOnly } from "./CalendarPicker";
import {
    formatDateTimeLabel,
    formatShortDateTime,
    HOURS_VALUES,
    MINUTES_VALUES,
    TimeWheel,
} from "./TimeWheel";

export { formatDateTimeLabel, formatShortDateTime };

interface CalendarModalProps {
    visible: boolean;
    value?: Date;
    lang: Lang;
    onConfirm: (nextDate: Date) => void;
    onClose: () => void;
}

export const CalendarModal: React.FC<CalendarModalProps> = ({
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

    useEffect(() => {
        if (!visible) return;
        setDraft(value ? new Date(value) : new Date());
        setOpenKey((k) => k + 1);
    }, [visible, value]);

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
                        <Text style={styles.title}>{formatDateOnly(draft, lang)}</Text>

                        <CalendarPicker
                            value={draft}
                            openKey={openKey}
                            lang={lang}
                            onChange={setDraft}
                        />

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

    useEffect(() => {
        if (!visible) return;
        setDraft(value ? new Date(value) : new Date());
        setOpenKey((k) => k + 1);
    }, [visible, value]);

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
                        <Text style={styles.title}>{formatDateTimeLabel(draft)}</Text>

                        <View style={{ width: "100%", gap: 10 }}>
                            <CalendarPicker
                                value={draft}
                                openKey={openKey}
                                lang={lang}
                                onChange={setDraft}
                            />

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
    maxMinutes?: number;
    lang: Lang;
    onConfirm: (nextTotalMinutes: number) => void;
    onClose: () => void;
}

export const DurationPickerModal: React.FC<DurationPickerModalProps> = ({
                                                                            visible,
                                                                            totalMinutes,
                                                                            maxMinutes,
                                                                            lang,
                                                                            onConfirm,
                                                                            onClose,
                                                                        }) => {
    const styles = AddAgendaItemModalStyles;
    const content = AgendaItemModal;

    const clampMinutes = (mins: number) =>
        typeof maxMinutes === "number" && maxMinutes >= 0
            ? Math.min(mins, maxMinutes)
            : mins;

    const getDefaultMinutes = () => {
        if (typeof totalMinutes === "number" && totalMinutes > 0) {
            return clampMinutes(totalMinutes);
        }
        return 60;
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
    }, [visible, totalMinutes, maxMinutes]);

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
                                onPress={() =>
                                    onConfirm(clampMinutes(hours * 60 + minutes))
                                }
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