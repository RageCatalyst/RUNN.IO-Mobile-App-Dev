import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BottomSheet from '@gorhom/bottom-sheet';
import BottomNavBar from '../Components/BottomNavBar';
import AdjustableMap from '../Components/AdjustableMap';
import FactionLeaderboard, { LeaderboardItemData } from '../Components/FactionLeaderboard';
import { getCurrentUser, checkUserIsInClan, fetchAllTerritories, fetchAllClans } from '../Services/DatabaseService';
import { RootStackParamList } from '../types';

export default function FactionMapScreen() {
	const [isLoading, setIsLoading] = useState(true);
	const [territories, setTerritories] = useState<any[]>([]);
	const [leaderboardData, setLeaderboardData] = useState<LeaderboardItemData[]>([]);
	const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
	
	const bottomSheetRef = useRef<BottomSheet>(null);
	const snapPoints = useMemo(() => ['25%', '80%'], []);

	useFocusEffect(
		useCallback(() => {
			const loadData = async () => {
				setIsLoading(true);
				const user = getCurrentUser();
				if (user) {
					const inClan = await checkUserIsInClan(user.id);
					if (!inClan) {
						navigation.replace('FactionInitial');
						return;
					}
				}
				
				try {
					const [fetchedTerritories, fetchedClans] = await Promise.all([
						fetchAllTerritories(),
						fetchAllClans()
					]);
					setTerritories(fetchedTerritories);

					//  Leaderboard
					const totalArea = fetchedTerritories.reduce((sum, t) => sum + (t.area || 0), 0);
					const factionStats: { [key: string]: { area: number, color: string, name: string } } = {};

					// all clans
					fetchedClans.forEach((clan: any) => {
						factionStats[clan.id] = {
							area: 0,
							color: clan.colorHex || '#808080',
							name: clan.clanID || 'Unknown'
						};
					});

					// Sum areas
					fetchedTerritories.forEach((t: any) => {
						if (t.factionID && factionStats[t.factionID]) {
							factionStats[t.factionID].area += (t.area || 0);
						}
					});

					// Format for leaderboard
					const leaderboard = Object.entries(factionStats)
						.map(([id, stats]) => ({
							id,
							name: stats.name,
							color: stats.color,
							percentage: totalArea > 0 ? ((stats.area / totalArea) * 100).toFixed(1) + '%' : '0.0%',
							rawArea: stats.area
						}))
						.sort((a, b) => b.rawArea - a.rawArea)
						.map(({ rawArea, ...item }) => item);

					setLeaderboardData(leaderboard);

				} catch (error) {
					console.error("Failed to load territories", error);
				} finally {
					setIsLoading(false);
				}
			};
			loadData();
		}, [])
	);

    if (isLoading) return <ActivityIndicator />;

	return (
		<SafeAreaView style={styles.container}>
			{/* Custom Header */}
			<View style={styles.header}>
				<TouchableOpacity onPress={() => {}}>
					<Ionicons name="menu" size={30} color="#000" />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Territory Map</Text>
				<TouchableOpacity onPress={() => {}}>
					<Ionicons name="filter" size={28} color="#000" />
				</TouchableOpacity>
			</View>
			
			{/* Map Area */}
			<View style={styles.mapContainer}>
				<AdjustableMap
					style={styles.map}
					scrollEnabled={true}
					zoomEnabled={true}
					rotateEnabled={true}
					territories={territories}
				/>
			</View>

			{/* Bottom Sheet */}
			<BottomSheet
				ref={bottomSheetRef}
				index={0}
				snapPoints={snapPoints}
				style={styles.bottomSheet}
				backgroundStyle={styles.bottomSheetBackground}
				handleIndicatorStyle={styles.handleIndicator}
			>
				<FactionLeaderboard data={leaderboardData} />
			</BottomSheet>

			<BottomNavBar />
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
	},
	header: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingHorizontal: 20,
		paddingVertical: 15,
		backgroundColor: '#fff',
		zIndex: 10,
	},
	headerTitle: {
		fontSize: 24,
		fontWeight: 'bold', 
		color: '#000',
	},
	mapContainer: {
		flex: 1,
		width: '100%',
		marginBottom: 80,
	},
	map: {
		width: '100%',
		height: '100%',
	},
	bottomSheet: {
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: -2,
		},
		shadowOpacity: 0.1,
		shadowRadius: 4,
		elevation: 5,
		zIndex: 100,
	},
	bottomSheetBackground: {
		backgroundColor: '#fff',
		borderTopLeftRadius: 25,
		borderTopRightRadius: 25,
		borderWidth: 2,
		borderColor: '#000',
	},
	handleIndicator: {
		backgroundColor: '#ccc',
		width: 40,
	},
});
