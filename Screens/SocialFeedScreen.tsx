import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TopNavBar from '../Components/TopNavBar';
import BottomNavBar from '../Components/BottomNavBar';
import PostCard from '../Components/PostCard';
import { fetchSocialFeedActivities } from '../Services/DatabaseService';

export default function SocialFeedScreen() {
	const [posts, setPosts] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const loadActivities = async () => {
			try {
				const fetchedPosts = await fetchSocialFeedActivities();
				setPosts(fetchedPosts);
			} catch (error) {
				console.error("Error loading social feed:", error);
			} finally {
				setLoading(false);
			}
		};

		loadActivities();
	}, []);
	
	const renderItem = useCallback(({ item }: any) => (
		<PostCard
			friendName={item.friendName}
			distance={item.distance}
			time={item.time}
			territoryID={item.territoryId}
		/>
	), []);

	if (loading) {
		return (
			<SafeAreaView style={styles.container}>
				<TopNavBar rightIconName="add" />
				<View style={[styles.content, { justifyContent: 'center', alignItems: 'center' }]}>
					<ActivityIndicator size="large" color="#000" />
				</View>
				<BottomNavBar />
			</SafeAreaView>
		);
	}

	return (
		<SafeAreaView style={styles.container}>
			<TopNavBar rightIconName="add" />

			<View style={styles.content}>
				<View style={styles.headerRow}>
					<Text style={styles.headerTitle}>What are people up to?</Text>
					<View style={styles.counterContainer}>
						<Text style={styles.counterText}>{posts.length} recent</Text>
						<View style={styles.activeDot} />
					</View>
				</View>

				<FlatList
					data={posts}
					keyExtractor={(item) => item.id}
					renderItem={renderItem}
					contentContainerStyle={styles.listContent}
					showsVerticalScrollIndicator={false}
					initialNumToRender={5}
					maxToRenderPerBatch={5}
					windowSize={5}
					removeClippedSubviews={true}
					ListFooterComponent={<View style={{ height: 80 }} />}
				/>
			</View>

			<BottomNavBar />
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#fff',
	},
	content: {
		flex: 1,
		paddingHorizontal: 16,
	},
	headerRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingVertical: 16,
	},
	headerTitle: {
		fontSize: 20,
		fontWeight: 'bold',
		color: '#333',
	},
	counterContainer: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	counterText: {
		fontSize: 14,
		color: '#666',
		marginRight: 6,
	},
	activeDot: {
		width: 8,
		height: 8,
		borderRadius: 4,
		backgroundColor: '#90EE90', 
	},
	listContent: {
		paddingBottom: 20,
	},
});
