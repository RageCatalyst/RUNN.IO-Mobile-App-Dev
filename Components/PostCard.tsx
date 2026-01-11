import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AdjustableMap from './AdjustableMap';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './Firestore';

interface PostCardProps {
	friendName: string;
	distance: number;
	time: string;
	territoryID?: string;
}

export default function PostCard({ friendName, distance, time, territoryID }: PostCardProps) {
	const [territory, setTerritory] = useState<any>(null);
	const [loadingMap, setLoadingMap] = useState(false);

	useEffect(() => {
		const fetchTerritory = async () => {
			if (!territoryID) {
				return;
			}
			setLoadingMap(true);
			try {
				const docRef = doc(db, "territories", territoryID);
				const docSnap = await getDoc(docRef);
				
				if (docSnap.exists()) {
					const data = docSnap.data();
					// Convert path map back to array
					const pathArray: { latitude: number; longitude: number }[] = [];
					if (data.path) {
						const sortedKeys = Object.keys(data.path).sort((a, b) => parseInt(a) - parseInt(b));
						sortedKeys.forEach(key => {
							const point = data.path[key];
							pathArray.push({ latitude: point.latitude, longitude: point.longitude });
						});
					}
					setTerritory({ id: docSnap.id, ...data, path: pathArray });
				}
			} catch (error) {
				console.error("Error fetching territory for postcard:", error);
			} finally {
				setLoadingMap(false);
			}
		};
		fetchTerritory();
	}, [territoryID]);

	return (
		<View style={styles.card}>
			{/* Header */}
			<View style={styles.header}>
				<View style={styles.headerTextContainer}>
					<Text style={styles.titleText}>
						<Text style={styles.friendName}>[{friendName}]</Text> completed a {(distance/1000).toFixed(2)} km run in {time}
					</Text>
				</View>
				<Ionicons name="medal-outline" size={24} color="#333" />
			</View>

			{/* Map Display */}
			<View style={styles.imageContainer}>
				{loadingMap ? (
					<ActivityIndicator size="small" color="#000" />
				) : territory ? (
					<AdjustableMap
						interactive={false}
						territories={[territory]}
						style={{ width: '100%', height: '100%' }}
					/>
				) : (
					<>
						<View style={styles.crossLineLeft} />
						<View style={styles.crossLineRight} />
						<Text style={{ position: 'absolute', bottom: 5, right: 5, fontSize: 10, color: '#666' }}>
                            {territoryID ? "Failed to load map" : "No Map Data"}
                        </Text>
					</>
				)}
			</View>

			{/* Action Bar */}
			<View style={styles.actionBar}>
				<TouchableOpacity style={[styles.actionButton, styles.activeButton]}>
					<Text style={styles.activeButtonText}>Stats</Text>
				</TouchableOpacity>
				<TouchableOpacity style={styles.actionButton}>
					<Text style={styles.actionButtonText}>Comments</Text>
				</TouchableOpacity>
				<TouchableOpacity style={styles.actionButton}>
					<Text style={styles.actionButtonText}>Like</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	card: {
		borderWidth: 1,
		borderColor: '#333',
		borderRadius: 4,
		padding: 10,
		marginBottom: 16,
		backgroundColor: '#fff',
	},
	header: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'flex-start',
		marginBottom: 10,
	},
	headerTextContainer: {
		flex: 1,
		paddingRight: 10,
	},
	titleText: {
		fontSize: 14,
		color: '#333',
		marginBottom: 4,
	},
	friendName: {
		fontWeight: 'bold',
	},
	subtitleText: {
		fontSize: 12,
		color: '#666',
	},
	imageContainer: {
		height: 150,
		borderWidth: 1,
		borderColor: '#333',
		marginBottom: 10,
		position: 'relative',
		overflow: 'hidden',
		justifyContent: 'center',
		alignItems: 'center',
	},
	crossLineLeft: {
		position: 'absolute',
		top: -20,
		left: -20,
		width: '120%',
		height: 1,
		backgroundColor: '#333',
		transform: [{ rotate: '25deg' }, { translateY: 75 }],
	},
	crossLineRight: {
		position: 'absolute',
		top: -20,
		right: -20,
		width: '120%',
		height: 1,
		backgroundColor: '#333',
		transform: [{ rotate: '-25deg' }, { translateY: 75 }],
	},
	actionBar: {
		flexDirection: 'row',
		borderWidth: 1,
		borderColor: '#333',
		borderRadius: 4,
		overflow: 'hidden',
		height: 30,
	},
	actionButton: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		borderRightWidth: 1,
		borderRightColor: '#333',
		backgroundColor: '#fff',
	},
	activeButton: {
		backgroundColor: '#89CFF0', // Light blue
	},
	activeButtonText: {
		fontSize: 12,
		fontWeight: '600',
		color: '#000',
	},
	actionButtonText: {
		fontSize: 12,
		color: '#333',
	},
});
