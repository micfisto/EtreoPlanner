import {StyleSheet} from 'react-native'
import {colors, typography} from "../../global";

export const homeScreenStyle = StyleSheet.create({
    container: {
        flex: 1,
        display: "flex",
        backgroundColor: colors.darkGreyMain,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    weekDaysContainer: {
        display: "flex",
        flexDirection: "row",
        gap: 5,
        alignItems: "center",
        justifyContent: "center",
        maxWidth: 320,
        width: "100%",
        height: 54,
    },

    weekDayPeel: {
        borderRadius: 999,
        borderColor: colors.cream,
        borderWidth: 1,
        display: "flex",
        flexDirection: "column",
        backgroundColor: colors.darkGreyMain,
    },

    weekDayPeelSelect: {
        backgroundColor: colors.cream,
    }
});