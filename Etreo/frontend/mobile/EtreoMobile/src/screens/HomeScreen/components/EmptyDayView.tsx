import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {homeScreen} from '../../../i18n/HomeScreen.i18n';
import {Lang} from "../../../i18n/i18n";
import {EmptyDayViewStyles} from "../../../styles/screens/HomeScreen/EmptyDayView.styles";

interface EmptyDayViewProps {
    onPressCreate: () => void;
    onPressAssistant: () => void;
    lang?: Lang;
}

export const EmptyDayView: React.FC<EmptyDayViewProps> = ({
                                                              onPressCreate,
                                                              onPressAssistant,
                                                              lang = 'ru',
                                                          }) => {
    const styles = EmptyDayViewStyles;
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{homeScreen.emptyDayPlansTitle[lang]}</Text>

            <Pressable style={styles.primaryButton} onPress={onPressCreate}>
                <Text style={styles.buttonText}>
                    {lang === 'ru' ? 'Знаю, что добавить' : 'I know what to add'}
                </Text>
            </Pressable>

            <Text style={styles.orText}>{lang === 'ru' ? 'или' : 'or'}</Text>

            <Pressable style={styles.secondaryButton} onPress={onPressAssistant}>
                <Text style={styles.buttonText}>
                    {lang === 'ru' ? 'Помощь ассистента' : 'Assistant help'}
                </Text>
            </Pressable>
        </View>
    );
};