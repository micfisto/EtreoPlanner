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
        width: 320,
        paddingHorizontal: 20,
        paddingVertical: 25,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 15
    },
    title: {
        fontFamily: typography.playfairDisplaySemiBold,
        fontSize: 20,
        lineHeight: 24,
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
    cancelTaskButton: {
        width: '100%',
        height: 36,
        borderRadius: 999,
        paddingHorizontal: 14,
        backgroundColor: colors.beige,
        borderColor: colors.beige,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    cancelTaskButtonText: {
        color: colors.cream,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 16
    },

    itemProperties: {
        width: '100%',
        gap: 15,
    },
    status: {
        marginTop: -5,
        marginBottom: -5,
        color: colors.beige,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        lineHeight: 16,
        alignSelf: 'center'
    },
    inputWrapper: {
        width: '100%',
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
    titleFieldWrap: {
        width: '100%',
        position: 'relative',
    },
    pickerPanel: {
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        marginTop: 6,
        zIndex: 70,
        elevation: 70,
    },
    pickerBackdrop: {
        position: 'absolute',
        top: -1000,
        left: -1000,
        right: -1000,
        bottom: -1000,
        zIndex: 50,
        elevation: 50,
    },
    rowWrapper: {
        maxWidth: 320,
        width: '100%',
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

    dateWrapper: {
        maxWidth: 320,
        width: '100%',
        gap: 20,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: "center",
    },

    inputDateWrapper: {
        justifyContent: 'center',
        flexDirection: 'column',
    },

    dateText: {
        fontFamily: typography.geologicaRegular,
        textTransform: 'uppercase',
        color: colors.greyMain,
    },

    inputWrapperMultiline: {
        maxWidth: 320,
        width: '100%',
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
        width: 36,
        height: 18,
        borderRadius: 999,
        padding: 2,
        justifyContent: "center",
        backgroundColor: colors.beige,
    },
    switchTrackActive: {
        backgroundColor: colors.greyMain,
    },
    switchThumb: {
        width: 14,
        height: 14,
        borderRadius: 999,
        backgroundColor: colors.cream,
    },
    switchThumbActive: {
        alignSelf: "flex-end",
    },
});