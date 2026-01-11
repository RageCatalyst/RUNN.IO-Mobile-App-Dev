import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface NotificationModalProps {
    visible: boolean;
    notifications: any[];
    onClose: () => void;
    onClear: () => void;
}

export default function NotificationModal({ visible, notifications, onClose, onClear }: NotificationModalProps) {
    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.centeredView}>
                <View style={styles.modalView}>
                    <Text style={styles.modalTitle}>Notifications</Text>
                    
                    {notifications.length > 0 ? (
                        <FlatList
                            data={notifications}
                            keyExtractor={(item) => item.id}
                            renderItem={({ item }) => (
                                <View style={styles.notificationItem}>
                                    <Ionicons name="notifications-outline" size={20} color="#555" style={{ marginRight: 10 }} />
                                    <Text style={styles.notificationText}>{item.message}</Text>
                                </View>
                            )}
                            style={styles.list}
                        />
                    ) : (
                        <Text style={styles.emptyText}>No new notifications.</Text>
                    )}

                    <TouchableOpacity
                        style={styles.button}
                        onPress={onClear}
                    >
                        <Text style={styles.buttonText}>Okay</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalView: {
        width: '85%',
        maxHeight: '70%',
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 25,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    list: {
        width: '100%',
        marginBottom: 20,
    },
    notificationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    notificationText: {
        fontSize: 14,
        color: '#333',
        flex: 1,
    },
    emptyText: {
        marginBottom: 20,
        color: '#666',
    },
    button: {
        backgroundColor: '#000',
        borderRadius: 20,
        padding: 10,
        elevation: 2,
        paddingHorizontal: 30,
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
});
