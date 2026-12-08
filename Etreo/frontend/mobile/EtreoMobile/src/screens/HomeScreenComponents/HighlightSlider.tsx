import React from "react";
import {
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";
import { AgendaItem } from "../../dto/AgendaItem";
import { Lang } from "../../i18n/i18n";
import { colors } from "../../styles/global";
import {
    formatDuration,
    formatTimeHHMM,
    HighlightCardItem,
    parseTimeSpanToMinutes,
} from "../../utils/agendaHelpers";
import { homeScreen as content } from "../../i18n/HomeScreen.i18n";
import { HighlightSliderStyles as styles } from "../../styles/screens/HomeScreen/HighlightSlider.styles";

const CARD_WIDTH = 320;
const SIDE_PADDING = 20;
const CARD_GAP = 10;
const SNAP_INTERVAL = CARD_WIDTH + CARD_GAP;

interface HighlightSliderProps {
    items: HighlightCardItem[];
    lang: Lang;
    onSelectItem: (item: AgendaItem) => void;
}

function getCardMeta(entry: HighlightCardItem, lang: Lang) {
    if (entry.kind === "Event") {
        const startTime = formatTimeHHMM(entry.data.startAt, lang);
        let durationMin = parseTimeSpanToMinutes(entry.data.duration);

        if ((durationMin === null || durationMin <= 0) && entry.data.endAt) {
            const diff = Math.round(
                (new Date(entry.data.endAt).getTime() -
                    new Date(entry.data.startAt).getTime()) /
                60_000
            );
            if (diff > 0) durationMin = diff;
        }

        const durationText = formatDuration(durationMin, lang);
        const timeValue = durationText
            ? `${startTime} (${durationText})`
            : startTime;

        return {
            title: entry.data.title,
            description: entry.data.description,
            timeValue,
            locationValue: entry.data.location,
            accentColor: entry.data.colorCode || colors.cream,
        };
    }

    const timeValue = entry.data.deadline
        ? formatTimeHHMM(entry.data.deadline, lang)
        : null;
    const durationMin = parseTimeSpanToMinutes(entry.data.estimatedDuration);
    const durationText = formatDuration(durationMin, lang);
    const formattedTime =
        timeValue && durationText
            ? `${timeValue} (${durationText})`
            : timeValue || durationText || null;

    return {
        title: entry.data.title,
        description: entry.data.description,
        timeValue: formattedTime,
        locationValue: null,
        accentColor: entry.data.colorCode || colors.cream,
    };
}

export const HighlightSlider: React.FC<HighlightSliderProps> = ({
                                                                    items,
                                                                    lang,
                                                                    onSelectItem,
                                                                }) => {
    if (!items.length) return null;

    return (
        <View style={styles.wrapper}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                snapToInterval={SNAP_INTERVAL}
                snapToAlignment="start"
                disableIntervalMomentum
                contentContainerStyle={{
                    paddingHorizontal: SIDE_PADDING,
                    gap: CARD_GAP,
                }}
            >
                {items.map((entry) => {
                    const meta = getCardMeta(entry, lang);

                    return (
                        <Pressable
                            key={`${entry.kind}-${entry.data.id}`}
                            onPress={() => onSelectItem(entry)}
                            style={[
                                styles.card,
                                {
                                    width: CARD_WIDTH,
                                    backgroundColor: meta.accentColor,
                                },
                            ]}
                        >
                            <View style={styles.topRow}>
                                <Text
                                    numberOfLines={1}
                                    style={styles.cardTitle}
                                >
                                    {meta.title}
                                </Text>
                                <View style={styles.badgeCircle} />
                            </View>

                            {!!meta.description && (
                                <Text
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                    style={styles.description}
                                >
                                    {meta.description}
                                </Text>
                            )}

                            <View style={styles.metaBlock}>
                                {!!meta.timeValue && (
                                    <Text style={styles.metaLine} numberOfLines={1}>
                                        <Text style={styles.metaBold}>{content.timeLabel[lang]}: </Text>
                                        {meta.timeValue}
                                    </Text>
                                )}

                                {!!meta.locationValue && (
                                    <Text style={styles.metaLine} numberOfLines={1}>
                                        <Text style={styles.metaBold}>{content.placeLabel[lang]}: </Text>
                                        {meta.locationValue}
                                    </Text>
                                )}
                            </View>
                        </Pressable>
                    );
                })}
            </ScrollView>
        </View>
    );
};