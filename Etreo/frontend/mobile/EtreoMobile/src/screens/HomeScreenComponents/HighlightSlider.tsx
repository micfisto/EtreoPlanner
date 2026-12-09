import React, {useMemo} from "react";
import {
    Pressable,
    ScrollView,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import {AgendaItem} from "../../dto/AgendaItem";
import {Lang} from "../../i18n/i18n";
import {colors} from "../../styles/global";
import {
    formatTimeRangeWithDuration,
    HighlightCardItem,
    parseTimeSpanToMinutes,
} from "../../utils/agendaHelpers";
import {resolveAgendaIcon} from "../../utils/agendaIcons";
import {AgendaItemModal} from "../../i18n/AgendaItemModal.i18n";
import {homeScreen as content} from "../../i18n/HomeScreen.i18n";
import {HighlightSliderStyles as styles} from "../../styles/screens/HomeScreen/HighlightSlider.styles";

interface HighlightSliderProps {
    items: HighlightCardItem[];
    lang: Lang;
    onSelectItem: (item: AgendaItem) => void;
}

function getCardMeta(entry: HighlightCardItem, lang: Lang) {
    if (entry.kind === "Event") {
        const isAllDay =
            Boolean((entry.data as { isAllDay?: boolean }).isAllDay) || !entry.data.endAt;

        const durationMin = parseTimeSpanToMinutes(entry.data.duration);
        const timeValue = isAllDay
            ? AgendaItemModal.fields.allDay[lang]
            : formatTimeRangeWithDuration(
                entry.data.startAt,
                durationMin,
                entry.data.endAt,
                lang
            );

        return {
            title: entry.data.title ?? "",
            description: entry.data.description ?? "",
            timeValue,
            locationValue: entry.data.location ?? "",
            accentColor: entry.data.colorCode || colors.cream,
            Icon: resolveAgendaIcon(entry.data.iconCode, "Event"),
        };
    }

    const task = entry.data;
    const durationMin = parseTimeSpanToMinutes(task.estimatedDuration);
    const timeValue = task.startAt
        ? formatTimeRangeWithDuration(task.startAt, durationMin, null, lang)
        : null;

    return {
        title: task.title ?? "",
        description: task.description ?? "",
        timeValue,
        locationValue: null,
        accentColor: task.colorCode || colors.cream,
        Icon: resolveAgendaIcon(task.iconCode, "Task"),
    };
}

export const HighlightSlider: React.FC<HighlightSliderProps> = ({
                                                                    items,
                                                                    lang,
                                                                    onSelectItem,
                                                                }) => {
    const {width: screenWidth} = useWindowDimensions();
    const CARD_GAP = 10;
    const EDGE_PADDING = 20;
    const CARD_WIDTH = Math.min(screenWidth - EDGE_PADDING*2, 360);
    const STEP = CARD_WIDTH + CARD_GAP;
    const sidePadding = useMemo(() => {
        if (items.length <= 1) {
            return Math.max(EDGE_PADDING, (screenWidth - CARD_WIDTH) / 2);
        }
        return EDGE_PADDING;
    }, [items.length, screenWidth]);

    const snapOffsets = useMemo(() => {
        if (items.length <= 1) return undefined;
        const centeredOffset = Math.max(0, (screenWidth - CARD_WIDTH) / 2 - EDGE_PADDING);
        return items.map((_, index) => Math.max(0, index * STEP - centeredOffset));
    }, [items, screenWidth]);

    if (!items.length) return null;

    return (
        <View style={styles.wrapper}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                snapToOffsets={snapOffsets}
                snapToAlignment="center"
                disableIntervalMomentum
                contentContainerStyle={{
                    paddingHorizontal: sidePadding,
                    gap: CARD_GAP,
                }}
            >
                {items.map((entry) => {
                    const meta = getCardMeta(entry, lang);
                    const IconComponent = meta.Icon;

                    return (
                        <Pressable
                            key={`${entry.kind}-${entry.data.id}`}
                            onPress={() => onSelectItem(entry)}
                            style={[
                                styles.card,
                                {width: CARD_WIDTH, backgroundColor: meta.accentColor},
                            ]}
                        >
                            <View style={styles.topRow}>
                                <Text numberOfLines={1} style={styles.cardTitle}>
                                    {meta.title}
                                </Text>
                                <View>
                                    <IconComponent width={16} height={16} color={colors.darkGreyMain}/>
                                </View>
                            </View>

                            {Boolean(meta.description?.trim()) && (
                                <Text numberOfLines={2} ellipsizeMode="tail" style={styles.description}>
                                    {meta.description}
                                </Text>
                            )}

                            <View style={styles.metaBlock}>
                                {!!meta.timeValue && (
                                    <Text style={styles.metaLine} numberOfLines={1}>
                                        <Text style={styles.metaBold}>{content.timeLabel[lang]}: </Text>
                                        <Text style={{textTransform: "lowercase"}}>{meta.timeValue}</Text>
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
