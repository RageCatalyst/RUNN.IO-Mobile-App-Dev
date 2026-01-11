import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as DBS from '../Services/DatabaseService';

export default function LoginScreen({ navigation, pushToken }: any) {
    const [mode, setMode] = useState<'menu' | 'create' | 'other'>('menu');
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (userId: string) => {
        setLoading(true);
        await DBS.setCurrentUser(userId);
        

        setLoading(false);
        navigation.replace('Main', { currentUserId: userId });
    };

    const handleCreateUser = async () => {
        if (!username.trim()) return;
        setLoading(true);
        try {   
            await DBS.createUser(username);
            await handleLogin(username);
        } catch (error) {
            console.error("Error creating user:", error);
            alert("Failed to create user");
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    if (mode === 'menu') {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Login</Text>
                
                <TouchableOpacity style={styles.button} onPress={() => handleLogin('LukeD')}>
                    <Text style={styles.buttonText}>Log in as Admin (LukeD)</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.button} onPress={() => setMode('create')}>
                    <Text style={styles.buttonText}>Create New User</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={() => setMode('other')}>
                    <Text style={styles.secondaryButtonText}>Log in as Other</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{mode === 'create' ? 'Create New User' : 'Login as Other'}</Text>
            
            <TextInput
                style={styles.input}
                placeholder="Enter Username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
            />

            <TouchableOpacity 
                style={styles.button} 
                onPress={mode === 'create' ? handleCreateUser : () => handleLogin(username)}
            >
                <Text style={styles.buttonText}>{mode === 'create' ? 'Create & Login' : 'Login'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.textButton} onPress={() => { setMode('menu'); setUsername(''); }}>
                <Text style={styles.textButtonText}>Back to Menu</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 40,
        textAlign: 'center',
        color: '#333',
    },
    input: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#ddd',
        fontSize: 16,
    },
    button: {
        backgroundColor: '#000',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 15,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#000',
    },
    secondaryButtonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: '600',
    },
    textButton: {
        alignItems: 'center',
        padding: 10,
    },
    textButtonText: {
        color: '#666',
        fontSize: 14,
    },
});
