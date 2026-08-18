import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';

const FolderNotesScreen = ({ route, navigation }: any) => {
    const { folderId, folderName } = route.params;
    const [folderNotes, setFolderNotes] = useState<any[]>([]);

    useFocusEffect(
        useCallback(() => {
            const loadNotesForFolder = async () => {
                try {
                    const storedNotes = await AsyncStorage.getItem('@my_notes');
                    if (storedNotes) {
                        const allNotes = JSON.parse(storedNotes);
                        const publicNotes = allNotes.filter((n: any) => n.isSecure !== true);
                        const filtered = publicNotes.filter((note: any) => note.folderId === folderId);
                        setFolderNotes(filtered);
                    } else {
                        setFolderNotes([]);
                    }
                } catch (error) {
                    console.error('Failed to load folder notes', error);
                }
            };
            loadNotesForFolder();
        }, [folderId])
    );

    const renderNoteCard = ({ item }: any) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('NoteDetail', { noteId: item.id })}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                {item.isFavorite && <Text style={styles.starActive}>★</Text>}
            </View>
            <Text style={styles.cardSnippet} numberOfLines={1}>{item.content}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {folderNotes.length === 0 ? (
                <Text style={styles.emptyText}>No notes in {folderName} yet.</Text>
            ) : (
                <FlatList
                    data={folderNotes}
                    keyExtractor={item => item.id}
                    renderItem={renderNoteCard}
                    contentContainerStyle={styles.list}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#6C757D', fontSize: 16 },
    list: { padding: 16 },
    card: {
        backgroundColor: '#FFFFFF', padding: 20, borderRadius: 12, marginBottom: 16,
        shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardTitle: { fontSize: 18, fontWeight: '700', color: '#212529', flex: 1 },
    starActive: { fontSize: 20, color: '#FFD700' },
    cardSnippet: { color: '#6C757D', fontSize: 14 }
});

export default FolderNotesScreen;