import { Dimensions, StyleSheet } from "react-native";
import { colors, typography } from "../../global";

const CARD_HEIGHT = 470;
const CARD_HORIZONTAL_PADDING = 20;
const SCREEN_WIDTH = Dimensions.get("window").width;

export const TASK_COMPLETION_CARD_WIDTH = Math.min(SCREEN_WIDTH - 40, 360);
export const TASK_COMPLETION_PAGE_WIDTH =
    TASK_COMPLETION_CARD_WIDTH - CARD_HORIZONTAL_PADDING * 2;

const STEP_HEIGHT = CARD_HEIGHT - 50 - 32 - 64 - 36 - 30;

export const TaskCompletionModalStyles = StyleSheet.create({
    container: {
        flex: 1,
        width: "100%",
        backgroundColor: "rgba(24, 21, 20, 0.72)",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 20,
    },
    card: {
        width: TASK_COMPLETION_CARD_WIDTH,
        height: CARD_HEIGHT,
        borderRadius: 20,
        paddingHorizontal: CARD_HORIZONTAL_PADDING,
        paddingTop: 25,
        paddingBottom: 25,
        justifyContent: "space-between",
        gap: 10,
    },
    header: {
        height: 32,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    headerSlot: {
        width: 16,
        height: 16,
        alignItems: "center",
        justifyContent: "center",
    },
    titleArea: {
        height: 64,
        alignItems: "center",
        justifyContent: "center",
    },
    title: {
        fontFamily: typography.playfairDisplaySemiBold,
        fontSize: 22,
        lineHeight: 26,
        color: colors.greyMain,
        textAlign: "center",
    },
    pager: {
        width: "100%",
        height: STEP_HEIGHT,
        alignItems: "center",
        justifyContent: "center",
    },
    stepContent: {
        width: "100%",
        height: STEP_HEIGHT,
        gap: 15,
        alignItems: "center",
        justifyContent: "space-between",
    },
    durationStepContent: {
        width: "100%",
        height: STEP_HEIGHT,
        alignItems: "center",
        justifyContent: "center",
    },
    wheelsRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "center",
        gap: 28,
    },
    wheelColumn: {
        alignItems: "center",
        gap: 4,
    },
    wheelUnit: {
        fontFamily: typography.geologicaRegular,
        fontSize: 13,
        lineHeight: 16,
        color: colors.greyMain,
    },
    moodCarousel: {
        width: "100%",
        flexGrow: 1,
    },
    moodPage: {
        width: TASK_COMPLETION_PAGE_WIDTH,
        height: "100%",
        alignItems: "center",
        paddingBottom: 20,
    },
    moodPageLabel: {
        height: 24,
        fontFamily: typography.geologicaRegular,
        fontSize: 18,
        lineHeight: 22,
        color: colors.greyMain,
        textAlign: "center",
    },
    moodPageArt: {
        flex: 1,
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
    },
    buttonsContainer: {
        flexDirection: "row",
        gap: 12,
        width: "100%",
        height: 36,
    },
    button: {
        flex: 1,
        height: 36,
        borderRadius: 999,
        paddingHorizontal: 14,
        backgroundColor: "transparent",
        borderColor: colors.greyMain,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    cancelButtonText: {
        color: colors.greyMain,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 16,
    },
    saveButtonText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 16,
    },
});
