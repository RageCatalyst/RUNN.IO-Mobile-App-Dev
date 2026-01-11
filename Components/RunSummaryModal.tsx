import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Polygon, PROVIDER_GOOGLE } from 'react-native-maps';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { saveTerritory, getCurrentUser } from '../Services/DatabaseService';
import getDistance from 'geolib/es/getPreciseDistance';

interface RunData {
    area: number;
    distance: number;
    time: number;
    path: { latitude: number; longitude: number }[];
}

interface RunSummaryModalProps {
    visible: boolean;
    onClose: () => void;
    runData: RunData | null;
}

export default function RunSummaryModal({ visible, onClose, runData }: RunSummaryModalProps) {
    const mapRef = useRef<MapView>(null);
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const handleDiscard = () => {
        Alert.alert(
            "Discard Run?",
            "Are you sure you want to discard this run? This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Discard", 
                    style: "destructive", 
                    onPress: () => {
                        onClose();
                        navigation.navigate('Main');
                    }
                }
            ]
        );
    };

    const handleSave = async () => {
        if (!runData) return;

        try {
            const user = getCurrentUser();
            if (!user) {
                Alert.alert("Error", "User not found. Cannot save run.");
                return;
            }

            if (runData.path.length < 3) {
                Alert.alert("Error", "Not enough points to save a territory.");
                return;
            }

            // polygon is closed (start and end points within 50m)
            const startPoint = runData.path[0];
            const endPoint = runData.path[runData.path.length - 1];
            const distance = getDistance(startPoint, endPoint);

            if (distance > 50) {
                Alert.alert(
                    "Loop Not Closed",
                    `Your start and end points are ${distance}m apart. You must return to within 50m of your starting point to capture territory.`
                );
                return;
            }

            await saveTerritory(user.id, runData.path, runData.area, runData.distance, runData.time);
            
            Alert.alert(
                "Run Saved!",
                "Your territory has been claimed.",
                [
                    { 
                        text: "OK", 
                        onPress: () => {
                            onClose();
                            navigation.navigate('Main');
                        }
                    }
                ]
            );
        } catch (error) {
            console.error("Error saving run:", error);
            Alert.alert("Error", "Failed to save run. Please try again.");
        }
    };

    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        const centiseconds = Math.floor((ms % 1000) / 10);
        const pad = (n: number) => n.toString().padStart(2, '0');
        return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
            <SafeAreaView style={styles.modalContainer}>
                <Text style={styles.modalTitle}>Territory Captured!</Text>
                
                {runData && (
                    <>
                        <View style={styles.modalMapContainer}>
                            <MapView
                                ref={mapRef}
                                provider={PROVIDER_GOOGLE}
                                style={styles.modalMap}
                                initialRegion={{
                                    latitude: runData.path[0]?.latitude || 0,
                                    longitude: runData.path[0]?.longitude || 0,
                                    latitudeDelta: 0.005,
                                    longitudeDelta: 0.005,
                                }}
                                onMapReady={() => {
                                    if (runData.path.length > 0) {
                                        mapRef.current?.fitToCoordinates(runData.path, {
                                            edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                                            animated: true,
                                        });
                                    }
                                }}
                            >
                                <Polygon
                                    coordinates={runData.path}
                                    fillColor="rgba(224, 144, 64, 0.5)"
                                    strokeColor="rgba(224, 144, 64, 1)"
                                    strokeWidth={2}
                                />
                            </MapView>
                        </View>

                        <View style={styles.modalStatsContainer}>
                            <View style={styles.modalStatItem}>
                                <Text style={styles.modalStatValue}>{runData.area.toLocaleString()} m²</Text>
                                <Text style={styles.modalStatLabel}>Area Captured</Text>
                            </View>
                            <View style={styles.modalStatRow}>
                                <View style={styles.modalStatItem}>
                                    <Text style={styles.modalStatValue}>{formatTime(runData.time)}</Text>
                                    <Text style={styles.modalStatLabel}>Time</Text>
                                </View>
                                <View style={styles.modalStatItem}>
                                    <Text style={styles.modalStatValue}>{runData.distance.toFixed(2)} m</Text>
                                    <Text style={styles.modalStatLabel}>Distance</Text>
                                </View>
                            </View>
                        </View>
                    </>
                )}

                <View style={styles.buttonContainer}>
                    <TouchableOpacity style={[styles.actionButton, styles.discardButton]} onPress={handleDiscard}>
                        <Text style={styles.discardButtonText}>Discard</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionButton, styles.saveButton]} onPress={handleSave}>
                        <Text style={styles.saveButtonText}>Save Run</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        padding: 20,
    },
    modalTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#333',
    },
    modalMapContainer: {
        width: '100%',
        height: 300,
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 30,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    modalMap: {
        width: '100%',
        height: '100%',
    },
    modalStatsContainer: {
        width: '100%',
        marginBottom: 30,
    },
    modalStatRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 20,
    },
    modalStatItem: {
        alignItems: 'center',
    },
    modalStatValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
    },
    modalStatLabel: {
        fontSize: 14,
        color: '#666',
        marginTop: 5,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 'auto',
        marginBottom: 20,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 15,
        borderRadius: 30,
        alignItems: 'center',
        marginHorizontal: 10,
    },
    discardButton: {
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#FF5252',
    },
    saveButton: {
        backgroundColor: '#000',
    },
    discardButtonText: {
        color: '#FF5252',
        fontSize: 18,
        fontWeight: 'bold',
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
