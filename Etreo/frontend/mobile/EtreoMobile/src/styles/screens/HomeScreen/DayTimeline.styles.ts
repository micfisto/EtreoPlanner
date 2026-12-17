import {StyleSheet} from "react-native";
import {colors, typography} from "../../global";

export const dayTimelineStyles = StyleSheet.create({
    container: {
        width: "100%",
    },
    rowWrapper: {
        flexDirection: "row",
        alignItems: "stretch",
        justifyContent: 'space-between',
        minHeight: 56,
        gap: 10
    },
    timeColumn: {
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "stretch",
        width: 35
    },
    allDayTimeColumn: {
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-start",
        width: 56,
        maxWidth: 56,
    },
    timeLabel: {
        fontSize: 12,
        color: colors.beige,
        fontFamily: typography.geologicaRegular,
        lineHeight: 14,
        maxWidth: 56,
    },

    contentPressable: {
        flex: 1,
        minWidth: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    mainItemContent: {
        flex: 1,
        minWidth: 0,
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-start",
        gap: 5,
        overflow: "hidden",
    },
    badgeCircle: {
        width: 56,
        height: 56,
        borderRadius: 999,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2,
    },
    badgePill: {
        width: 56,
        height: 100,
        borderRadius: 999,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2,
    },
    titleRow: {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: 5,
    },
    completedRow: {
        opacity: 0.6,
    },
    completedTitleText: {
        textDecorationLine: "line-through",
    },
    titleText: {
        flexShrink: 1,
        minWidth: 0,
        fontSize: 16,
        color: colors.cream,
        lineHeight: 18,
        fontFamily: typography.geologicaSemibold,
    },
    descriptionText: {
        width: "100%",
        fontSize: 14,
        color: colors.cream,
        fontFamily: typography.geologicaExtraLight,
        lineHeight: 14,
    },

    axisColumn: {
        width: 56,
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
        width: 2,
        alignItems: "center",
        justifyContent: "center",
        marginHorizontal: 35,
    },
    solidConnector: {
        width: 0,
        borderLeftWidth: 2,
        height: 26,
        borderStyle: "solid",
        borderColor: colors.lightGreyMain,
    },
    dashedConnector: {
        width: 0,
        borderLeftWidth: 2,
        borderStyle: "dashed",
        borderColor: colors.lightGreyMain,
    },
    badgeInnerHole: {
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: colors.greyMain,
    },

    timeRangeText: {
        fontSize: 14,
        color: colors.beige,
        fontFamily: typography.geologicaRegular,
        lineHeight: 14
    },

    priorityDot: {
        width: 7,
        height: 7,
        borderRadius: 999,
    },

    completeButtonArea: {
        width: 40,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2,
    },
    completeCircle: {
        width: 18,
        height: 18,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.beige,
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
    },
    breakText: {
        fontSize: 14,
        color: colors.beige,
        lineHeight: 16,
        fontFamily: typography.geologicaRegular,
    },
    breakActionText: {
        fontSize: 14,
        color: colors.cream,
        textDecorationLine: "underline",
        fontFamily: typography.geologicaRegular,
        lineHeight: 16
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
    metaText: {
        fontSize: 14,
        color: colors.beige,
        fontFamily: typography.geologicaRegular,
        lineHeight: 14
    },
    breakCircle: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.beige,
    },
    allDaySection: {
        width: "100%",
        gap: 10
    },
    sectionHeader: {
        fontSize: 16,
        color: colors.cream,
        fontFamily: typography.geologicaSemibold,
        lineHeight: 18,
    },
    subsectionHeader: {
        fontSize: 14,
        color: colors.beige,
        fontFamily: typography.geologicaRegular,
        lineHeight: 16,
    },
    deadlineFactRow: {
        borderWidth: 1,
        borderColor: colors.orange,
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 10,
        marginBottom: 5,
    },
    deadlineBadge: {
        backgroundColor: colors.orange,
        borderRadius: 5,
        paddingHorizontal: 10,
        paddingVertical: 6,
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "flex-start",
        maxWidth: "100%",
    },
    deadlineBadgeText: {
        fontSize: 12,
        color: colors.cream,
        fontFamily: typography.geologicaRegular,
        textAlign: "center",
        lineHeight: 14,
        flexShrink: 1,
    },
    canceledBadge: {
        backgroundColor: colors.beige,
        borderRadius: 5,
        paddingHorizontal: 10,
        paddingVertical: 6,
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "flex-start",
        maxWidth: "100%",
    },
    canceledBadgeText: {
        fontSize: 12,
        color: colors.greyMain,
        fontFamily: typography.geologicaRegular,
        textAlign: "center",
        lineHeight: 14,
        flexShrink: 1,
    },

});