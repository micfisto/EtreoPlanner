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
        color: colors.greyMain,
    },
    itemsToggle: {
        width: '100%',
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 5,

    },
    togglePill: {
        paddingVertical: 5,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.beige,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 7,
    },
    togglePillText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 12,
    },
    mainItemWrapper: {
        width: '100%',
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
        borderColor: colors.lightGreyMain,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center"
    },
    cancelButtonText: {
        color: colors.lightGreyMain,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 16
    },
    saveButton: {
        flex: 1,
        height: 36,
        borderRadius: 999,
        paddingHorizontal: 14,
        backgroundColor: colors.orange,
        borderColor: colors.orange,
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

    itemProperties: {
        maxWidth: 320,
        width: '100%',
        gap: 15
    },
    status: {
        color: colors.beige,
        fontFamily: typography.geologicaRegular,
        fontSize: 10,
        lineHeight: 12
    },
    inputWrapper: {
        display: 'flex',
        flexDirection: 'row',
        position: 'relative',
        justifyContent: 'space-between',
        alignItems: "center",
        gap: 5,
        borderRadius: 999,
        borderColor: colors.beige,
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 8
    },
    input: {
        flex: 1,
        color: colors.greyMain,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        paddingVertical: 0
    },
    inputError: {
        borderColor: colors.red,
        borderWidth: 2,
    },
    itemColor: {
        height: 14,
        width: 14,
        borderRadius: 999,
        backgroundColor: colors.beige,
    },
    iconsWrapper: {
        gap: 10,
        maxWidth: 40,
        maxHeight: 14,
        height: "100%",
        width: '100%',
        display: 'flex',
        flexDirection: 'row'
    },
    rowWrapper: {
        gap: 5,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: "center",
    },
    rowText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        color: colors.greyMain
    },

    inputWrapperMultiline: {
        borderRadius: 10,
        minHeight: 38,
        maxHeight: 110,
        paddingVertical: 8,
        alignItems: "flex-start",
    },
    inputMultiline: {
        textAlignVertical: "top",
        paddingTop: 0,
        paddingBottom: 0,
    },
    priorityBox: {
        borderWidth: 1,
        borderColor: colors.beige,
        borderRadius: 16,
        padding: 12,
        gap: 10,
    },
    priorityOptionRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    radioOuter: {
        width: 18,
        height: 18,
        borderRadius: 999,
        borderWidth: 1.5,
        borderColor: colors.beige,
        alignItems: "center",
        justifyContent: "center",
    },
    radioOuterActive: {
        borderColor: colors.greyMain,
    },
    radioInner: {
        width: 9,
        height: 9,
        borderRadius: 999,
        backgroundColor: colors.greyMain,
    },
    priorityDot: {
        width: 8,
        height: 8,
        borderRadius: 999,
    },
    switchTrack: {
        width: 40,
        height: 22,
        borderRadius: 999,
        padding: 2,
        justifyContent: "center",
        backgroundColor: colors.beige,
    },
    switchTrackActive: {
        backgroundColor: colors.greyMain,
    },
    switchThumb: {
        width: 18,
        height: 18,
        borderRadius: 999,
        backgroundColor: colors.cream,
    },
    switchThumbActive: {
        alignSelf: "flex-end",
    },
});