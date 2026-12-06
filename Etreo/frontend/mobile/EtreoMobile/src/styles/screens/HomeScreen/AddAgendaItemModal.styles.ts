import {StyleSheet} from "react-native";
import {colors, typography} from "../../global";

export const AddAgendaItemModalStyles = StyleSheet.create({
    container: {
        flex: 1,
        width: "100%",
        backgroundColor: "rgba(24, 21, 20, 0.72)",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 20,
    },
    modalCard: {
        backgroundColor: colors.cream,
        borderRadius: 20,
        maxWidth: 320,
        width: "100%",
        maxHeight: 516,
        paddingHorizontal: 25,
        paddingVertical: 20,
        alignItems: "center",
        justifyContent: "center",
        gap: 15
    },
    title: {
        fontFamily: typography.playfairDisplaySemiBold,
        fontSize: 20,
        lineHeight: 22,
        color: colors.darkGreyMain,
    },
    itemsToggle: {
        width: '100%',
        height: 25,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,

    },
    togglePill: {
        height: "100%",
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.beige,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 10,
    },
    togglePillCompact: {
        width: 80,
    },
    togglePillFlexible: {
        flex: 1,
    },
    mainItemWrapper: {
        width: '100%',
    },
    inputWrapper: {
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
    },
    input: {
        borderRadius: 999,
        borderColor: colors.beige,
        borderWidth: 1,
        display: 'flex',
        justifyContent: 'flex-start',
        color: colors.darkGreyMain,
        fontFamily: typography.geologicaExtraLight,
        fontSize: 14,
        width: '100%',
        paddingHorizontal: 16,
    },
    inputError: {
        borderColor: colors.red,
        borderWidth: 2,
    },

    inputWithIcon: {
        paddingRight: 42,
    },

    buttonsContainer: {
        display: "flex",
        flexDirection: "row",
        gap: 12,
        alignItems: "center",
        justifyContent: "space-between",
    },
    cancelButton: {
        flex: 1,
        height: 36,
        borderRadius: 999,
        paddingHorizontal: 14,
        backgroundColor: colors.cream,
        borderColor: colors.beige,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center"
    },
    cancelButtonText: {
        color: colors.beige,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 16
    },
    saveButton: {
        flex: 1,
        height: 36,
        borderRadius: 999,
        paddingHorizontal: 14,
        backgroundColor: colors.beige,
        borderColor: colors.beige,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center"
    },
    saveButtonText: {
        color: colors.cream,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 16
    },
});