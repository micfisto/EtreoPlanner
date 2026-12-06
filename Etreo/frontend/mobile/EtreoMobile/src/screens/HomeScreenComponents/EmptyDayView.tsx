import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {homeScreen} from '../../i18n/HomeScreen.i18n';
import {Lang} from "../../i18n/i18n";
import {EmptyDayViewStyles} from "../../styles/screens/HomeScreen/EmptyDayView.styles";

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
    const content = homeScreen;
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{homeScreen.emptyDayPlansTitle[lang]}</Text>

           <View style={styles.buttonsContainer}>
               <Pressable style={styles.primaryButton} onPress={onPressCreate}>
                   <Text style={styles.buttonText}>
                       {content.emptyDayPrimaryButton[lang]}
                   </Text>
               </Pressable>

               <Text style={styles.orText}>
                   {content.emptyDayOrText[lang]}
               </Text>

               <Pressable style={styles.secondaryButton} onPress={onPressAssistant}>
                   <Text style={styles.buttonText}>
                       {content.emptyDayAssistantButton[lang]}
                   </Text>
               </Pressable>
           </View>
        </View>
    );
};