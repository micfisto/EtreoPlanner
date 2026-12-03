import {
    StyleSheet,
    Text,
    View,
} from 'react-native';
import React from "react";
import {colors, typography} from "../../../styles/theme";

export const FieldErrorTooltip: React.FC<{ message?: string }> = ({message}) => {
    if (!message) return null;

    return (
        <View style={tooltipStyles.wrapper} pointerEvents="none">
            <View style={tooltipStyles.arrow}/>
            <View style={tooltipStyles.bubble}>
                <View style={tooltipStyles.badge}>
                    <Text style={tooltipStyles.badgeText}>!</Text>
                </View>
                <Text style={tooltipStyles.text}>{message}</Text>
            </View>
        </View>
    );
};

const tooltipStyles = StyleSheet.create({
    wrapper: {
        alignSelf: 'center',
        position: 'absolute',
        zIndex: 30,
        elevation: 8,
        alignItems: 'center',
        top: '100%',
        marginTop: 2
    },
    arrow: {
        width: 10,
        height: 10,
        backgroundColor: colors.lightGreyMain,
        transform: [{rotate: '45deg'}],
        borderTopWidth: 1,
        borderLeftWidth: 1,
        marginBottom: -5
    },
    bubble: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.lightGreyMain,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
        gap: 8,
        maxWidth: 240,
    },
    badge: {
        width: 18,
        height: 18,
        borderRadius: 4,
        backgroundColor: colors.orange,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeText: {
        color: colors.cream,
        fontSize: 12,
        fontFamily: typography.geologicaRegular,
        lineHeight: 14,
    },
    text: {
        color: colors.cream,
        fontFamily: typography.geologicaRegular,
        fontSize: 12,
        flexShrink: 1,
    },
});