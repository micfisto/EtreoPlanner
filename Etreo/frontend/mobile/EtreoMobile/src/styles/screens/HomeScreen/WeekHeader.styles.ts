import {StyleSheet} from "react-native";
import {colors, typography} from "../../global";

export const weekHeaderStyles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    calendarBtn: {},
    monthText: {
        color: '#F5E6D8',
        fontSize: 16,
        fontWeight: '500',
    },
    calendarButton: {
        padding: 2,
    },
    calendarIconPlaceholder: {
        width: 14,
        height: 14,
        borderRadius: 3,
        backgroundColor: '#F5E6D8',
    },
    weekRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dayPill: {
        width: 44,
        height: 62,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: '#6E5D57',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    dayPillSelected: {
        backgroundColor: '#F5E6D8',
        borderColor: '#F5E6D8',
    },
    weekdayText: {
        color: '#C7B6AC',
        fontSize: 11,
    },
    dayNumberText: {
        color: '#F5E6D8',
        fontSize: 15,
        fontWeight: '600',
    },
    textSelected: {
        color: '#231917',
    }
});