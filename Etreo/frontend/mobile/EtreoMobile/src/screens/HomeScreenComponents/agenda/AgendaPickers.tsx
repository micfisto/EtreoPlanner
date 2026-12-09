import React from "react";
import { Pressable, ScrollView, StyleSheet, View, ViewStyle } from "react-native";
import { colors } from "../../../styles/global";
import { AGENDA_ICON_KEYS, AGENDA_ICON_MAP } from "../../../utils/agendaIcons";

export type AgendaPickerKind = "color" | "icon";

// 7 columns x 2 rows, filled BY COLUMNS (top/bottom pairs per column)
export const AGENDA_COLOR_COLUMNS: string[][] = [
    [colors.beige, colors.lightGreyMain],
    [colors.lightYellow, colors.yellow],
    [colors.lightOrange, colors.orange],
    [colors.lightBlue, colors.blue],
    [colors.lightGreen, colors.green],
    [colors.lightRed, colors.red],
    [colors.lightViolet, colors.violet],
];

const SWATCH_SIZE = 26;
const ICON_CELL_SIZE = 44;
const ICON_GAP = 8;
const ICON_VISIBLE_ROWS = 4;
const ICON_PICKER_MAX_HEIGHT =
    ICON_CELL_SIZE * ICON_VISIBLE_ROWS + ICON_GAP * (ICON_VISIBLE_ROWS - 1);

const styles = StyleSheet.create({
    panel: {
        backgroundColor: colors.cream,
        borderWidth: 1,
        borderColor: colors.beige,
        borderRadius: 16,
        padding: 12,
    },
    colorGridRow: {
        flexDirection: "row",
        gap: 10,
    },
    colorColumn: {
        flexDirection: "column",
        gap: 8,
    },
    swatch: {
        width: SWATCH_SIZE,
        height: SWATCH_SIZE,
        borderRadius: 999,
        borderWidth: 2,
        borderColor: "transparent",
    },
    swatchActive: {
        borderColor: colors.greyMain,
    },
    iconScroll: {
        maxHeight: ICON_PICKER_MAX_HEIGHT,
    },
    iconGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: ICON_GAP,
    },
    iconCell: {
        width: ICON_CELL_SIZE,
        height: ICON_CELL_SIZE,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "transparent",
        alignItems: "center",
        justifyContent: "center",
    },
    iconCellActive: {
        borderColor: colors.beige,
        backgroundColor: colors.lightYellow,
    },
});

export interface ColorPickerPanelProps {
    value: string | null;
    onSelect: (color: string) => void;
    style?: ViewStyle;
}

export const ColorPickerPanel: React.FC<ColorPickerPanelProps> = ({
    value,
    onSelect,
    style,
}) => (
    <View style={[styles.panel, style]}>
        <View style={styles.colorGridRow}>
            {AGENDA_COLOR_COLUMNS.map((column, columnIndex) => (
                <View key={columnIndex} style={styles.colorColumn}>
                    {column.map((color) => {
                        const active = value === color;
                        return (
                            <Pressable
                                key={color}
                                accessibilityRole="button"
                                onPress={() => onSelect(color)}
                                style={[
                                    styles.swatch,
                                    { backgroundColor: color },
                                    active && styles.swatchActive,
                                ]}
                            />
                        );
                    })}
                </View>
            ))}
        </View>
    </View>
);

export interface IconPickerPanelProps {
    value: string | null;
    onSelect: (iconCode: string) => void;
    style?: ViewStyle;
}

export const IconPickerPanel: React.FC<IconPickerPanelProps> = ({
    value,
    onSelect,
    style,
}) => (
    <View style={[styles.panel, style]}>
        <ScrollView
            style={styles.iconScroll}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
        >
            <View style={styles.iconGrid}>
                {AGENDA_ICON_KEYS.map((iconCode) => {
                    const IconComponent = AGENDA_ICON_MAP[iconCode];
                    if (!IconComponent) return null;
                    const active = value === iconCode;
                    return (
                        <Pressable
                            key={iconCode}
                            accessibilityRole="button"
                            onPress={() => onSelect(iconCode)}
                            style={[styles.iconCell, active && styles.iconCellActive]}
                        >
                            <IconComponent
                                width={20}
                                height={20}
                                color={active ? colors.greyMain : colors.beige}
                            />
                        </Pressable>
                    );
                })}
            </View>
        </ScrollView>
    </View>
);
