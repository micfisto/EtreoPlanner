import { StyleSheet } from 'react-native';
import { colors, typography } from '../global';

export const INPUT_LINE_HEIGHT = 18;
export const INPUT_MAX_LINES = 10;
export const INPUT_VERTICAL_PADDING = 12;
export const INPUT_MAX_HEIGHT =
    INPUT_LINE_HEIGHT * INPUT_MAX_LINES + INPUT_VERTICAL_PADDING * 2;

export const assistantScreenStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.greyMain,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 15,
        gap: 10,
    },
    title: {
        fontFamily: typography.playfairDisplaySemiBold,
        fontSize: 24,
        lineHeight: 28,
        color: colors.cream,
    },
    subtitle: {
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 18,
        color: colors.beige,
    },
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        paddingHorizontal: 20,
        paddingBottom: 12,
    },
    chip: {
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.beige,
        backgroundColor: colors.lightGreyMain,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    chipText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 12,
        lineHeight: 14,
        color: colors.cream,
    },
    list: {
        flex: 1,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 24,
        flexGrow: 1,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
    },
    emptyStateText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 20,
        color: colors.beige,
        textAlign: 'center',
    },
    messageContainer: {
        width: '100%',
        marginBottom: 12,
        alignItems: 'flex-start',
    },
    messageContainerUser: {
        alignItems: 'flex-end',
    },
    bubble: {
        maxWidth: '88%',
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    userBubble: {
        backgroundColor: colors.orange,
        borderBottomRightRadius: 4,
    },
    assistantBubble: {
        backgroundColor: colors.lightGreyMain,
        borderWidth: 1,
        borderColor: colors.beige,
        borderBottomLeftRadius: 4,
    },
    errorBubble: {
        backgroundColor: colors.lightRed,
        borderWidth: 1,
        borderColor: colors.red,
        borderBottomLeftRadius: 4,
    },
    bubbleText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 20,
        color: colors.cream,
    },
    errorBubbleText: {
        color: colors.greyMain,
    },
    assistantExtra: {
        width: '100%',
        maxWidth: '92%',
        marginTop: 8,
        gap: 8,
    },
    card: {
        borderRadius: 14,
        borderWidth: 1,
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 8,
    },
    wellbeingCard: {
        backgroundColor: colors.lightBlue,
        borderColor: colors.blue,
    },
    overdueCard: {
        backgroundColor: colors.lightOrange,
        borderColor: colors.orange,
    },
    suggestedCard: {
        backgroundColor: colors.lightGreyMain,
        borderColor: colors.beige,
    },
    cardTitle: {
        fontFamily: typography.geologicaSemibold,
        fontSize: 13,
        lineHeight: 16,
        color: colors.greyMain,
    },
    suggestedCardTitle: {
        color: colors.cream,
    },
    cardText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 13,
        lineHeight: 18,
        color: colors.greyMain,
    },
    suggestedCardText: {
        color: colors.cream,
    },
    reminderActions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    smallButton: {
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.greyMain,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: 'transparent',
    },
    smallButtonText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 12,
        lineHeight: 14,
        color: colors.greyMain,
    },
    taskCard: {
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.beige,
        backgroundColor: colors.greyMain,
        paddingHorizontal: 10,
        paddingVertical: 10,
        gap: 8,
    },
    taskTitleInput: {
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 18,
        color: colors.cream,
        borderWidth: 1,
        borderColor: colors.beige,
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    taskMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    minutesInput: {
        width: 72,
        fontFamily: typography.geologicaRegular,
        fontSize: 13,
        lineHeight: 16,
        color: colors.cream,
        borderWidth: 1,
        borderColor: colors.beige,
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    metaText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 12,
        lineHeight: 16,
        color: colors.beige,
    },
    duplicateWarning: {
        fontFamily: typography.geologicaRegular,
        fontSize: 12,
        lineHeight: 16,
        color: colors.lightOrange,
    },
    taskError: {
        fontFamily: typography.geologicaRegular,
        fontSize: 12,
        lineHeight: 16,
        color: colors.lightRed,
    },
    taskActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    addButton: {
        borderRadius: 999,
        backgroundColor: colors.orange,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    addButtonText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 12,
        lineHeight: 14,
        color: colors.cream,
    },
    addedText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 12,
        lineHeight: 14,
        color: colors.lightGreen,
    },
    loadingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 4,
        paddingVertical: 8,
    },
    loadingText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 13,
        lineHeight: 16,
        color: colors.beige,
    },
    bottomDock: {
        backgroundColor: colors.greyMain,
    },
    topDivider: {
        height: 1,
        width: '100%',
        backgroundColor: colors.cream,
        opacity: 0.15,
    },
    inputBar: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 10,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 12,
        backgroundColor: colors.greyMain,
    },
    input: {
        flex: 1,
        maxHeight: INPUT_MAX_HEIGHT,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: INPUT_LINE_HEIGHT,
        color: colors.cream,
        backgroundColor: colors.lightGreyMain,
        borderWidth: 1,
        borderColor: colors.beige,
        paddingHorizontal: 16,
        paddingVertical: INPUT_VERTICAL_PADDING,
    },
    inputSingleLine: {
        borderRadius: 999,
    },
    inputMultiLine: {
        borderRadius: 10,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.orange,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendButtonText: {
        fontFamily: typography.geologicaSemibold,
        fontSize: 18,
        lineHeight: 20,
        color: colors.cream,
    },
});