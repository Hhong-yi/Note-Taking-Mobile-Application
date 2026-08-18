import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';

const SecureFolderScreen = ({ navigation }: any) => {
    const [savedPassword, setSavedPassword] = useState<string | null>(null);
    const [inputPassword, setInputPassword] = useState('');
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [secureNotes, setSecureNotes] = useState<any[]>([]);

    useFocusEffect(
        useCallback(() => {
            checkAuthAndLoadNotes();
            return () => {
                setIsUnlocked(false);
                setInputPassword('');
            };
        }, [])
    );

    const checkAuthAndLoadNotes = async () => {
        try {
            const pass = await AsyncStorage.getItem('@secure_password');
            setSavedPassword(pass);

            const storedNotes = await AsyncStorage.getItem('@my_notes');
            if (storedNotes) {
                const allNotes = JSON.parse(storedNotes);
                setSecureNotes(allNotes.filter((n: any) => n.isSecure === true));
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleSetPassword = async () => {
        if (inputPassword.length < 4) {
            Alert.alert('Error', 'Password must be at least 4 characters.');
            return;
        }
        await AsyncStorage.setItem('@secure_password', inputPassword);
        setSavedPassword(inputPassword);
        setIsUnlocked(true);
        setInputPassword('');
        Alert.alert('Success', 'Vault password set!');
    };

    const handleUnlock = () => {
        if (inputPassword === savedPassword) {
            setIsUnlocked(true);
            setInputPassword('');
        } else {
            Alert.alert('Access Denied', 'Incorrect Password');
        }
    };

    const renderNoteCard = ({ item }: any) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('NoteDetail', { noteId: item.id })}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Icon name="lock-closed" size={18} color="#DC3545" />
            </View>
            <Text style={styles.cardSnippet} numberOfLines={1}>{item.content}</Text>
        </TouchableOpacity>
    );

    if (savedPassword === null) {
        return (
            <View style={styles.authContainer}>
                <Icon name="shield-checkmark" size={64} color="#0D6EFD" />
                <Text style={styles.authTitle}>Setup Secret Vault</Text>
                <Text style={styles.authSub}>Create a password to lock your private notes.</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter new password"
                    secureTextEntry
                    value={inputPassword}
                    onChangeText={setInputPassword}
                />
                <TouchableOpacity style={styles.btn} onPress={handleSetPassword}>
                    <Text style={styles.btnText}>Set Password</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!isUnlocked) {
        return (
            <View style={styles.authContainer}>
                <Icon name="lock-closed" size={64} color="#DC3545" />
                <Text style={styles.authTitle}>Vault Locked</Text>
                <Text style={styles.authSub}>Enter your password to view secure notes.</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    secureTextEntry
                    value={inputPassword}
                    onChangeText={setInputPassword}
                />
                <TouchableOpacity style={styles.btnDanger} onPress={handleUnlock}>
                    <Text style={styles.btnText}>Unlock Vault</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {secureNotes.length === 0 ? (
                <Text style={styles.emptyText}>Vault is empty. Lock a note to see it here.</Text>
            ) : (
                <FlatList
                    data={secureNotes}
                    keyExtractor={item => item.id}
                    renderItem={renderNoteCard}
                    contentContainerStyle={styles.list}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' }, 
    authContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#F8F9FA' },
    authTitle: { fontSize: 24, fontWeight: 'bold', color: '#212529', marginTop: 15 },
    authSub: { fontSize: 14, color: '#6C757D', marginBottom: 30, textAlign: 'center' },
    input: { width: '100%', height: 50, borderWidth: 1, borderColor: '#DEE2E6', borderRadius: 8, paddingHorizontal: 15, marginBottom: 20, backgroundColor: '#FFF' },
    btn: { width: '100%', backgroundColor: '#0D6EFD', padding: 15, borderRadius: 8, alignItems: 'center' },
    btnDanger: { width: '100%', backgroundColor: '#DC3545', padding: 15, borderRadius: 8, alignItems: 'center' },
    btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#ADB5BD', fontSize: 16 },
    list: { padding: 16 },
    card: { backgroundColor: '#1E1E1E', padding: 20, borderRadius: 12, marginBottom: 16 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardTitle: { fontSize: 18, fontWeight: '700', color: '#FFF', flex: 1 },
    cardSnippet: { color: '#ADB5BD', fontSize: 14 }
});

export default SecureFolderScreen;