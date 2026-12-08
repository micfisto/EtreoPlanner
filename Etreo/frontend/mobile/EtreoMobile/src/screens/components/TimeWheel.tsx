import React, { useEffect, useRef, useState } from "react";
import {
    NativeScrollEvent,
    NativeSyntheticEvent,
    Pressable,
    ScrollView,
    ScrollViewInstance,
    Text,
    View,
} from "react-native";
import { colors, typography } from "../../styles/global";

export const HOURS_VALUES = Array.from({ length: 24 }, (_, i) => i);
export const MINUTES_VALUES = Array.from({ length: 60 }, (_, i) => i);

const ITEM_HEIGHT = 36;
const VISIBLE_COUNT = 5;
const PAD_COUNT = Math.floor(VISIBLE_COUNT / 2);

export function formatDateTimeLabel(date: Date): string {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
}

export function formatShortDateTime(date: Date): string {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    return `${dd}.${mm} ${hh}:${min}`;
}

interface TimeWheelProps {
    values: number[];
    value: number;
    openKey: number;
    onChange: (next: number) => void;
}

export const TimeWheel: React.FC<TimeWheelProps> = ({
                                                        values,
                                                        value,
                                                        openKey,
                                                        onChange,
                                                    }) => {
    const listRef = useRef<ScrollViewInstance>(null);
    const isProgrammaticScroll = useRef(false);
    const unlockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const lastValueRef = useRef(value);

    const initialIndex = Math.max(0, values.indexOf(value));
    const [centeredIndex, setCenteredIndex] = useState<number>(initialIndex);

    const clampIndex = (rawIdx: number) =>
        Math.max(0, Math.min(values.length - 1, rawIdx));

    const getIndexFromOffset = (offsetY: number) =>
        clampIndex(Math.round(offsetY / ITEM_HEIGHT));

    const scheduleUnlock = (delay = 140) => {
        if (unlockTimer.current) {
            clearTimeout(unlockTimer.current);
        }
        unlockTimer.current = setTimeout(() => {
            isProgrammaticScroll.current = false;
        }, delay);
    };

    const scrollToIndex = (idx: number, animated: boolean) => {
        const safeIdx = clampIndex(idx);
        setCenteredIndex(safeIdx);
        isProgrammaticScroll.current = true;
        listRef.current?.scrollTo({
            y: safeIdx * ITEM_HEIGHT,
            animated,
        });
        scheduleUnlock(animated ? 220 : 80);
    };

    useEffect(() => {
        return () => {
            if (unlockTimer.current) {
                clearTimeout(unlockTimer.current);
            }
        };
    }, []);

    useEffect(() => {
        if (openKey === 0) return;
        const idx = clampIndex(values.indexOf(value));
        lastValueRef.current = values[idx];
        scrollToIndex(idx, false);
    }, [openKey]);

    useEffect(() => {
        if (value === lastValueRef.current) return;
        const idx = clampIndex(values.indexOf(value));
        lastValueRef.current = values[idx];
        if (!isProgrammaticScroll.current) {
            scrollToIndex(idx, false);
        }
    }, [value, values]);

    const commitIndex = (idx: number, animated = true) => {
        const safeIdx = clampIndex(idx);
        const nextVal = values[safeIdx];

        if (nextVal !== undefined && nextVal !== lastValueRef.current) {
            lastValueRef.current = nextVal;
            onChange(nextVal);
        }

        scrollToIndex(safeIdx, animated);
    };

    const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (isProgrammaticScroll.current) return;
        const idx = getIndexFromOffset(e.nativeEvent.contentOffset.y);
        setCenteredIndex((prev) => (prev === idx ? prev : idx));
    };

    const handleScrollEndDrag = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (isProgrammaticScroll.current) return;
        const velocityY = e.nativeEvent.velocity?.y ?? 0;
        if (Math.abs(velocityY) < 0.05) {
            commitIndex(getIndexFromOffset(e.nativeEvent.contentOffset.y));
        }
    };

    const handleMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (isProgrammaticScroll.current) return;
        commitIndex(getIndexFromOffset(e.nativeEvent.contentOffset.y));
    };

    return (
        <View
            style={{
                width: 54,
                height: ITEM_HEIGHT * VISIBLE_COUNT,
                overflow: "hidden",
                justifyContent: "center",
            }}
        >
            <View
                pointerEvents="none"
                style={{
                    position: "absolute",
                    top: ITEM_HEIGHT * PAD_COUNT,
                    left: 4,
                    right: 4,
                    height: ITEM_HEIGHT,
                    borderTopWidth: 1,
                    borderBottomWidth: 1,
                    borderColor: colors.beige,
                }}
            />

            <ScrollView
                ref={listRef}
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
                snapToInterval={ITEM_HEIGHT}
                decelerationRate="fast"
                scrollEventThrottle={16}
                contentContainerStyle={{
                    paddingVertical: ITEM_HEIGHT * PAD_COUNT,
                }}
                onScroll={handleScroll}
                onScrollEndDrag={handleScrollEndDrag}
                onMomentumScrollEnd={handleMomentumScrollEnd}
            >
                {values.map((item, idx) => {
                    const isActive = idx === centeredIndex;
                    return (
                        <Pressable
                            key={item}
                            onPress={() => commitIndex(idx, true)}
                            style={{
                                height: ITEM_HEIGHT,
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: isActive ? 17 : 13,
                                    fontFamily: typography.geologicaRegular,
                                    color: isActive ? colors.greyMain : colors.beige,
                                }}
                            >
                                {String(item).padStart(2, "0")}
                            </Text>
                        </Pressable>
                    );
                })}
            </ScrollView>
        </View>
    );
};