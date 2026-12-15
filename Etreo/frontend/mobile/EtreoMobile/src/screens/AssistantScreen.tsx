import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    ScrollViewInstance,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    PlannedTaskRequestDto,
    PlannedTaskResponseDto,
    UpdatePlannedTaskDto,
} from '../dto/PlannedTask.dto';
import { assistantScreen as content } from '../i18n/AssistantScreen.i18n';
import { Lang } from '../i18n/i18n';
import { colors } from '../styles/global';
import {
    assistantScreenStyles as styles,
    INPUT_LINE_HEIGHT,
    INPUT_MAX_HEIGHT,
} from '../styles/screens/AssistantScreen.styles';
import {
    AssistantOverdueReminder,
    AssistantResponse,
    requestAssistantResponse,
} from '../services/assistantService';
import { AssistantResponseCards } from './AssistantScreenComponents/AssistantResponseCards';

type ChatRole = 'user' | 'assistant';

interface ChatMessage {
    id: string;
    role: ChatRole;
    text: string;
    response?: AssistantResponse;
    isError?: boolean;
}

interface AssistantScreenProps {
    tasks?: PlannedTaskResponseDto[];
    lang?: Lang;
    onCreateTask?: (dto: PlannedTaskRequestDto) => Promise<boolean | void> | boolean | void;
    onUpdateTask?: (id: string, dto: UpdatePlannedTaskDto) => Promise<boolean | void> | boolean | void;
    onOpenSchedule?: () => void;
}

const CHIPS = [
    {
        key: 'parseTasks',
        label: content.chips.parseTasks,
        prompt: content.chipPrompts.parseTasks,
    },
    {
        key: 'checkLoad',
        label: content.chips.checkLoad,
        prompt: content.chipPrompts.checkLoad,
    },
] as const;

const NAVBAR_OFFSET = 96;
const KEYBOARD_GAP = 15;

export const AssistantScreen: React.FC<AssistantScreenProps> = ({
                                                                    tasks = [],
                                                                    lang = 'ru',
                                                                    onCreateTask,
                                                                    onUpdateTask,
                                                                    onOpenSchedule,
                                                                }) => {
    const insets = useSafeAreaInsets();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isMultiLine, setIsMultiLine] = useState(false);
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [hiddenReminderKeys, setHiddenReminderKeys] = useState<Set<string>>(new Set());
    const scrollRef = useRef<ScrollViewInstance>(null);

    const historyTasks = tasks.slice(-30);

    const scrollToBottom = (animated = true) => {
        requestAnimationFrame(() => {
            scrollRef.current?.scrollToEnd({ animated });
        });
    };

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

        const showSub = Keyboard.addListener(showEvent, () => {
            setIsKeyboardVisible(true);
            setTimeout(() => scrollToBottom(true), 120);
        });

        const hideSub = Keyboard.addListener(hideEvent, () => {
            setIsKeyboardVisible(false);
        });

        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, []);

    const handleChangeText = (text: string) => {
        setInput(text);
        if (!text.trim()) {
            setIsMultiLine(false);
        } else if (text.includes('\n')) {
            setIsMultiLine(true);
        }
    };

    const handleContentSizeChange = (e: {
        nativeEvent: { contentSize: { width: number; height: number } };
    }) => {
        const contentHeight = e.nativeEvent.contentSize.height;
        const hasLineBreak = input.includes('\n');
        setIsMultiLine(hasLineBreak || contentHeight > INPUT_LINE_HEIGHT + 10);
    };

    const sendMessage = async (rawText: string) => {
        const text = rawText.trim();
        if (!text || isLoading) return;

        setMessages((prev) => [
            ...prev,
            { id: `user-${Date.now()}`, role: 'user', text },
        ]);
        setInput('');
        setIsMultiLine(false);
        setIsLoading(true);
        scrollToBottom(true);

        try {
            const response = await requestAssistantResponse({
                userMessage: text,
                tasks: historyTasks,
                locale: lang,
                currentDate: new Date().toISOString(),
            });
            setMessages((prev) => [
                ...prev,
                {
                    id: `assistant-${Date.now()}`,
                    role: 'assistant',
                    text: response.replyText,
                    response,
                },
            ]);
        } catch (error) {
            console.error('Assistant request failed:', error);
            setMessages((prev) => [
                ...prev,
                {
                    id: `error-${Date.now()}`,
                    role: 'assistant',
                    text: content.error[lang],
                    isError: true,
                },
            ]);
        } finally {
            setIsLoading(false);
            setTimeout(() => scrollToBottom(true), 80);
        }
    };

    const handleHideReminder = (key: string) => {
        setHiddenReminderKeys((prev) => {
            const next = new Set(prev);
            next.add(key);
            return next;
        });
    };

    const handlePostponeReminder = async (reminder: AssistantOverdueReminder, key: string) => {
        const task = tasks.find((item) => item.id === reminder.taskId);
        if (!task || !onUpdateTask) return;

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        const dto: UpdatePlannedTaskDto = {
            title: task.title,
            description: task.description,
            deadline: tomorrow.toISOString(),
            startAt: task.startAt,
            estimatedDuration: task.estimatedDuration,
            priority: task.priority,
            iconCode: task.iconCode,
            colorCode: task.colorCode,
        };

        try {
            const result = await onUpdateTask(task.id, dto);
            if (result === false) return;
            handleHideReminder(key);
        } catch (error) {
            console.error('Failed to postpone task', error);
        }
    };

    const getVisibleReminders = (message: ChatMessage) => {
        if (!message.response) return [];
        return message.response.overdueReminders
            .map((reminder, index) => ({
                key: `${message.id}:${index}`,
                reminder,
            }))
            .filter((item) => !hiddenReminderKeys.has(item.key));
    };

    const renderMessage = (message: ChatMessage) => {
        const isUser = message.role === 'user';
        return (
            <View
                key={message.id}
                style={[styles.messageContainer, isUser && styles.messageContainerUser]}
            >
                {message.text.trim().length > 0 ? (
                    <View
                        style={[
                            styles.bubble,
                            isUser
                                ? styles.userBubble
                                : message.isError
                                    ? styles.errorBubble
                                    : styles.assistantBubble,
                        ]}
                    >
                        <Text
                            style={[
                                styles.bubbleText,
                                message.isError && styles.errorBubbleText,
                            ]}
                        >
                            {message.text}
                        </Text>
                    </View>
                ) : null}

                {!isUser && message.response ? (
                    <AssistantResponseCards
                        response={message.response}
                        lang={lang}
                        tasks={tasks}
                        visibleReminders={getVisibleReminders(message)}
                        onHideReminder={handleHideReminder}
                        onPostponeReminder={handlePostponeReminder}
                        onOpenSchedule={onOpenSchedule}
                        onCreateTask={onCreateTask}
                    />
                ) : null}
            </View>
        );
    };

    const canSend = input.trim().length > 0 && !isLoading;
    const dockPaddingBottom = isKeyboardVisible
        ? KEYBOARD_GAP
        : NAVBAR_OFFSET + Math.max(insets.bottom, 0);

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={0}
            >
                <View style={styles.header}>
                    <Text style={styles.title}>{content.title[lang]}</Text>
                    <Text style={styles.subtitle}>{content.subtitle[lang]}</Text>
                </View>

                <View style={styles.chipsRow}>
                    {CHIPS.map((chip) => (
                        <Pressable
                            key={chip.key}
                            onPress={() => sendMessage(chip.prompt[lang])}
                            disabled={isLoading}
                            style={[styles.chip, isLoading && { opacity: 0.5 }]}
                        >
                            <Text style={styles.chipText}>{chip.label[lang]}</Text>
                        </Pressable>
                    ))}
                </View>

                <ScrollView
                    ref={scrollRef}
                    style={styles.list}
                    contentContainerStyle={styles.listContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {messages.length === 0 && !isLoading ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyStateText}>{content.emptyState[lang]}</Text>
                        </View>
                    ) : (
                        messages.map(renderMessage)
                    )}

                    {isLoading ? (
                        <View style={styles.loadingRow}>
                            <ActivityIndicator size="small" color={colors.beige} />
                            <Text style={styles.loadingText}>{content.loading[lang]}</Text>
                        </View>
                    ) : null}
                </ScrollView>

                <View style={[styles.bottomDock, { paddingBottom: dockPaddingBottom }]}>
                    <View style={styles.topDivider} />
                    <View style={styles.inputBar}>
                        <TextInput
                            value={input}
                            onChangeText={handleChangeText}
                            onContentSizeChange={handleContentSizeChange}
                            placeholder={content.placeholder[lang]}
                            placeholderTextColor={colors.beige}
                            multiline
                            scrollEnabled
                            style={[
                                styles.input,
                                isMultiLine ? styles.inputMultiLine : styles.inputSingleLine,
                                { maxHeight: INPUT_MAX_HEIGHT },
                            ]}
                            onFocus={() => {
                                setTimeout(() => scrollToBottom(true), 140);
                            }}
                        />
                        <Pressable
                            onPress={() => sendMessage(input)}
                            disabled={!canSend}
                            style={[styles.sendButton, !canSend && { opacity: 0.5 }]}
                        >
                            <Text style={styles.sendButtonText}>→</Text>
                        </Pressable>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};