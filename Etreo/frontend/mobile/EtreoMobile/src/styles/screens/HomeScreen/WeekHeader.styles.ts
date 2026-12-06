import {StyleSheet} from "react-native";
import {colors, typography} from "../../global";

export const weekHeaderStyles = StyleSheet.create({
    container: {
        paddingTop: 10,
        width: "100%",
        maxWidth: 320,
        gap: 20,
        display: "flex",
        flexDirection: "column",
    },
    calendarContainer: {
        justifyContent: "space-between",
        alignItems: "center",
        display: "flex",
        flexDirection: "row",
    },
    calendarBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    monthText: {
        color: colors.cream,
        fontSize: 16,
        fontFamily: typography.geologicaExtraLight
    },
    weekText: {
        color: colors.beige,
        fontSize: 16,
        fontFamily: typography.geologicaExtraLight
    },
    weekRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 5
    },
    dayPill: {
        flex: 1,
        height: 54,
        flexDirection: 'column',
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.cream,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingVertical: 8,
        paddingHorizontal: 2,
    },
    dayPillSelected: {
        backgroundColor: colors.cream,
        borderColor: colors.cream,
    },
    weekdayText: {
        color: colors.cream,
        fontFamily: typography.geologicaExtraLight,
        fontSize: 12,
        lineHeight: 14,
    },
    dayNumberText: {
        color: colors.cream,
        fontSize: 14,
        fontFamily: typography.geologicaSemibold,
        lineHeight: 16,
    },
    textSelected: {
        color: colors.darkGreyMain,
    }
});