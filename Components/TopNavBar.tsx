import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createNotification } from '../Services/DatabaseService';

interface TopNavBarProps {
	rightIconName?: keyof typeof Ionicons.glyphMap;
	onRightPress?: () => void;
}

export default function TopNavBar({ rightIconName = "notifications", onRightPress }: TopNavBarProps) {
	
	// debug send notification


	return (
		<View style={styles.topBar}>
			<TouchableOpacity>
				<Ionicons name="menu" size={28} color="black" />
			</TouchableOpacity>
			
			<View style={styles.searchContainer}>
				<Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
				<TextInput 
					placeholder="search for places, people or events" 
					style={styles.searchInput}
				/>
			</View>

			<TouchableOpacity onPress={() => createNotification("LukeD", false, "This is a test notification from the TopNavBar component.")}>
				<Ionicons name={"notifications"} size={28} color="black" />
			</TouchableOpacity>
		</View>
	);
}

const styles = StyleSheet.create({
	topBar: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingHorizontal: 16,
		paddingVertical: 10,
		borderBottomWidth: 1,
		borderBottomColor: '#eee',
	},
	searchContainer: {
		flex: 1,
		flexDirection: 'row',
		alignItems: 'center',
		backgroundColor: '#f0f0f0',
		borderRadius: 8,
		marginHorizontal: 12,
		paddingHorizontal: 8,
		height: 40,
	},
	searchIcon: {
		marginRight: 8,
	},
	searchInput: {
		flex: 1,
		height: '100%',
	},
});
