import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import BottomNavBar from '../Components/BottomNavBar';
import AdjustableMap from '../Components/AdjustableMap';
import { RootStackParamList } from '../types';

const BOTTOM_NAV_RESERVE_PX = 120;

export default function RunStartScreen() {
	const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
	const [isTerritoryTrackingOn, setIsTerritoryTrackingOn] = useState(true);

	const trackingLabel = useMemo(
		() => (isTerritoryTrackingOn ? 'On' : 'Off'),
		[isTerritoryTrackingOn]
	);

	const onToggleTracking = useCallback(() => {
		setIsTerritoryTrackingOn((prev) => !prev);
	}, []);

	const onPressPlay = useCallback(() => {
		navigation.navigate('Running');
	}, [navigation]);

	const onConnectMusic = useCallback(() => {
		// TODO: connect music provider
		console.log('Connect music');
	}, []);

	return (
		<View style={styles.root}>
			<SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
				<View style={styles.mapFrame}>
					<AdjustableMap style={styles.map} />
				</View>

				<View style={styles.controlsStrip}>
					<TouchableOpacity
						accessibilityRole="button"
						style={styles.sideControl}
						onPress={onToggleTracking}
					>
						<Ionicons name="map-outline" size={34} color="#444" />
						<View style={styles.sideLabelStack}>
							<Text style={styles.sideLabel}>Territory</Text>
							<Text style={styles.sideLabel}>Tracking:</Text>
							<Text style={styles.sideLabel}>{trackingLabel}</Text>
						</View>
					</TouchableOpacity>

					<TouchableOpacity
						accessibilityRole="button"
						style={styles.playButton}
						onPress={onPressPlay}
					>
						<Ionicons name="play" size={44} color="#FFFFFF" style={styles.playIcon} />
					</TouchableOpacity>

					<TouchableOpacity
						accessibilityRole="button"
						style={styles.sideControl}
						onPress={onConnectMusic}
					>
						<Ionicons name="musical-notes-outline" size={34} color="#444" />
						<Text style={styles.singleLineLabel}>Connect Music</Text>
					</TouchableOpacity>
				</View>

				<View style={styles.bottomReserve} />
			</SafeAreaView>

			<BottomNavBar />
		</View>
	);
}

const styles = StyleSheet.create({
	root: {
		flex: 1,
		backgroundColor: '#FFFFFF',
	},
	safe: {
		flex: 1,
		backgroundColor: '#FFFFFF',
	},
	mapFrame: {
		flex: 1,
		marginTop: 12,
		marginHorizontal: 14,
		marginBottom: 10,
		borderWidth: 2,
		borderColor: '#222222',
		borderRadius: 3,
		overflow: 'hidden',
		backgroundColor: '#F2F2F2',
	},
	map: {
		flex: 1,
	},
	controlsStrip: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingHorizontal: 26,
		paddingTop: 18,
		paddingBottom: 20,
		backgroundColor: '#FFFFFF',
	},
	sideControl: {
		width: 100,
		alignItems: 'center',
		justifyContent: 'center',
	},
	sideLabelStack: {
		marginTop: 8,
		alignItems: 'center',
	},
	sideLabel: {
		fontSize: 11,
		lineHeight: 13,
		color: '#111111',
		textAlign: 'center',
	},
	singleLineLabel: {
		marginTop: 8,
		fontSize: 11,
		lineHeight: 13,
		color: '#111111',
		textAlign: 'center',
	},
	playButton: {
		width: 92,
		height: 92,
		borderRadius: 46,
		backgroundColor: '#E0C060',
		alignItems: 'center',
		justifyContent: 'center',
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.25,
		shadowRadius: 6,
		elevation: 8,
	},
	playIcon: {
		marginLeft: 4,
	},
	bottomReserve: {
		height: BOTTOM_NAV_RESERVE_PX,
	},
});
