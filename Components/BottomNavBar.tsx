import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function BottomNavBar() {
	const navigation = useNavigation();

	return (
		<View style={styles.bottomBarContainer}>
			<View style={styles.bottomBar}>
				<TouchableOpacity 
					style={styles.navItem}
					onPress={() => navigation.navigate('SocialFeed' as never)}
				>
					<Ionicons name="chatbubble-ellipses" size={24} color="#333" />
				</TouchableOpacity>
				
				<View style={styles.separator} />
				
				<TouchableOpacity 
					style={styles.navItem}
					onPress={() => navigation.navigate('FactionMap' as never)}
				>
					<Ionicons name="map" size={24} color="#333" />
				</TouchableOpacity>

				<View style={styles.spacer} />

				<TouchableOpacity 
					style={styles.navItem}
					onPress={() => navigation.navigate('FactionInitial' as never)}
				>
					<Ionicons name="shield" size={24} color="#333" />
				</TouchableOpacity>
				
				<View style={styles.separator} />
				
				<TouchableOpacity 
					style={styles.navItem}
					onPress={() => navigation.navigate('Profile' as never)}
				>
					<Ionicons name="person" size={24} color="#333" />
				</TouchableOpacity>
			</View>

			{/* Floating Add Button */}
			<TouchableOpacity 
				style={styles.addButton}
				onPress={() => navigation.navigate('RunStart' as never)}
			>
				<Ionicons name="add" size={40} color="#333" />
			</TouchableOpacity>
		</View>
	);
}

const styles = StyleSheet.create({
	bottomBarContainer: {
		position: 'absolute',
		bottom: 0,
		left: 0,
		right: 0,
		alignItems: 'center',
	},
	bottomBar: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		backgroundColor: '#DCDCDC',
		width: '100%',
		height: 100,
		paddingHorizontal: 20,
		borderTopLeftRadius: 20,
		borderTopRightRadius: 20,
	},
	navItem: {
		padding: 10,
	},
	separator: {
		width: 1,
		height: 24,
		backgroundColor: '#999',
	},
	spacer: {
		width: 60,
	},
	addButton: {
		position: 'absolute',
		bottom: 20,
		backgroundColor: '#F5E182',
		width: 70,
		height: 70,
		borderRadius: 35,
		justifyContent: 'center',
		alignItems: 'center',
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.25,
		shadowRadius: 3.84,
		elevation: 5,
		borderWidth: 1,
		borderColor: '#E0C060',
	},
});
