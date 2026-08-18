import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HomeScreen = ({ navigation }: any) => {
    const [notes, setNotes] = useState<any[]>([]);

    useFocusEffect(
        useCallback(() => {
            loadNotes();
        }, [])
    );

    const loadNotes = async () => {
        try {
            const storedNotes = await AsyncStorage.getItem('@my_notes');
            if (storedNotes) {
                const allNotes = JSON.parse(storedNotes);
                const publicNotes = allNotes.filter((n: any) => n.isSecure !== true);
                setNotes(publicNotes);
            } else {
                setNotes([]);
            }
        } catch (error) {
            console.error('Failed to load notes', error);
        }
    };

    const toggleFavorite = async (id: string) => {
        try {
            const updatedNotes = notes.map(note =>
                note.id === id ? { ...note, isFavorite: !note.isFavorite } : note
            );
            setNotes(updatedNotes); 
            const allStoredNotes = await AsyncStorage.getItem('@my_notes');
            if (allStoredNotes) {
                const allNotesArray = JSON.parse(allStoredNotes);
                const fullUpdatedNotes = allNotesArray.map((note: any) => 
                    note.id === id ? { ...note, isFavorite: !note.isFavorite } : note
                );
                await AsyncStorage.setItem('@my_notes', JSON.stringify(fullUpdatedNotes));
            }
        } catch (error) {
            console.error('Failed to update favorite status', error);
        }
    };

    const renderNoteCard = ({ item }: any) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('NoteDetail', { noteId: item.id })}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <TouchableOpacity onPress={() => toggleFavorite(item.id)}>
                    <Text style={[styles.starIcon, item.isFavorite && styles.starActive]}>
                        {item.isFavorite ? '★' : '☆'}
                    </Text>
                </TouchableOpacity>
            </View>
            <Text style={styles.cardSnippet} numberOfLines={1}>{item.content}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {notes.length === 0 ? (
                <Text style={styles.emptyText}>No notes yet. Tap + to add one!</Text>
            ) : (
                <FlatList
                    data={notes}
                    keyExtractor={item => item.id}
                    renderItem={renderNoteCard}
                    contentContainerStyle={styles.list}
                />
            )}

            <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddNote')}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#6C757D', fontSize: 16 },
    list: { padding: 16 },
    card: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardTitle: { fontSize: 18, fontWeight: '700', color: '#212529', flex: 1 },
    starIcon: { fontSize: 24, color: '#ADB5BD' },
    starActive: { color: '#FFD700' },
    cardSnippet: { color: '#6C757D', fontSize: 14 },
    fab: {
        position: 'absolute', bottom: 24, right: 24, backgroundColor: '#0D6EFD',
        width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', elevation: 6,
    },
    fabText: { color: '#FFFFFF', fontSize: 32, fontWeight: '400', bottom: 2 }
});

export default HomeScreen;