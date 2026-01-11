import React, { useCallback, useMemo, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const BottomsheetTest = () => {
    // ref
    const bottomSheetRef = useRef<BottomSheet>(null);

    // variables
    //const snapPoints = useMemo(() => ['25%', '90%'], []);

    // callbacks
    const handleSheetChanges = useCallback((index: number) => {
        console.log('handleSheetChanges', index);
    }, []);

    // renders
    return (
        <GestureHandlerRootView style={styles.container}>
            <View style={styles.contentContainer}>
                <Text>Main Screen Content</Text>
            </View>
            
            <BottomSheet
                ref={bottomSheetRef}
                index={0}
                snapPoints={['25%', '90%']}
                onChange={handleSheetChanges}
                animateOnMount={true}
                enablePanDownToClose={true}
            >
                <BottomSheetView style={styles.contentContainer}>
                    <Text style={styles.sheetText}>Awesome Bottom Sheet 🎉</Text>
                </BottomSheetView>
            </BottomSheet>
        </GestureHandlerRootView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'grey',
    },
    contentContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sheetText: {
        fontSize: 18,
        fontWeight: 'bold',
    }
});

export default BottomsheetTest;