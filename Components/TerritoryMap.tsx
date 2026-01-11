import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AdjustableMap from './AdjustableMap';
import { fetchAllTerritories, getCurrentUser } from '../Services/DatabaseService';

export default function TerritoryMap() {
	const navigation = useNavigation();
	const [displayTerritories, setDisplayTerritories] = useState<any[]>([]);

	useEffect(() => {
		const loadTerritories = async () => {
			try {
				const user = getCurrentUser();
				if (!user) return;

				const allTerritories = await fetchAllTerritories();
				
				const userTerritories = allTerritories.filter((t: any) => t.ownedBy === user.id);
				
				if (userTerritories.length > 0) {
					// Sort by area descending if area exists, otherwise just take the first one
					userTerritories.sort((a: any, b: any) => (b.area || 0) - (a.area || 0));
					setDisplayTerritories([userTerritories[0]]);
				}
			} catch (error) {
				console.error("Failed to load territories", error);
			}
		};
		loadTerritories();
	}, []);

	return (
		<View style={styles.section}>
			<Text style={styles.sectionTitle}>Your Largest Territory</Text>
			<TouchableOpacity 
				style={styles.mapContainer}
				onPress={() => navigation.navigate('FactionMap' as never)}
				activeOpacity={0.9}
			>
				<AdjustableMap
					style={styles.map}
					interactive={false}
					territories={displayTerritories}
					pointerEvents="none"
				/>
			</TouchableOpacity>
		</View>
	);
}

const styles = StyleSheet.create({
	section: {
		marginBottom: 24,
	},
	sectionTitle: {
		fontSize: 18,
		fontWeight: '600',
		marginBottom: 10,
	},
	mapContainer: {
		height: 200,
		backgroundColor: '#EFEFEF',
		borderRadius: 10,
		overflow: 'hidden',
		position: 'relative',
	},
	map: {
		width: '100%',
		height: '100%',
	},
});
