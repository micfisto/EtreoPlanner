import React from "react";
import {Pressable, ScrollView, StyleSheet, View, ViewStyle} from "react-native";
import {colors} from "../../../styles/global";
import {AGENDA_ICON_KEYS, AGENDA_ICON_MAP} from "../../../utils/agendaIcons";
import {AgendaPickerStyle as styles} from "../../../styles/screens/HomeScreen/AgendaPicker.styles";

export type AgendaPickerKind = "color" | "icon";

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
const ICON_GAP = 5;
const ICON_VISIBLE_ROWS = 4;
const ICON_PICKER_MAX_HEIGHT =
    ICON_CELL_SIZE * ICON_VISIBLE_ROWS + ICON_GAP * (ICON_VISIBLE_ROWS - 1);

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
                                    {backgroundColor: color},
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
            style={{}}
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
                            style={styles.iconCell}
                        >
                            <IconComponent
                                width={18}
                                height={18}
                                color={active ? colors.cream : colors.beige}
                            />
                        </Pressable>
                    );
                })}
            </View>
        </ScrollView>
    </View>
);
