import {Modal, Pressable, Text, TextInput, View} from "react-native";
import {Lang} from "../../i18n/i18n";
import {AddAgendaItemModalStyles} from "../../styles/screens/HomeScreen/AddAgendaItemModal.styles";
import {AddAgendaItemI18n} from "../../i18n/AddAgendaItem.i18n";
import React from "react";
import {colors} from "../../styles/global";
import {FieldErrorTooltip} from "../components/FieldErrorTooltip";

export type AgendaItemKind = "task" | "event" | "reminder";
export type RepeatMode = "none" | "daily" | "weekly" | "monthly" | "yearly";
export type PriorityLevel = "urgent_important" | "urgent_not_important" | "not_urgent_important" | "low";

export interface DraftAgendaItem {
    kind: AgendaItemKind;
    title: string;
    iconKey: string;
    colorHex: string;
    allDay: boolean;
    location: string;
    description: string;
    repeat: RepeatMode;
    repeatInterval: number;
    priority: PriorityLevel;
    date: Date;
}

interface AddAgendaItemModalProps {
    visible: boolean;
    selectedDate: Date;
    lang?: Lang;
    onClose: () => void;
    onSave?: (item: DraftAgendaItem) => void;
}

export const AddAgendaItemModal: React.FC<AddAgendaItemModalProps> = ({
                                                                          visible,
                                                                          selectedDate,
                                                                          lang = "ru",
                                                                          onClose,
                                                                          onSave,
                                                                      }) => {
    const styles = AddAgendaItemModalStyles;
    const content = AddAgendaItemI18n;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                <Pressable style={{flex: 1, width: "100%", justifyContent: "center", alignItems: "center"}}
                           onPress={onClose}>
                    <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
                        <Text style={styles.title}>
                            {content.modalTitle[lang]}
                        </Text>
                        <View style={styles.itemsToggle}>
                            <Pressable style={styles.togglePill}>
                                <Text>
                                    {content.toggleTask[lang]}
                                </Text>
                            </Pressable>
                            <Pressable style={styles.togglePill}>
                                <Text>
                                    {content.toggleEvent[lang]}
                                </Text>
                            </Pressable>
                            <Pressable style={styles.togglePill}>
                                <Text>
                                    {content.toggleReminder[lang]}
                                </Text>
                            </Pressable>
                        </View>
                        <View style={styles.mainItemWrapper}>
                            <View style={[styles.inputWrapper/* ,
                                errors.loginOrEmail ? {zIndex: 20, elevation: 20} : null*/]}>
                                < TextInput
                                    key="item-title"
                                    placeholder={content.itemTitle[lang]}
                                    placeholderTextColor={colors.beige}
                                    autoCapitalize="none"
                                    /* style={[
                                    styles.input,
                                    errors.loginOrEmail ? styles.inputError : null,
                                    ]}
                                    value={loginOrEmail}
                                    onChangeText={(val) => {
                                    setLoginOrEmail(val);
                                    clearFieldError('loginOrEmail');
                                }} */
                                />
                                {/* <FieldErrorTooltip message={errors.loginOrEmail}/> */}
                            </View>
                            <View style={[styles.inputWrapper/* ,
                                errors.loginOrEmail ? {zIndex: 20, elevation: 20} : null*/]}>
                                < TextInput
                                    key="item-description"
                                    placeholder={content.itemDescription[lang]}
                                    placeholderTextColor={colors.beige}
                                    autoCapitalize="none"
                                    /* style={[
                                    styles.input,
                                    errors.loginOrEmail ? styles.inputError : null,
                                    ]}
                                    value={loginOrEmail}
                                    onChangeText={(val) => {
                                    setLoginOrEmail(val);
                                    clearFieldError('loginOrEmail');
                                }} */
                                />
                                {/* <FieldErrorTooltip message={errors.loginOrEmail}/> */}
                            </View>
                        </View>
                        <View style={styles.buttonsContainer}>
                            <Pressable style={styles.cancelButton}>
                                <Text style={styles.cancelButtonText}>
                                    {content.cancelButton[lang]}
                                </Text>
                            </Pressable>
                            <Pressable style={styles.saveButton}>
                                <Text style={styles.saveButtonText}>
                                    {content.saveButton[lang]}
                                </Text>
                            </Pressable>
                        </View>
                    </Pressable>
                </Pressable>
            </View>
        </Modal>
    )
        ;
}