import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import StatGraph from '../Components/StatGraph';
import BottomNavBar from '../Components/BottomNavBar';
import { retrieveUserActivities, getCurrentUser } from '../Services/DatabaseService';

export default function ProfileScreen({ route, navigation }: any) {
    const [activities, setActivities] = useState<any[]>([]);
    const [currentUser, setCurrentUser] = useState<any>(null);
    
    const userId = route.params?.userId || getCurrentUser()?.id || "LukeD"; 

    useEffect(() => {
        const loadData = async () => {
            const user = getCurrentUser();
            setCurrentUser(user);
            if (userId) {
                try {
                    const acts = await retrieveUserActivities(userId, 30);
                    setActivities(acts);
                } catch (e) {
                    console.error(e);
                }
            }
        };
        loadData();
    }, [userId]);

    const formatDuration = (ms: number) => {
        if (!ms) return "00:00";
        const totalSeconds = Math.floor(ms / 1000);
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="menu-outline" size={30} color="#000" />
                </TouchableOpacity>
                <View style={styles.profileHeader}>
                    <Ionicons name="person-circle-outline" size={40} color="#000" />
                    <Text style={styles.username}>{currentUser?.username || userId}</Text>
                </View>
                <TouchableOpacity>
                    <Ionicons name="search-outline" size={30} color="#000" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.encouragementContainer}>
                        <Text style={styles.encouragementText}>
                            {activities.length < 10 ? "Theres territory to take over!" : "You've been busy!"}
                        </Text>
                </View>

                {/* Graph */}
                <View style={styles.graphContainer}>
                    <View style={styles.yAxisLabel}>
                        <Text style={styles.yAxisText}>Territory Claimed</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <StatGraph currentUserId={userId} />
                    </View>
                </View>
                <Text style={styles.xAxisLabel}>Month/Week</Text>

                {/* Activity History */}
                <Text style={styles.sectionTitle}>Activity History (Last 30 Days)</Text>
                <View style={styles.listContainer}>
                    {activities.map((item, index) => (
                        <View key={index} style={[styles.listItem, index % 2 !== 0 && styles.listItemAlt]}>
                            <Text style={styles.listText}>
                                {formatDate(item.date)} - {formatDuration(item.time)} - {(item.distance/1000).toFixed(2)}km
                            </Text>
                        </View>
                    ))}
                    {activities.length === 0 && (
                        <Text style={styles.emptyText}>No activities recorded.</Text>
                    )}
                </View>

                {/* Faction Territory Claimed */}
                <Text style={styles.sectionTitle}>Faction Territory Claimed</Text>
                <View style={styles.factionContainer}>
                    <View style={styles.factionBox} />
                    <View style={styles.factionBox} />
                </View>

                <View style={{ height: 80 }} />
            </ScrollView>

            <BottomNavBar />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    username: {
        fontSize: 24,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    encouragementContainer: {
        alignItems: 'center',
        marginVertical: 20,
    },

    encouragementText: {
        color: '#000000ff',
        fontWeight: 'bold',
        textDecorationLine: 'underline',
        fontSize: 20,
    },
    graphContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 10,
    },
    yAxisLabel: {
        width: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    yAxisText: {
        transform: [{ rotate: '-90deg' }],
        width: 150,
        textAlign: 'center',
        fontSize: 12,
        fontWeight: 'bold',
    },
    xAxisLabel: {
        textAlign: 'center',
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: -10,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 20,
        marginBottom: 10,
        marginTop: 10,
    },
    listContainer: {
        marginHorizontal: 20,
        borderWidth: 2,
        borderColor: '#000',
    },
    listItem: {
        padding: 15,
        backgroundColor: '#fff',
    },
    listItemAlt: {
        backgroundColor: '#eee',
    },
    listText: {
        fontSize: 14,
        fontWeight: '500',
    },
    emptyText: {
        padding: 20,
        textAlign: 'center',
        color: '#666',
    },
    factionContainer: {
        flexDirection: 'row',
        marginHorizontal: 20,
        marginBottom: 20,
    },
    factionBox: {
        width: 50,
        height: 10,
        backgroundColor: '#ccc',
        marginRight: 10,
        borderRadius: 5,
    }
});
