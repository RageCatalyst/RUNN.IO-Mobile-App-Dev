import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';

// Types
export interface LeaderboardItemData {
	id: string;
	name: string;
	color: string;
	percentage: string;
}

interface FactionLeaderboardProps {
	data: LeaderboardItemData[];
}

const LeaderboardItem = ({ item }: { item: LeaderboardItemData }) => (
	<View style={styles.leaderboardRow}>
		<View style={styles.colorCell}>
			<View style={[styles.colorBox, { backgroundColor: item.color }]} />
		</View>
		<Text style={styles.factionNameCell}>{item.name}</Text>
		<Text style={styles.percentageCell}>{item.percentage}</Text>
	</View>
);

export default function FactionLeaderboard({ data }: FactionLeaderboardProps) {
	return (
		<View style={styles.contentContainer}>
			<View style={styles.leaderboardHeader}>
				<Text style={styles.headerTextLeft}>Key Colour</Text>
				<Text style={styles.headerTextCenter}>Faction Name</Text>
				<Text style={styles.headerTextRight}>% of territory</Text>
			</View>

			<BottomSheetFlatList
				data={data}
				renderItem={({ item }) => <LeaderboardItem item={item} />}
				keyExtractor={(item) => item.id}
				contentContainerStyle={styles.listContent}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	contentContainer: {
		flex: 1,
		paddingHorizontal: 15,
	},
	leaderboardHeader: {
		flexDirection: 'row',
		marginBottom: 10,
		borderBottomWidth: 1,
		borderBottomColor: '#eee',
		paddingBottom: 5,
		marginTop: 5,
	},
	headerTextLeft: {
		flex: 1,
		fontSize: 12,
		fontWeight: 'bold',
		color: '#000',
	},
	headerTextCenter: {
		flex: 2,
		fontSize: 12,
		fontWeight: 'bold',
		color: '#000',
		textAlign: 'left',
	},
	headerTextRight: {
		flex: 1,
		fontSize: 12,
		fontWeight: 'bold',
		color: '#000',
		textAlign: 'right',
	},
	listContent: {
		paddingBottom: 20,
	},
	leaderboardRow: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: 8,
	},
	colorCell: {
		flex: 1,
		alignItems: 'flex-start',
	},
	colorBox: {
		width: 20,
		height: 20,
		borderWidth: 1,
		borderColor: '#000',
	},
	factionNameCell: {
		flex: 2,
		fontSize: 14,
		fontWeight: 'bold', 
		color: '#000',
	},
	percentageCell: {
		flex: 1,
		fontSize: 14,
		color: '#000',
		textAlign: 'right',
	},
});
