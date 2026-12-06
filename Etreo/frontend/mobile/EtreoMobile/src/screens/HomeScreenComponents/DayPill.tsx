import React, { useEffect, useRef } from "react";
import { Animated, Pressable, StyleProp, ViewStyle } from "react-native";
import { colors } from "../../styles/global";
import { weekHeaderStyles } from "../../styles/screens/HomeScreen/WeekHeader.styles";

interface DayPillProps {
    weekdayLabel: string;
    dayNumber: string;
    isSelected: boolean;
    pillWidth?: number;
    onPress: () => void;
}

export const DayPill: React.FC<DayPillProps> = ({
                                                    weekdayLabel,
                                                    dayNumber,
                                                    isSelected,
                                                    pillWidth,
                                                    onPress,
                                                }) => {
    const styles = weekHeaderStyles;
    const progress = useRef(new Animated.Value(isSelected ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(progress, {
            toValue: isSelected ? 1 : 0,
            duration: 220,
            useNativeDriver: false,
        }).start();
    }, [isSelected, progress]);

    const backgroundColor = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [colors.darkGreyMain, colors.cream],
    });

    const textColor = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [colors.cream, colors.darkGreyMain],
    });

    const widthStyle: StyleProp<ViewStyle> = pillWidth
        ? { flex: 0, width: pillWidth }
        : { flex: 1 };

    return (
        <Animated.View
            style={[
                styles.dayPill,
                widthStyle,
                {
                    backgroundColor,
                    overflow: "hidden",
                },
            ]}
        >
            <Pressable
                onPress={onPress}
                style={{
                    width: "100%",
                    height: "100%",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                }}
            >
                <Animated.Text style={[styles.weekdayText, { color: textColor }]}>
                    {weekdayLabel}
                </Animated.Text>
                <Animated.Text style={[styles.dayNumberText, { color: textColor }]}>
                    {dayNumber}
                </Animated.Text>
            </Pressable>
        </Animated.View>
    );
};