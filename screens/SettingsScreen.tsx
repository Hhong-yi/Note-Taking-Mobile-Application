import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';

const SettingsScreen = ({ navigation }: any) => {

  interface Note {
    id: string;
    title: string;
    content: string;
    isFavorite: boolean;
    isSecure: boolean;
    folderId: string | null;
  }

  const handleClearData = () => {
    Alert.alert(
      'Clear All Notes',
      'Are you sure you want to delete all your notes? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('@my_notes');
              Alert.alert('Success', 'All notes have been cleared.');
              navigation.navigate('HomeTabs', { screen: 'All Notes' });
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data.');
            }
          }
        }
      ]
    );
  };

  const handleCloudSync = async () => {
    try {
      Alert.alert('Syncing...', 'Updating your notes with the cloud.');

      const localData = await AsyncStorage.getItem('@my_notes');
      const localNotes: Note[] = localData ? JSON.parse(localData) : [];

      const response = await fetch('http://192.168.1.30:5000/api/notes');
      const cloudNotes: Note[] = await response.json();

      const mergedMap = new Map<string, Note>();
      cloudNotes.forEach((note: Note) => mergedMap.set(note.id.toString(), note));
      localNotes.forEach((note: Note) => mergedMap.set(note.id.toString(), note));

      const finalNotes = Array.from(mergedMap.values());

      await AsyncStorage.setItem('@my_notes', JSON.stringify(finalNotes));

      const cloudIds = cloudNotes.map((n: Note) => n.id.toString());
      const notesToUpload = localNotes.filter((n: Note) => !cloudIds.includes(n.id.toString()));

      for (const note of notesToUpload) {
        await fetch('http://192.168.1.30:5000/api/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(note)
        });
      }

      Alert.alert('Success', 'Cloud synchronization complete!');
      navigation.navigate('HomeTabs', { screen: 'All Notes' });

    } catch (error) {
      console.error(error);
      Alert.alert('Sync Failed', 'Could not connect to the server.');
    }
  };

  const renderSettingItem = (icon: string, title: string, subtitle: string, onPress: () => void, isDanger = false) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={[styles.iconContainer, isDanger && styles.iconContainerDanger]}>
        <Icon name={icon} size={24} color={isDanger ? '#DC3545' : '#0D6EFD'} />
      </View>
      <View style={styles.settingTextContainer}>
        <Text style={[styles.settingTitle, isDanger && styles.settingTitleDanger]}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      <Icon name="chevron-forward" size={20} color="#ADB5BD" />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionHeader}>Account & Cloud</Text>

      {renderSettingItem(
        'cloud-upload-outline',
        'Cloud Synchronization',
        'Backup your notes to the server',
        handleCloudSync
      )}

      {renderSettingItem(
        'person-circle-outline',
        'Account Profile',
        'Manage your credentials',
        () => Alert.alert('User authentication module coming soon.')
      )}

      <Text style={styles.sectionHeader}>Data Management</Text>

      {renderSettingItem(
        'trash-outline',
        'Clear All Data',
        'Permanently delete all local notes',
        handleClearData,
        true
      )}

      {renderSettingItem(
        'key-outline',
        'Reset Vault Password',
        'Remove your secret vault password',
        () => {
          Alert.alert(
            'Reset Password',
            'Are you sure you want to remove the vault password?',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Remove',
                style: 'destructive',
                onPress: async () => {
                  try {
                    await AsyncStorage.removeItem('@secure_password');
                    Alert.alert('Success', 'Vault password has been removed!');
                  } catch (error) {
                    Alert.alert('Error', 'Failed to remove password.');
                  }
                }
              }
            ]
          );
        },
        true
      )}

      <Text style={styles.sectionHeader}>About</Text>

      {renderSettingItem(
        'information-circle-outline',
        'App Info',
        'Version 1.4.2',
        () => Alert.alert('Note-Taking App Version 1.4.2')
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  sectionHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6C757D',
    textTransform: 'uppercase',
    marginLeft: 20,
    marginTop: 24,
    marginBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F5',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#E7F1FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconContainerDanger: {
    backgroundColor: '#F8D7DA',
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  settingTitleDanger: {
    color: '#DC3545',
  },
  settingSubtitle: {
    fontSize: 13,
    color: '#6C757D',
    marginTop: 2,
  }
});

export default SettingsScreen;