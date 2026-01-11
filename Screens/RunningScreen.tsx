import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import * as Location from 'expo-location';
import getDistance from 'geolib/es/getPreciseDistance';
import getAreaOfPolygon from 'geolib/es/getAreaOfPolygon';
import AdjustableMap from '../Components/AdjustableMap';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { getCurrentUser } from '../Services/DatabaseService';
import RunSummaryModal from '../Components/RunSummaryModal';

export default function RunningScreen() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    // State
    const [startTime] = useState(Date.now());
    const [elapsedTime, setElapsedTime] = useState(0);
    const [heartRate, setHeartRate] = useState(94);
    const [runPath, setRunPath] = useState<{ latitude: number; longitude: number }[]>([]);
    const [distance, setDistance] = useState(0);
    const [showSummary, setShowSummary] = useState(false);
    const [runData, setRunData] = useState<{ area: number; distance: number; time: number; path: any[] } | null>(null);

    // Bottom Sheet Ref
    const bottomSheetRef = useRef<BottomSheet>(null);
    const snapPoints = useMemo(() => ['15%', '95%'], []);

    // Effects
    useEffect(() => {
        const interval = setInterval(() => setElapsedTime(Date.now() - startTime), 30);
        return () => clearInterval(interval);
    }, [startTime]);

    useEffect(() => {
        const interval = setInterval(() => {
            setHeartRate(prev => Math.max(60, Math.min(200, prev + (Math.floor(Math.random() * 11) - 5))));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    // Location subscriptio
    useEffect(() => {
        let subscription: Location.LocationSubscription | null = null;

        const startTracking = async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                console.warn('Permission to access location was denied');
                return;
            }

            subscription = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.High,
                    timeInterval: 1000, // Update every second
                    distanceInterval: 5, // Update every 5 meters
                },
                (location) => {
                    setRunPath((prevPath) => [
                        ...prevPath,
                        {
                            latitude: location.coords.latitude,
                            longitude: location.coords.longitude,
                        },
                    ]);
				console.log('Location updated:', location.coords.latitude, location.coords.longitude);
                }
            );
        };

        startTracking();

        return () => {
            if (subscription) {
                subscription.remove();
            }
        };
    }, []);

	// Callbacks
	const handleSheetChanges = useCallback((index: number) => {
			console.log('handleSheetChanges', index);
	}, []);

    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        const centiseconds = Math.floor((ms % 1000) / 10);
        const pad = (n: number) => n.toString().padStart(2, '0');
        return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
    };

    const formatSimpleTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const pad = (n: number) => n.toString().padStart(2, '0');
        return `${pad(minutes)}:${pad(seconds)}`;
    };

    const cumulativeDistance = useCallback(() => {
        let totalDistance = 0;
        for (let i = 1; i < runPath.length; i++) {
            const sectionDistance = getDistance(runPath[i - 1], runPath[i]);
            totalDistance += sectionDistance;
        }
        setDistance(totalDistance);
        return totalDistance;
    }, [runPath]);

    useEffect(() => {
        cumulativeDistance();
    }, [cumulativeDistance]);

    return (
        <SafeAreaView style={styles.container}>
            {/* Main Content (Behind Sheet) */}
            <View style={styles.statsContainer}>
                <View style={styles.statSection}>
                    <Text style={styles.timerText}>{formatTime(elapsedTime)}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statSection}>
                    <Text style={styles.paceText}>10:32</Text>
                    <Text style={styles.labelText}>Pace (/m)</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statSection}>
                    <View style={styles.heartContainer}>
                        <Ionicons name="heart" size={120} color="#D66" />
                        <View style={styles.heartTextContainer}>
                            <Text style={styles.heartRateValue}>{heartRate}</Text>
                        </View>
                    </View>
                    <Text style={styles.labelText}>BPM</Text>
                </View>
            </View>

            <BottomSheet
                ref={bottomSheetRef}
                index={0}
                snapPoints={snapPoints}
                enablePanDownToClose={false}
				enableDynamicSizing={false}
                backgroundStyle={styles.bottomSheetBackground}
                handleIndicatorStyle={styles.handleIndicator}
                style={styles.bottomSheet}
            >
                <BottomSheetView style={styles.sheetContent}>
                     {/* Controls */}
                    <View style={styles.controlsRow}>
                        <View style={styles.miniStat}>
                            <Text style={styles.controlStatValue}>{formatSimpleTime(elapsedTime)}</Text>
                            <Text style={styles.controlStatLabel}>Minutes</Text>
                        </View>
                        <TouchableOpacity style={styles.pauseButton} onPress={() => { 
                            const totalDist = cumulativeDistance(); 
                            const area = runPath.length > 2 ? getAreaOfPolygon(runPath) : 0;
                            setRunData({
                                area,
                                distance: totalDist,
                                time: elapsedTime,
                                path: [...runPath]
                            });
                            setShowSummary(true);
                        }}>
                            <Ionicons name="stop" size={40} color="#fff" />
                        </TouchableOpacity>
                        <View style={styles.miniStat}>
                            <Text style={styles.controlStatValue}>{(distance/1000).toFixed(1)}</Text>
                            <Text style={styles.controlStatLabel}>km</Text>
                        </View>
                    </View>

                    {/* Map */}
                    <View style={styles.mapContainer}>
                        <AdjustableMap 
                            style={styles.map} 
                            interactive={false} 
                            showUserLocation={true}
                            runPath={runPath}
                        />
                    </View>

                    {/* Territory */}
                    <View style={styles.territorySection}>
                        <Text style={styles.territoryTitle}>Total Territory Taken</Text>
                        <View style={styles.territoryContent}>
                            <View style={styles.territoryBadge}>
                                <Ionicons name="caret-up" size={24} color="#fff" />
                            </View>
                            <Text style={styles.territoryPercentage}>+32%</Text>
                            <View style={styles.territoryVisuals}>
                                <View style={[styles.block, { backgroundColor: 'rgba(170, 204, 153, 0.6)', width: 50, height: 35 }]} />
                                <View style={[styles.block, { backgroundColor: 'rgba(230, 204, 170, 0.8)', width: 70, height: 50, marginLeft: -15, marginTop: 10 }]} />
                            </View>
                        </View>
                    </View>
                </BottomSheetView>
            </BottomSheet>

            <RunSummaryModal 
                visible={showSummary} 
                onClose={() => setShowSummary(false)} 
                runData={runData} 
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    statsContainer: {
        flex: 1,
        paddingHorizontal: 20,
        paddingBottom: 100,
        justifyContent: 'space-around',
    },
    statSection: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    divider: {
        height: 2,
        backgroundColor: '#000',
        width: '100%',
    },
    timerText: {
        fontSize: 48,
        fontWeight: '400',
        fontVariant: ['tabular-nums'],
    },
    paceText: {
        fontSize: 64,
        fontWeight: 'bold',
    },
    labelText: {
        fontSize: 16,
        color: '#000',
        marginTop: 5,
    },
    heartContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    heartTextContainer: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    heartRateValue: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#fff',
    },
    // Bottom Sheet
    bottomSheet: {
        zIndex: 100,
        elevation: 10,
    },
    bottomSheetBackground: {
        backgroundColor: '#f0f0f0',
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    handleIndicator: {
        backgroundColor: '#ccc',
        width: 40,
    },
    sheetContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    controlsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        marginBottom: 10,
    },
    miniStat: {
        alignItems: 'center',
        width: 80,
    },
    controlStatValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#000',
    },
    controlStatLabel: {
        fontSize: 14,
        color: '#666',
    },
    pauseButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#E09040',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 3,
    },
    mapContainer: {
        height: 600,
        borderRadius: 15,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#000',
        marginBottom: 20,
    },
    map: {
        width: '100%',
        height: '100%',
    },
    territorySection: {
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#ccc',
    },
    territoryTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
    },
    territoryContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    territoryBadge: {
        width: 40,
        height: 40,
        backgroundColor: '#8C8',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    territoryPercentage: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#8C8',
        marginRight: 20,
    },
    territoryVisuals: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    block: {
        borderWidth: 1,
        borderColor: '#888',
    }
});
