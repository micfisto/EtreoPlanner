import {StyleSheet} from "react-native";
import {colors} from "../../global";

export const AgendaPickerStyle = StyleSheet.create({
    panel: {
        backgroundColor: colors.greyMain,
        borderWidth: 1,
        borderRadius: 10,
        padding: 12,
    },
    colorGridRow: {
        flexDirection: "row",
        justifyContent: "center",
        gap: 10,
    },
    colorColumn: {
        flexDirection: "column",
        gap: 10,
    },
    swatch: {
        width: 26,
        height: 26,
        borderRadius: 999,
        borderWidth: 2,
        borderColor: "transparent",
    },
    swatchActive: {
        borderColor: colors.greyMain,
    },
    iconGrid: {
        paddingHorizontal: 10,
        width: "100%",
        alignItems: "center",
        justifyContent: 'space-around',
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 5,
    },
    iconCell: {
        width: 44,
        height: 44,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "transparent",
        alignItems: "center",
        justifyContent: "center",
    },
});
