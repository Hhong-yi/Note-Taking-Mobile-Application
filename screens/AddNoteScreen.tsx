import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, StyleSheet, Alert, Text, ScrollView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import { addNote } from './NoteStorage';

const AddNoteScreen = ({ navigation }: any) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [folders, setFolders] = useState<any[]>([]);
    const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
    const [isSecure, setIsSecure] = useState(false);

    useEffect(() => {
        const loadFolders = async () => {
            try {
                const storedFolders = await AsyncStorage.getItem('@my_folders');
                if (storedFolders) {
                    setFolders(JSON.parse(storedFolders));
                }
            } catch (error) {
                console.error('Failed to load folders', error);
            }
        };
        loadFolders();
    }, []);

    const handleSave = async () => {
        if (!title.trim() || !content.trim()) {
            Alert.alert('Validation Error', 'Title and content cannot be empty.');
            return;
        }

        const noteData = {
            id: Date.now().toString(),
            title,
            content,
            date: Date.now(),
            isFavorite: false,
            folderId: selectedFolderId,
            isSecure,
        };

        try {
            await fetch('http://192.168.1.30:5000/api/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(noteData)
            });

            await addNote(noteData);

            navigation.goBack();
        } catch (error) {
            await addNote(noteData);
            navigation.goBack();
        }
    };

    return (
        <View style={styles.container}>
            {folders.length > 0 && (
                <View style={styles.folderSelectorContainer}>
                    <Text style={styles.folderLabel}>Save to folder:</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.folderScroll}>
                        <TouchableOpacity
                            style={[styles.folderChip, selectedFolderId === null && styles.folderChipActive]}
                            onPress={() => setSelectedFolderId(null)}
                        >
                            <Text style={[styles.folderChipText, selectedFolderId === null && styles.folderChipTextActive]}>None</Text>
                        </TouchableOpacity>
                        {folders.map(folder => (
                            <TouchableOpacity
                                key={folder.id}
                                style={[styles.folderChip, selectedFolderId === folder.id && styles.folderChipActive]}
                                onPress={() => setSelectedFolderId(folder.id)}
                            >
                                <Icon
                                    name="folder"
                                    size={14}
                                    color={selectedFolderId === folder.id ? "#FFFFFF" : "#6C757D"}
                                    style={{ marginRight: 6 }}
                                />
                                <Text style={[styles.folderChipText, selectedFolderId === folder.id && styles.folderChipTextActive]}>
                                    {folder.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}
            <TouchableOpacity
                onPress={() => setIsSecure(!isSecure)}
                style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15, padding: 10, backgroundColor: isSecure ? '#F8D7DA' : '#F8F9FA', borderRadius: 8 }}
            >
                <Icon name={isSecure ? 'lock-closed' : 'lock-open-outline'} size={20} color={isSecure ? '#DC3545' : '#6C757D'} />
                <Text style={{ color: isSecure ? '#DC3545' : '#6C757D', marginLeft: 8, fontWeight: 'bold' }}>
                    {isSecure ? 'Note is Secret (Hidden from Home)' : 'Make Note Secret'}
                </Text>
            </TouchableOpacity>
            <TextInput
                style={styles.titleInput}
                placeholder="Note Title"
                value={title}
                onChangeText={setTitle}
                placeholderTextColor="#ADB5BD"
            />
            <TextInput
                style={styles.contentInput}
                placeholder="Start typing your note..."
                value={content}
                onChangeText={setContent}
                multiline
                textAlignVertical="top"
                placeholderTextColor="#ADB5BD"
            />
            <View style={styles.buttonContainer}>
                <Button title="Save Note" onPress={handleSave} color="#0D6EFD" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#FFFFFF' },
    folderSelectorContainer: { marginBottom: 15 },
    folderLabel: { fontSize: 12, color: '#6C757D', marginBottom: 8, textTransform: 'uppercase', fontWeight: 'bold' },
    folderScroll: { flexDirection: 'row' },
    folderChip: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FA',
        paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
        marginRight: 10, borderWidth: 1, borderColor: '#DEE2E6'
    },
    folderChipActive: { backgroundColor: '#0D6EFD', borderColor: '#0D6EFD' },
    folderChipText: { fontSize: 14, color: '#495057', fontWeight: '500' },
    folderChipTextActive: { color: '#FFFFFF' },
    titleInput: { fontSize: 24, fontWeight: 'bold', borderBottomWidth: 1, borderBottomColor: '#DEE2E6', paddingVertical: 12, marginBottom: 20, color: '#212529' },
    contentInput: { flex: 1, fontSize: 16, color: '#495057', lineHeight: 24 },
    buttonContainer: { marginTop: 20 }
});

export default AddNoteScreen;