import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Modal, Animated, Dimensions, TouchableWithoutFeedback, TouchableOpacity } from 'react-native';

interface Faction {
	id: string;
	name: string;
	members: number;
	area: string;
	description: string;
}

interface FactionDetailModalProps {
	visible: boolean;
	faction: Faction | null;
	onClose: () => void;
	onJoin?: (faction: Faction) => void;
}

const { height } = Dimensions.get('window');

export default function FactionDetailModal({ visible, faction, onClose, onJoin }: FactionDetailModalProps) {
	const slideAnim = useRef(new Animated.Value(height)).current;
	const [showModal, setShowModal] = useState(visible);

	useEffect(() => {
		if (visible) {
			setShowModal(true);
			Animated.timing(slideAnim, {
				toValue: 0,
				useNativeDriver: true,
				duration: 300,
			}).start();
		} else {
			Animated.timing(slideAnim, {
				toValue: height,
				duration: 300,
				useNativeDriver: true,
			}).start(() => {
				setShowModal(false);
			});
		}
	}, [visible]);

	const handleClose = () => {
		onClose();
	};

	if (!showModal && !visible) return null;

	return (
		<Modal
			transparent={true}
			visible={showModal}
			onRequestClose={handleClose}
			animationType="none"
		>
			<View style={styles.modalOverlay}>
				<TouchableWithoutFeedback onPress={handleClose}>
					<View style={styles.backdrop} />
				</TouchableWithoutFeedback>
				
				<Animated.View style={[styles.bottomSheet, { transform: [{ translateY: slideAnim }] }]}>
					{faction && (
						<>
							<View style={styles.sheetHeader}>
								<Text style={styles.sheetTitle}>{faction.name}</Text>
							</View>
							
							<View style={styles.sheetStats}>
								<View style={styles.statBox}>
									<Text style={styles.statValue}>{faction.members}</Text>
									<Text style={styles.statLabel}>Members</Text>
								</View>
								<View style={styles.statBox}>
									<Text style={styles.statValue}>{faction.area}</Text>
									<Text style={styles.statLabel}>Area</Text>
								</View>
							</View>

							<Text style={styles.sheetDescription}>
								{faction.description}
							</Text>
							
							<TouchableOpacity 
								style={styles.joinButton} 
								onPress={() => onJoin && onJoin(faction)}
							>
								<Text style={styles.joinButtonText}>Join Faction</Text>
							</TouchableOpacity>
							
							<TouchableOpacity style={styles.closeButton} onPress={handleClose}>
								<Text style={styles.closeButtonText}>Close</Text>
							</TouchableOpacity>
						</>
					)}
				</Animated.View>
			</View>
		</Modal>
	);
}

const styles = StyleSheet.create({
	modalOverlay: {
		flex: 1,
		justifyContent: 'flex-end',
	},
	backdrop: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: 'rgba(0,0,0,0.5)',
	},
	bottomSheet: {
		backgroundColor: '#fff',
		borderTopLeftRadius: 25,
		borderTopRightRadius: 25,
		padding: 25,
		minHeight: 350,
		alignItems: 'center',
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: -2,
		},
		shadowOpacity: 0.25,
		shadowRadius: 3.84,
		elevation: 5,
	},
	sheetHeader: {
		marginBottom: 20,
		borderBottomWidth: 1,
		borderBottomColor: '#eee',
		width: '100%',
		alignItems: 'center',
		paddingBottom: 10,
	},
	sheetTitle: {
		fontSize: 28,
		fontWeight: 'bold',
		color: '#000',
	},
	sheetStats: {
		flexDirection: 'row',
		justifyContent: 'space-around',
		width: '100%',
		marginBottom: 20,
	},
	statBox: {
		alignItems: 'center',
	},
	statValue: {
		fontSize: 20,
		fontWeight: 'bold',
		color: '#333',
	},
	statLabel: {
		fontSize: 14,
		color: '#666',
	},
	sheetDescription: {
		fontSize: 16,
		color: '#555',
		textAlign: 'center',
		marginBottom: 30,
		lineHeight: 24,
	},
	joinButton: {
		backgroundColor: '#000',
		paddingVertical: 16,
		paddingHorizontal: 60,
		borderRadius: 30,
		marginBottom: 15,
		width: '100%',
		alignItems: 'center',
	},
	joinButtonText: {
		color: '#fff',
		fontSize: 18,
		fontWeight: 'bold',
	},
	closeButton: {
		padding: 10,
	},
	closeButtonText: {
		color: '#666',
		fontSize: 16,
	}
});