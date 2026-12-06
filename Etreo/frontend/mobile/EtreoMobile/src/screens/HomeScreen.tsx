import React, {useMemo, useState} from "react";
import {Lang} from "../i18n/i18n";
import {homeScreen} from "../i18n/HomeScreen.i18n";
import {
    KeyboardAvoidingView, View, Platform, Text, Animated,
} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {homeScreenStyle} from "../styles/screens/HomeScreen/HomeScreen.styles";
import {AgendaItem} from "../dto/AgendaItem";
import {PlannedTaskResponseDto} from "../dto/PlannedTask.dto";
import {buildDayAgenda, HighlightCardItem, isSameCalendarDay} from "../utils/agendaHelpers";
import {WeekHeader} from "./HomeScreenComponents/WeekHeader";
import {EmptyDayView} from "./HomeScreenComponents/EmptyDayView";
import ScrollView = Animated.ScrollView;
import {AddAgendaItemModal} from "./HomeScreenComponents/AddAgendaItemModal";

interface HomeScreenProps {
    lang?: Lang;
    agendaItems?: AgendaItem[];
    onOpenCalendar?: () => void;
    onToggleTaskComplete?: (task: PlannedTaskResponseDto) => void;
    onPressCreate?: () => void;
    onPressAssistant?: () => void;
    onPressItem?: (item: AgendaItem) => void;
}

const content = homeScreen;

function getPlansHeading(selectedDate: Date, lang: Lang): string {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (isSameCalendarDay(selectedDate, today))
        return `${content.whatPlansTitle[lang]}\n${content.whatPlansToday[lang]}`;

    if (isSameCalendarDay(selectedDate, tomorrow))
        return `${content.whatPlansTitle[lang]}\n${content.whatPlansTomorrow[lang]}`;

    if (isSameCalendarDay(selectedDate, yesterday))
        return `${content.yesterdayTitle[lang]}`;

    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfSelected = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate()
    );

    if (startOfSelected < startOfToday)
        return `${content.pastDayTitle[lang]}`;

    const daySuffix = content.whatPlansDay[selectedDate.getDay()][lang];
    return `${content.whatPlansTitle[lang]}\n${daySuffix}`;

}

export const HomeScreen: React.FC<HomeScreenProps> = ({
                                                   lang = 'ru',
                                                   agendaItems = [],
                                                   onOpenCalendar = () => {},
                                                   onToggleTaskComplete  = () => {},
                                                   onPressCreate  = () => {},
                                                   onPressAssistant  = () => {},
                                                   onPressItem = () => {}
                                               }) => {
    const styles = homeScreenStyle;

    const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

    const heading = useMemo(
        () => getPlansHeading(selectedDate, lang),
        [selectedDate, lang]
    );

    const {isEmpty, sliderItems, tasks} = useMemo(
        () => buildDayAgenda(agendaItems, selectedDate),
        [agendaItems, selectedDate]
    );

    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    return (
        <SafeAreaView style={styles.container}>
            <WeekHeader selectedDate={selectedDate}
                        onSelectedDate={setSelectedDate}
                        lang={lang}
                        onOpenCalendar={() => setIsCalendarOpen(true)}
            />

            {isEmpty ? (
                <EmptyDayView
                    onPressCreate={() => setIsCreateModalOpen(true)}
                    onPressAssistant={onPressAssistant}
                    lang={lang}
                />
            ) : (
                <View>
                    <ScrollView>
                    </ScrollView>
                </View>)}

            <AddAgendaItemModal
                visible={isCreateModalOpen}
                selectedDate={selectedDate}
                lang={lang}
                onClose={() => setIsCreateModalOpen(false)}/>
        </SafeAreaView>
    );

}