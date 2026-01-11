import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { fetchAllClans, fetchUserClan, addUserToClan, getCurrentUser, addClan } from '../Services/DatabaseService';
import TopNavBar from '../Components/TopNavBar';
import BottomNavBar from '../Components/BottomNavBar';
import FactionDetailModal from '../Components/FactionDetailModal';
import { RootStackParamList } from '../types';

// Data Interface
interface Faction {
	id: string;
	name: string;
	members: number;
	area: string;
	description: string;
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function FactionInitialScreen() {
	const navigation = useNavigation<NavigationProp>();
	const [factions, setFactions] = useState<Faction[]>([]);
	const [loading, setLoading] = useState(true);
	const [selectedFaction, setSelectedFaction] = useState<Faction | null>(null);
	const [modalVisible, setModalVisible] = useState(false);
	const [createModalVisible, setCreateModalVisible] = useState(false);
	const [newFactionName, setNewFactionName] = useState('');

	// Check if user is already in a clan when screen comes into focus
	useFocusEffect(
		useCallback(() => {
			const checkMembership = async () => {
				const user = getCurrentUser();
				if (user) {
					const userClan = await fetchUserClan(user.id);
					if (userClan) {
						navigation.replace('FactionHub');
					}
				}
			};
			checkMembership();
		}, [navigation])
	);

	useEffect(() => {
		const loadFactions = async () => {
			try {
				const clansData = await fetchAllClans();
				const formattedFactions: Faction[] = clansData.map((clan: any) => ({
					id: clan.id,
					name: clan.clanID || 'Unknown Clan',
					members: clan.members.length,
					area: clan.area || '0 km²',
					description: clan.description || 'No description available.',
				}));
				setFactions(formattedFactions);
			} catch (error) {
				console.error("Failed to load factions", error);
			} finally {
				setLoading(false);
			}
		};

		loadFactions();
	}, []);

	const openModal = (faction: Faction) => {
		setSelectedFaction(faction);
		setModalVisible(true);
	};

	const closeModal = () => {
		setModalVisible(false);
	};

	const handleJoin = async (faction: Faction) => {
		const user = getCurrentUser();
		if (!user) {
			Alert.alert("Error", "You must be logged in to join a faction.");
			return;
		}

		try {
			await addUserToClan(user.id, faction.id);
			setModalVisible(false);
			navigation.replace('FactionHub');
		} catch (error) {
			console.error("Error joining faction:", error);
			Alert.alert("Error", "Failed to join faction. Please try again.");
		}
	};

	const handleCreateFaction = async () => {
		if (!newFactionName.trim()) {
			Alert.alert("Error", "Please enter a faction name.");
			return;
		}

		const user = getCurrentUser();
		if (!user) {
			Alert.alert("Error", "You must be logged in to create a faction.");
			return;
		}

		try {
			const clanId = await addClan(newFactionName.trim());
			await addUserToClan(user.id, clanId);
			setCreateModalVisible(false);
			navigation.replace('FactionHub');
		} catch (error) {
			console.error("Error creating faction:", error);
			Alert.alert("Error", "Failed to create faction. Please try again.");
		}
	};

	const renderItem = ({ item }: { item: Faction }) => (
		<TouchableOpacity style={styles.itemContainer} onPress={() => openModal(item)} activeOpacity={0.7}>
			<Text style={[styles.itemText, styles.alignLeft]}>{item.name}</Text>
			<Text style={[styles.itemText, styles.alignCenter]}>{item.members}</Text>
			<Text style={[styles.itemText, styles.alignRight]}>{item.area}</Text>
		</TouchableOpacity>
	);

	if (loading) {
		return (
			<SafeAreaView style={[styles.container, styles.center]}>
				<ActivityIndicator size="large" color="#000" />
			</SafeAreaView>
		);
	}

	return (
		<SafeAreaView style={styles.container}>
			<TopNavBar />
			<View style={styles.header}>
				<Text style={styles.title}>Join a Faction</Text>
				<Text style={styles.subtitle}>Get Involved!</Text>
			</View>

			<View style={styles.listHeader}>
				<Text style={[styles.headerText, styles.alignLeft]}>Name</Text>
				<Text style={[styles.headerText, styles.alignCenter]}>members</Text>
				<Text style={[styles.headerText, styles.alignRight]}>area controlled</Text>
			</View>

			<FlatList
				data={factions}
				renderItem={renderItem}
				keyExtractor={item => item.id}
				contentContainerStyle={[styles.listContent, { paddingBottom: 100 }]}
				showsVerticalScrollIndicator={true}
				ListEmptyComponent={<Text style={styles.emptyText}>No factions found.</Text>}
			/>

			<TouchableOpacity style={styles.createButton} onPress={() => setCreateModalVisible(true)}>
				<Text style={styles.createButtonText}>Create Faction</Text>
			</TouchableOpacity>

			<BottomNavBar />

			<FactionDetailModal
				visible={modalVisible}
				faction={selectedFaction}
				onClose={closeModal}
				onJoin={handleJoin}
			/>

			<Modal
				visible={createModalVisible}
				animationType="slide"
				transparent={true}
				onRequestClose={() => setCreateModalVisible(false)}
			>
				<KeyboardAvoidingView 
					behavior={Platform.OS === "ios" ? "padding" : "height"}
					style={styles.modalOverlay}
				>
					<View style={styles.bottomSheet}>
						<Text style={styles.bottomSheetTitle}>Create New Faction</Text>
						<TextInput
							style={styles.input}
							placeholder="Faction Name"
							value={newFactionName}
							onChangeText={setNewFactionName}
							autoFocus={true}
						/>
						<TouchableOpacity style={styles.confirmButton} onPress={handleCreateFaction}>
							<Text style={styles.confirmButtonText}>Create</Text>
						</TouchableOpacity>
						<TouchableOpacity style={styles.cancelButton} onPress={() => setCreateModalVisible(false)}>
							<Text style={styles.cancelButtonText}>Cancel</Text>
						</TouchableOpacity>
					</View>
				</KeyboardAvoidingView>
			</Modal>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
	},
	center: {
		justifyContent: 'center',
		alignItems: 'center',
	},
	emptyText: {
		textAlign: 'center',
		marginTop: 20,
		fontSize: 16,
		color: '#666',
	},
	header: {
		marginTop: 20,
		marginBottom: 30,
		paddingHorizontal: 20,
	},
	title: {
		fontSize: 32,
		fontWeight: 'bold',
		color: '#000',
	},
	subtitle: {
		fontSize: 20,
		color: '#555',
		marginTop: 5,
	},
	listHeader: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		marginBottom: 15,
		paddingHorizontal: 20,
	},
	headerText: {
		fontWeight: 'bold',
		fontSize: 16,
		flex: 1,
		color: '#000',
	},
	listContent: {
		paddingBottom: 20,
		paddingHorizontal: 20,
	},
	itemContainer: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		backgroundColor: '#f8f8f8',
		paddingVertical: 20,
		paddingHorizontal: 15,
		marginBottom: 12,
		borderRadius: 12,
		alignItems: 'center',
		shadowColor: "#000",
		shadowOffset: {
				width: 0,
				height: 2,
			},
		shadowOpacity: 0.1,
		shadowRadius: 3.84,
		elevation: 5,
	},
	itemText: {
		flex: 1,
		fontSize: 16,
		color: '#333',
		fontWeight: '500',
	},
	alignLeft: {
		textAlign: 'left',
	},
	alignCenter: {
		textAlign: 'center',
	},
	alignRight: {
		textAlign: 'right',
	},
	createButton: {
		backgroundColor: '#4ba054ff',
		marginHorizontal: 20,
		marginBottom: 80,
		paddingVertical: 15,
		borderRadius: 12,
		alignItems: 'center',
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.25,
		shadowRadius: 3.84,
		elevation: 5,
	},
	createButtonText: {
		color: '#fff',
		fontSize: 18,
		fontWeight: 'bold',
	},
	modalOverlay: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.5)',
		justifyContent: 'flex-end',
	},
	bottomSheet: {
		backgroundColor: '#fff',
		borderTopLeftRadius: 20,
		borderTopRightRadius: 20,
		padding: 20,
		paddingBottom: 40,
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: -2,
		},
		shadowOpacity: 0.25,
		shadowRadius: 3.84,
		elevation: 5,
	},
	bottomSheetTitle: {
		fontSize: 20,
		fontWeight: 'bold',
		marginBottom: 20,
		textAlign: 'center',
	},
	input: {
		backgroundColor: '#f0f0f0',
		borderRadius: 10,
		padding: 15,
		fontSize: 16,
		marginBottom: 20,
	},
	confirmButton: {
		backgroundColor: '#000',
		paddingVertical: 15,
		borderRadius: 10,
		alignItems: 'center',
		marginBottom: 10,
	},
	confirmButtonText: {
		color: '#fff',
		fontSize: 16,
		fontWeight: 'bold',
	},
	cancelButton: {
		paddingVertical: 15,
		alignItems: 'center',
	},
	cancelButtonText: {
		color: '#666',
		fontSize: 16,
	},
});
