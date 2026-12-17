import React, {useEffect, useRef, useState} from "react";
import {
    Animated,
    Dimensions,
    Keyboard,
    Modal,
    Platform,
    Pressable,
    Text,
    View,
} from "react-native";
import {AgendaItem} from "../../dto/AgendaItem";
import {EventRequestDto} from "../../dto/Event.dto";
import {
    PlannedTaskRequestDto,
    UpdatePlannedTaskDto,
} from "../../dto/PlannedTask.dto";
import {ReminderRequestDto} from "../../dto/Reminder.dto";
import {AgendaItemModal} from "../../i18n/AgendaItemModal.i18n";
import {isActiveTask} from "../../utils/agendaHelpers";
import {Lang} from "../../i18n/i18n";
import {AddAgendaItemModalStyles} from "../../styles/screens/HomeScreen/AddAgendaItemModal.styles";
import {colors} from "../../styles/global";
import {AgendaFormHandle, TaskModal} from "./agenda/TaskModal";
import {EventModal} from "./agenda/EventModal";
import {ReminderModal} from "./agenda/ReminderModal";

export type AgendaItemKind = "task" | "event" | "reminder";
export type AgendaModalMode = "create" | "edit" | "view";

export interface AgendaItemModalHostProps {
    visible: boolean;
    mode: AgendaModalMode;
    selectedDate: Date;
    defaultKind?: AgendaItemKind;
    item?: AgendaItem | null;
    lang?: Lang;
    onClose: () => void;
    onChangeKind?: (kind: AgendaItemKind) => void;
    onSwitchToEdit?: () => void;
    onCreateTask?: (dto: PlannedTaskRequestDto) => Promise<boolean | void> | boolean | void;
    onUpdateTask?: (id: string, dto: UpdatePlannedTaskDto) => Promise<boolean | void> | boolean | void;
    onCreateEvent?: (dto: EventRequestDto) => Promise<boolean | void> | boolean | void;
    onUpdateEvent?: (id: string, dto: EventRequestDto) => Promise<boolean | void> | boolean | void;
    onCreateReminder?: (dto: ReminderRequestDto) => Promise<boolean | void> | boolean | void;
    onUpdateReminder?: (id: string, dto: ReminderRequestDto) => Promise<boolean | void> | boolean | void;
    onDeleteItem?: (item: AgendaItem) => Promise<boolean | void> | boolean | void;
    onCancelTask?: (taskId: string) => Promise<boolean | void> | boolean | void;
}

const KIND_TABS: { key: AgendaItemKind; compact: boolean }[] = [
    {key: "task", compact: true},
    {key: "event", compact: true},
    {key: "reminder", compact: false},
];

function mapItemKindToTab(item: AgendaItem): AgendaItemKind {
    switch (item.kind) {
        case "Task":
            return "task";
        case "Event":
            return "event";
        case "Reminder":
            return "reminder";
    }
}

export const AgendaItemModalHost: React.FC<AgendaItemModalHostProps> = ({
                                                                            visible,
                                                                            mode,
                                                                            selectedDate,
                                                                            defaultKind = "task",
                                                                            item = null,
                                                                            lang = "ru",
                                                                            onClose,
                                                                            onChangeKind,
                                                                            onSwitchToEdit,
                                                                            onCreateTask,
                                                                            onUpdateTask,
                                                                            onCreateEvent,
                                                                            onUpdateEvent,
                                                                            onCreateReminder,
                                                                            onUpdateReminder,
                                                                            onDeleteItem,
                                                                            onCancelTask,
                                                                        }) => {
    const styles = AddAgendaItemModalStyles;
    const content = AgendaItemModal;
    const isReadOnly = mode === "view";

    const taskFormRef = useRef<AgendaFormHandle>(null);
    const eventFormRef = useRef<AgendaFormHandle>(null);
    const reminderFormRef = useRef<AgendaFormHandle>(null);

    const [activeKind, setActiveKind] = useState<AgendaItemKind>(() =>
        mode !== "create" && item ? mapItemKindToTab(item) : defaultKind
    );

    const cardTranslateY = useRef(new Animated.Value(0)).current;
    const cardHeightRef = useRef(0);

    useEffect(() => {
        if (!visible) {
            cardTranslateY.setValue(0);
            return;
        }
        if (mode !== "create" && item) {
            setActiveKind(mapItemKindToTab(item));
        } else {
            setActiveKind(defaultKind);
        }
    }, [visible, mode, item, defaultKind, cardTranslateY]);

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

        const animateTo = (toValue: number) => {
            Animated.timing(cardTranslateY, {
                toValue,
                duration: 180,
                useNativeDriver: true,
            }).start();
        };

        const showSub = Keyboard.addListener(showEvent, (e) => {
            const screenHeight = Dimensions.get('screen').height;
            const keyboardTop = screenHeight - e.endCoordinates.height;
            const cardBottom = screenHeight / 2 + cardHeightRef.current / 2;
            const overlap = cardBottom - keyboardTop;
            animateTo(overlap > 0 ? -overlap : 0);
        });
        const hideSub = Keyboard.addListener(hideEvent, () => animateTo(0));

        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, [cardTranslateY]);

    const handleSelectKind = (nextKind: AgendaItemKind) => {
        if (mode !== "create") return;
        setActiveKind(nextKind);
        onChangeKind?.(nextKind);
    };

    const handleSavePress = () => {
        if (activeKind === "task") taskFormRef.current?.submit();
        if (activeKind === "event") eventFormRef.current?.submit();
        if (activeKind === "reminder") reminderFormRef.current?.submit();
    };

    const handleDeletePress = async () => {
        if (!item) return;
        const result = await onDeleteItem?.(item);
        if (result === false) return;
        onClose();
    };

    const handleCancelTaskPress = async () => {
        if (!item || item.kind !== "Task") return;
        const result = await onCancelTask?.(item.data.id);
        if (result === false) return;
        onClose();
    };

    const canCancelTask =
        isReadOnly && item?.kind === "Task" && isActiveTask(item.data.status);

    const getHeaderText = () => {
        if (mode === "create") return content.modes.create[lang];
        if (mode === "edit") return content.modes.edit[lang];
        if (item !== null && item !== undefined) return item.data.title.trim();
        return content.kinds[activeKind][lang];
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
                    <Animated.View
                        style={{transform: [{translateY: cardTranslateY}]}}
                    >
                        <Pressable
                            style={styles.modalCard}
                            onLayout={(e) => {
                                cardHeightRef.current = e.nativeEvent.layout.height;
                            }}
                            onPress={(e) => e.stopPropagation()}
                        >
                            <Text
                                style={styles.title}
                                numberOfLines={mode === "view" ? 2 : 1}
                            >
                                {getHeaderText()}
                            </Text>

                            {mode === "create" && (
                                <View style={styles.itemsToggle}>
                                    {KIND_TABS.map((tab) => {
                                        const isActive = activeKind === tab.key;
                                        return (
                                            <Pressable
                                                key={tab.key}
                                                onPress={() => handleSelectKind(tab.key)}
                                                style={[
                                                    styles.togglePill,
                                                    tab.compact ? {width: 75} : {flex: 1},
                                                    isActive && {
                                                        backgroundColor: colors.greyMain,
                                                        borderColor: colors.greyMain,}]}>
                                                <Text
                                                    numberOfLines={1}
                                                    style={[
                                                        styles.togglePillText,
                                                        {color: isActive ? colors.cream : colors.greyMain,},]}>
                                                    {content.kinds[tab.key][lang]}
                                                </Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>
                            )}

                            <View style={styles.mainItemWrapper}>
                                {activeKind === "task" && (
                                    <TaskModal
                                        key={visible ? "open" : "closed"}
                                        ref={taskFormRef}
                                        mode={mode}
                                        selectedDate={selectedDate}
                                        task={item?.kind === "Task" ? item.data : null}
                                        lang={lang}
                                        onClose={onClose}
                                        onCreate={onCreateTask}
                                        onUpdate={onUpdateTask}
                                    />
                                )}

                                {activeKind === "event" && (
                                    <EventModal
                                        key={visible ? "open" : "closed"}
                                        ref={eventFormRef}
                                        mode={mode}
                                        selectedDate={selectedDate}
                                        event={item?.kind === "Event" ? item.data : null}
                                        lang={lang}
                                        onClose={onClose}
                                        onCreate={onCreateEvent}
                                        onUpdate={onUpdateEvent}
                                    />
                                )}

                                {activeKind === "reminder" && (
                                    <ReminderModal
                                        key={visible ? "open" : "closed"}
                                        ref={reminderFormRef}
                                        mode={mode}
                                        selectedDate={selectedDate}
                                        reminder={item?.kind === "Reminder" ? item.data : null}
                                        lang={lang}
                                        onClose={onClose}
                                        onCreate={onCreateReminder}
                                        onUpdate={onUpdateReminder}
                                    />
                                )}
                            </View>

                            <View style={{width: "100%", gap: 10}}>
                                <View style={[styles.buttonsContainer, {width: "100%"}]}>
                                    {isReadOnly ? (
                                        <>
                                            <Pressable
                                                style={styles.cancelButton}
                                                onPress={onSwitchToEdit}
                                            >
                                                <Text style={styles.cancelButtonText}>
                                                    {content.actions.edit[lang]}
                                                </Text>
                                            </Pressable>
                                            <Pressable
                                                style={styles.saveButton}
                                                onPress={handleDeletePress}
                                            >
                                                <Text style={styles.saveButtonText}>
                                                    {content.actions.delete[lang]}
                                                </Text>
                                            </Pressable>
                                        </>
                                    ) : (
                                        <>
                                            <Pressable
                                                style={styles.cancelButton}
                                                onPress={onClose}
                                            >
                                                <Text style={styles.cancelButtonText}>
                                                    {content.actions.cancel[lang]}
                                                </Text>
                                            </Pressable>
                                            <Pressable
                                                style={styles.saveButton}
                                                onPress={handleSavePress}
                                            >
                                                <Text style={styles.saveButtonText}>
                                                    {content.actions.save[lang]}
                                                </Text>
                                            </Pressable>
                                        </>
                                    )}
                                </View>

                                {canCancelTask && (
                                    <Pressable
                                        style={styles.cancelTaskButton}
                                        onPress={handleCancelTaskPress}
                                    >
                                        <Text style={styles.cancelTaskButtonText}>
                                            {content.actions.cancelTask[lang]}
                                        </Text>
                                    </Pressable>
                                )}
                            </View>
                        </Pressable>
                    </Animated.View>
                </Pressable>
            </View>
        </Modal>
    );
};