import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Dimensions } from 'react-native';
import { fetchRecentTerritoriesFromFaction, fetchUserClan } from '../Services/DatabaseService';
import { LineChart } from "react-native-chart-kit";

interface StatGraphProps {
	currentUserId: string;
}

export default function StatGraph(props: StatGraphProps) {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [graphData, setGraphData] = useState<{ date: Date; label: string; userTotal: number; factionTotal: number }[]>([]);
	const [hasClan, setHasClan] = useState(false);
	
    // for chart
    const screenWidth = Dimensions.get("window").width;

	useEffect(() => {
		const loadData = async () => {
			try {
				setError(null);
				const userClan = await fetchUserClan(props.currentUserId);
                
                if (!userClan) {
                    // no clan
					setHasClan(false);
                    setLoading(false);
                    return;
                }
				setHasClan(true);

				// Note: Requires Firestore Index (ID: CICAgOjXh4EK)
				const territories = await fetchRecentTerritoriesFromFaction(userClan.id, 7);

				console.log("User is in clan:", userClan.id);
				
				const days = 7;
				const today = new Date();
				today.setHours(0, 0, 0, 0);

				const data: { date: Date; label: string; userTotal: number; factionTotal: number }[] = [];
				for (let i = days - 1; i >= 0; i--) {
					const d = new Date(today);
					d.setDate(today.getDate() - i);
					data.push({
						date: d,
						label: d.toLocaleDateString('en-US', { weekday: 'short' }),
						userTotal: 0,
						factionTotal: 0,
					})
				}

				console.log("Territories fetched:", territories.length);
				territories.forEach((territory: any) => {
					if (!territory.createdAt) return;
					const createdAt = territory.createdAt.toDate();
					const dayIndex = data.findIndex(d =>{
						const nextDay = new Date(d.date);
						nextDay.setDate(d.date.getDate() + 1);
						return createdAt >= d.date && createdAt < nextDay;
					});

					if (dayIndex !== -1) {
						const area = territory.area || 0;
						data[dayIndex].factionTotal += area;

						if (territory.ownedBy === props.currentUserId) {
							data[dayIndex].userTotal += area;
						}
					}
				});

				let max = 0;
				data.forEach(d => {
					if (d.factionTotal > max) max = d.factionTotal;
					if (d.userTotal > max) max = d.userTotal;
				});
				setGraphData(data);			
				
			} catch (error: any) {
				console.error("Failed to load graph data", error);
				if (error.message && error.message.includes('requires an index')) {
					setError("Index is building. Please wait a moment...");
				} else {
					setError("Failed to load stats.");
				}
			} finally {
				setLoading(false);
			}
		}
		loadData();
	}, [props.currentUserId]);


	if (loading) {
		return (
			<View style={styles.section}>
				<ActivityIndicator size="small" color="#000" />
			</View>
		);
	}

	if (error) {
		return (
			<View style={[styles.section, { alignItems: 'center', justifyContent: 'center', height: 200 }]}>
				<Text style={{ color: 'red', textAlign: 'center' }}>{error}</Text>
			</View>
		);
	}

	if (!hasClan) {
		return (
			<View style={styles.section}>
				<Text style={styles.sectionTitle}>Last 7 days</Text>
				<View style={[styles.graphContainer, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5', borderRadius: 16 }]}>
					<Text style={{ color: '#666' }}>Join a faction to see stats!</Text>
				</View>
			</View>
		);
	}

    const chartData = {
        labels: graphData.map(d => d.label),
        datasets: [
            {
                data: graphData.map(d => d.factionTotal),
                color: (opacity = 1) => `rgba(193, 28, 28, ${opacity})`, // Faction color (Red)
                strokeWidth: 2
            },
            {
                data: graphData.map(d => d.userTotal),
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`, // User color (Black)
                strokeWidth: 2
            }
        ],
        legend: ["Faction", "You"]
    };

	return (
		<View style={styles.section}>
            <Text style={styles.sectionTitle}>Last 7 days (Area m²)</Text>
            <LineChart
                data={chartData}
                width={screenWidth - 40}
                height={220}
                chartConfig={{
                    backgroundColor: "#ffffff",
                    backgroundGradientFrom: "#ffffff",
                    backgroundGradientTo: "#ffffff",
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    style: {
                        borderRadius: 16
                    },
                    propsForDots: {
                        r: "4",
                        strokeWidth: "2",
                        stroke: "#ffa726"
                    }
                }}
                bezier
                style={{
                    marginVertical: 8,
                    borderRadius: 16
                }}
            />
        </View>
	);
}

const styles = StyleSheet.create({
    section: {
        marginBottom: 24,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 10,
    },
	graphContainer: {
        height: 200,
        justifyContent: 'flex-end',
    },
});
