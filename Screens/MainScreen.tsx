import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TopNavBar from '../Components/TopNavBar';
import BottomNavBar from '../Components/BottomNavBar';
import StatGraph from '../Components/StatGraph';
import TerritoryMap from '../Components/TerritoryMap';
import NotificationModal from '../Components/NotificationModal';
import { Ionicons } from '@expo/vector-icons';
import * as DBS from '../Services/DatabaseService';

export default function MainScreen() {
	const [modalVisible, setModalVisible] = useState(false);
	const [notifications, setNotifications] = useState<any[]>([]);
	const currentUser = DBS.getCurrentUser();
	const userId = currentUser?.id || "Guest";

	const loadNotifications = async () => {
		if (userId !== "Guest") {
			const notifs = await DBS.fetchNotifications(userId);
			console.log(notifs);
			setNotifications(notifs);
		}
	};

	useEffect(() => {
		loadNotifications();
	}, [userId]);

	const handleClearNotifications = async () => {
		if (userId !== "Guest") {
			await DBS.clearNotifications(userId);
			setNotifications([]);
		}
		setModalVisible(false);
	};

	return (
		<SafeAreaView style={styles.container}>
			{/* Top Navigation Bar */}
			<TopNavBar />
			
			{/* Main Content Area */}
			<ScrollView contentContainerStyle={styles.scrollContent}>
				<View style={styles.headerRow}>
					<Text style={styles.greeting}>Hello {userId}</Text>
					<TouchableOpacity onPress={() => { loadNotifications(); setModalVisible(true); }}>
						<View>
							<Ionicons name="notifications-outline" size={28} color="#000" />
							{notifications.length > 0 && <View style={styles.badge} />}
						</View>
					</TouchableOpacity>
				</View>
				
				{/* Graph Section */}
				<StatGraph currentUserId={userId} />
				
				{/* Map Section */}
				<TerritoryMap />
					
				{/* Spacer for bottom nav */}
				<View style={{ height: 100 }} />

			</ScrollView>
			{/* Bottom Navigation Bar */}
			<BottomNavBar />

			<NotificationModal 
				visible={modalVisible}
				notifications={notifications}
				onClose={() => setModalVisible(false)}
				onClear={handleClearNotifications}
			/>
		</SafeAreaView>
	);
}


const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
	},
	scrollContent: {
		padding: 20,
	},
	headerRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: 20,
	},
	greeting: {
		fontSize: 28,
		fontWeight: 'bold',
	},
	badge: {
		position: 'absolute',
		right: 0,
		top: 0,
		width: 10,
		height: 10,
		borderRadius: 5,
		backgroundColor: 'red',
		borderWidth: 1,
		borderColor: '#fff',
	},
});
