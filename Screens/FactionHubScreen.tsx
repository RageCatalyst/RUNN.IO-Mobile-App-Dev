import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import TopNavBar from '../Components/TopNavBar';
import BottomNavBar from '../Components/BottomNavBar';
import { getCurrentUser, fetchUserClan, subscribeToClanRelay, sendMessageToRelay, removeUserFromClan } from '../Services/DatabaseService';
import { getDoc } from 'firebase/firestore';
import { useNavigation } from '@react-navigation/native';

export default function FactionHubScreen() {
	const navigation = useNavigation();


	const insets = useSafeAreaInsets();
	const [loading, setLoading] = useState(true);
	const [myClan, setMyClan] = useState<any>(null);
	const [chatVisible, setChatVisible] = useState(false);
	const [chatMessages, setChatMessages] = useState<any[]>([]);
	const [clanMembers, setClanMembers] = useState<any[]>([]);
	const [newMessage, setNewMessage] = useState('');

	const handleLeaveClan = () => {
		Alert.alert(
			"Leave Faction",
			"Are you sure you want to leave this faction?",
			[
				{ text: "Cancel", style: "cancel" },
				{ 
					text: "Leave", 
					style: "destructive", 
					onPress: async () => {
						const user = getCurrentUser();
						if (user && myClan) {
							setLoading(true);
							try {
								await removeUserFromClan(user.id, myClan.id);
								setMyClan(null);
								navigation.navigate('FactionInitial' as never);
							} catch (error) {
								console.error("Error leaving clan:", error);
								Alert.alert("Error", "Failed to leave clan.");
							} finally {
								setLoading(false);
							}
						}
					}
				}
			]
		);
	};

	useEffect(() => {
		const loadClanData = async () => {
			try {
				const user = getCurrentUser();
				if (user) {
					const clan = await fetchUserClan(user.id);
					setMyClan(clan);

					if (clan && clan.members && Array.isArray(clan.members)) {
						const memberPromises = clan.members.map(async (memberRef: any) => {
							try {
								// Assuming memberRef is a Firestore DocumentReference
								const memberSnap = await getDoc(memberRef);
								if (memberSnap.exists()) {
									const data = memberSnap.data() as any;
									return {
										id: memberSnap.id,
										name: data.username || data.id || 'Unknown Member',
										role: 'Member', // Default role
										status: 'Online' // Default status
									};
								}
							} catch (e) {
								console.warn("Failed to load member", e);
							}
							return null;
						});

						const resolvedMembers = (await Promise.all(memberPromises)).filter(m => m !== null);
						setClanMembers(resolvedMembers);
					}
				}
			} catch (error) {
				console.error("Error loading clan data:", error);
			} finally {
				setLoading(false);
			}
		};
		loadClanData();
	}, []);

	useEffect(() => {
		let unsubscribe: (() => void) | undefined;
		if (myClan) {
			unsubscribe = subscribeToClanRelay(myClan.id, (messages) => {
				const processedMessages = messages.map((msg, index) => ({
					id: index.toString(),
					user: msg.author,
					text: msg.msgContent,
					time: msg.timeSent ? new Date(msg.timeSent.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
					originalTime: msg.timeSent
				}));
				setChatMessages(processedMessages);
			});
		}
		return () => {
			if (unsubscribe) unsubscribe();
		};
	}, [myClan]);

	const handleSendMessage = async () => {
		if (!newMessage.trim() || !myClan) return;
		
		const user = getCurrentUser();
		const message = {
			author: user?.username || user?.id || 'Unknown',
			msgContent: newMessage,
			timeSent: new Date(),
			sourceClan: myClan.id
		};

		try {
			await sendMessageToRelay(myClan.id, message);
			setNewMessage('');
		} catch (error) {
			console.error("Failed to send message:", error);
		}
	};

	const renderMemberItem = ({ item }: { item: any }) => (
		<View style={styles.memberItem}>
			<View style={styles.memberAvatar}>
				<Ionicons name="person" size={20} color="#555" />
			</View>
			<View style={styles.memberInfo}>
				<Text style={styles.memberName}>{item.name}</Text>
				<Text style={styles.memberRole}>{item.role}</Text>
			</View>
			<View style={[styles.statusDot, { backgroundColor: item.status === 'Online' ? '#4CAF50' : '#ccc' }]} />
		</View>
	);

	const renderChatMessage = ({ item }: { item: any }) => (
		<View style={styles.messageContainer}>
			<Text style={styles.messageUser}>{item.user}</Text>
			<Text style={styles.messageText}>{item.text}</Text>
			<Text style={styles.messageTime}>{item.time}</Text>
		</View>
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
			
			{myClan ? (
				<>
					<View style={styles.hubHeader}>
						<TouchableOpacity style={styles.leaveButton} onPress={handleLeaveClan}>
							<Ionicons name="log-out-outline" size={24} color="#d32f2f" />
						</TouchableOpacity>
						<Text style={styles.hubTitle}>{myClan.clanID}</Text>
						<Text style={styles.hubSubtitle}>Faction Hub</Text>
					</View>

					<View style={styles.statsContainer}>
						<View style={styles.statBox}>
							<Text style={styles.statValue}>{myClan.members ? myClan.members.length : 0}</Text>
							<Text style={styles.statLabel}>Members</Text>
						</View>
						<View style={styles.statBox}>
							<Text style={styles.statValue}>{myClan.area || 0}</Text>
							<Text style={styles.statLabel}>Area Controlled</Text>
						</View>
					</View>

					<View style={styles.sectionHeader}>
						<Text style={styles.sectionTitle}>Squad Members</Text>
					</View>

					<FlatList
						data={clanMembers}
						renderItem={renderMemberItem}
						keyExtractor={item => item.id}
						contentContainerStyle={styles.membersList}
						showsVerticalScrollIndicator={false}
					/>

					<TouchableOpacity style={styles.chatButton} onPress={() => setChatVisible(true)}>
						<Ionicons name="chatbubbles" size={24} color="#fff" />
						<Text style={styles.chatButtonText}>Open Relay Chat</Text>
					</TouchableOpacity>
				</>
			) : (
				<View style={styles.center}>
					<Text>No Clan Data Found</Text>
				</View>
			)}

			<BottomNavBar />

			{/* Chat Modal */}
			<Modal
				visible={chatVisible}
				animationType="slide"
				onRequestClose={() => setChatVisible(false)}
			>
				<SafeAreaView style={styles.chatModalContainer} edges={['bottom', 'left', 'right']}>
					<View style={[styles.chatHeader, { paddingTop: Platform.OS === 'ios' ? insets.top + 15 : 15 }]}>
						<TouchableOpacity onPress={() => setChatVisible(false)} style={styles.closeChatButton}>
							<Ionicons name="close" size={24} color="#000" />
						</TouchableOpacity>
						<Text style={styles.chatTitle}>Faction Relay</Text>
						<View style={{ width: 24 }} />
					</View>
					
					<FlatList
						data={chatMessages}
						renderItem={renderChatMessage}
						keyExtractor={item => item.id}
						contentContainerStyle={styles.chatContent}
						inverted={false} 
					/>

					<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
						<View style={styles.inputContainer}>
							<TextInput 
								style={styles.input} 
								placeholder="Type a message..." 
								placeholderTextColor="#999"
								value={newMessage}
								onChangeText={setNewMessage}
								onSubmitEditing={handleSendMessage}
								returnKeyType="send"
							/>
							<TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
								<Ionicons name="send" size={20} color="#fff" />
							</TouchableOpacity>
						</View>
					</KeyboardAvoidingView>
				</SafeAreaView>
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
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
	},
	hubHeader: {
		alignItems: 'center',
		marginTop: 20,
		marginBottom: 20,
		width: '100%',
		position: 'relative',
	},
	leaveButton: {
		position: 'absolute',
		right: 20,
		top: 0,
		padding: 5,
		zIndex: 1,
	},
	hubTitle: {
		fontSize: 28,
		fontWeight: 'bold',
		color: '#000',
	},
	hubSubtitle: {
		fontSize: 16,
		color: '#666',
		marginTop: 5,
	},
	statsContainer: {
		flexDirection: 'row',
		justifyContent: 'space-around',
		marginBottom: 30,
		paddingHorizontal: 20,
	},
	statBox: {
		alignItems: 'center',
		backgroundColor: '#f8f8f8',
		padding: 15,
		borderRadius: 12,
		width: '45%',
	},
	statValue: {
		fontSize: 24,
		fontWeight: 'bold',
		color: '#333',
	},
	statLabel: {
		fontSize: 14,
		color: '#666',
		marginTop: 5,
	},
	sectionHeader: {
		paddingHorizontal: 20,
		marginBottom: 15,
	},
	sectionTitle: {
		fontSize: 20,
		fontWeight: 'bold',
		color: '#333',
	},
	membersList: {
		paddingHorizontal: 20,
		paddingBottom: 100,
	},
	memberItem: {
		flexDirection: 'row',
		alignItems: 'center',
		backgroundColor: '#fff',
		paddingVertical: 12,
		borderBottomWidth: 1,
		borderBottomColor: '#f0f0f0',
	},
	memberAvatar: {
		width: 40,
		height: 40,
		borderRadius: 20,
		backgroundColor: '#eee',
		justifyContent: 'center',
		alignItems: 'center',
		marginRight: 15,
	},
	memberInfo: {
		flex: 1,
	},
	memberName: {
		fontSize: 16,
		fontWeight: '600',
		color: '#333',
	},
	memberRole: {
		fontSize: 12,
		color: '#888',
	},
	statusDot: {
		width: 10,
		height: 10,
		borderRadius: 5,
	},
	chatButton: {
		position: 'absolute',
		bottom: 120,
		right: 20,
		backgroundColor: '#000',
		flexDirection: 'row',
		alignItems: 'center',
		paddingVertical: 12,
		paddingHorizontal: 20,
		borderRadius: 30,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.3,
		shadowRadius: 4.65,
		elevation: 8,
	},
	chatButtonText: {
		color: '#fff',
		fontWeight: 'bold',
		marginLeft: 10,
	},
	
	// Chat Modal Styles
	chatModalContainer: {
		flex: 1,
		backgroundColor: '#fff',
	},
	chatHeader: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		padding: 15,
		borderBottomWidth: 1,
		borderBottomColor: '#eee',
	},
	chatTitle: {
		fontSize: 18,
		fontWeight: 'bold',
	},
	closeChatButton: {
		padding: 5,
	},
	chatContent: {
		padding: 15,
	},
	messageContainer: {
		marginBottom: 15,
		backgroundColor: '#f5f5f5',
		padding: 10,
		borderRadius: 12,
		alignSelf: 'flex-start',
		maxWidth: '80%',
	},
	messageUser: {
		fontSize: 12,
		fontWeight: 'bold',
		color: '#555',
		marginBottom: 2,
	},
	messageText: {
		fontSize: 15,
		color: '#333',
	},
	messageTime: {
		fontSize: 10,
		color: '#999',
		alignSelf: 'flex-end',
		marginTop: 4,
	},
	inputContainer: {
		flexDirection: 'row',
		padding: 10,
		borderTopWidth: 1,
		borderTopColor: '#eee',
		alignItems: 'center',
	},
	input: {
		flex: 1,
		backgroundColor: '#f0f0f0',
		borderRadius: 20,
		paddingHorizontal: 15,
		paddingVertical: 10,
		marginRight: 10,
		fontSize: 16,
	},
	sendButton: {
		backgroundColor: '#000',
		width: 40,
		height: 40,
		borderRadius: 20,
		justifyContent: 'center',
		alignItems: 'center',
	},
});