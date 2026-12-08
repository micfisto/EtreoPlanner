import { StyleSheet } from "react-native";
import { colors } from "../../global";

export const dayTimelineStyles = StyleSheet.create({
    container: {
        width: "100%",
        paddingHorizontal: 20,
        paddingVertical: 8,
    },
    rowWrapper: {
        flexDirection: "row",
        alignItems: "stretch",
        minHeight: 64,
    },
    timeColumn: {
        width: 52,
        justifyContent: "space-between",
        paddingVertical: 4,
        paddingRight: 6,
    },
    timeLabel: {
        fontSize: 11,
        color: colors.cream,
        opacity: 0.7,
    },
    axisColumn: {
        width: 58,
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
    },
    connectorWrapper: {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
    },
    connectorAxis: {
        width: 58,
        alignItems: "center",
        justifyContent: "center",
    },
    solidConnector: {
        width: 25,
        height: 24,
        backgroundColor: colors.cream,
        opacity: 0.2,
        borderRadius: 4,
    },
    badgeCircle: {
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2,
    },
    badgePill: {
        width: 46,
        minHeight: 74,
        borderRadius: 23,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 10,
        zIndex: 2,
    },
    badgeInnerHole: {
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: colors.greyMain,
    },
    contentPressable: {
        flex: 1,
        justifyContent: "center",
        paddingVertical: 8,
        paddingHorizontal: 10,
    },
    timeRangeText: {
        fontSize: 12,
        color: colors.cream,
        opacity: 0.75,
        marginBottom: 2,
    },
    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    titleText: {
        fontSize: 15,
        fontWeight: "600",
        color: colors.cream,
        flexShrink: 1,
    },
    priorityDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },
    descriptionText: {
        fontSize: 12,
        color: colors.cream,
        opacity: 0.75,
        marginTop: 2,
    },
    completeButtonArea: {
        width: 48,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2,
    },
    completeCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: colors.cream,
        backgroundColor: "transparent",
        alignItems: "center",
        justifyContent: "center",
    },
    completeCircleFilled: {
        backgroundColor: colors.cream,
        borderColor: colors.cream,
    },
    breakRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 6,
    },
    breakText: {
        fontSize: 12,
        color: colors.cream,
        opacity: 0.8,
    },
    breakActionText: {
        fontSize: 12,
        color: colors.cream,
        textDecorationLine: "underline",
    },
    sectionDivider: {
        height: 1,
        width: "100%",
        backgroundColor: colors.cream,
        opacity: 0.18,
        marginVertical: 16,
    },
    prioritySliderRoot: {
        gap: 8,
        paddingVertical: 4,
    },
    priorityTrack: {
        flexDirection: "row",
        gap: 6,
    },
    prioritySegment: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 6,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.cream,
        alignItems: "center",
        justifyContent: "center",
    },
    prioritySegmentActive: {
        backgroundColor: colors.cream,
    },
    prioritySegmentText: {
        fontSize: 11,
        fontWeight: "600",
        color: colors.cream,
        textAlign: "center",
    },
    prioritySegmentTextActive: {
        color: colors.greyMain,
    },
});