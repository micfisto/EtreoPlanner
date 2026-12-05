import { StyleSheet } from 'react-native';

export const EmptyDayViewStyles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
    },
    title: {
        color: '#F5E6D8',
        fontSize: 28,
        lineHeight: 36,
        textAlign: 'center',
        marginBottom: 32,
    },
    primaryButton: {
        width: '100%',
        backgroundColor: '#F37021',
        paddingVertical: 15,
        borderRadius: 28,
        alignItems: 'center',
    },
    secondaryButton: {
        width: '100%',
        backgroundColor: '#5B7DB1',
        paddingVertical: 15,
        borderRadius: 28,
        alignItems: 'center',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '600',
    },
    orText: {
        color: '#C7B6AC',
        fontSize: 13,
        marginVertical: 12,
    },
});