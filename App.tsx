import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem
} from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeScreen from './screens/HomeScreen';
import NoteDetailScreen from './screens/NoteDetailScreen';
import AddNoteScreen from './screens/AddNoteScreen';
import FavoritesScreen from './screens/FavoritesScreen';
import SettingsScreen from './screens/SettingsScreen';
import FolderNotesScreen from './screens/FolderNotesScreen';
import SecureFolderScreen from './screens/SecureFolderScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();



interface Note {
    id: string;
    title: string;
    content: string;
    isFavorite: boolean;
    isSecure: boolean;
    folderId: string | null;
}

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#0D6EFD',
        tabBarInactiveTintColor: '#6C757D',
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'help-circle';

          if (route.name === 'All Notes') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          } else if (route.name === 'Favorites') {
            iconName = focused ? 'star' : 'star-outline';
          }

          return <Icon name={iconName} size={size + 2} color={color} />;
        },
      })}
    >
      <Tab.Screen name="All Notes" component={HomeScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
    </Tab.Navigator>
  );
}

const CustomDrawerContent = (props: any) => {
  const [isFoldersOpen, setIsFoldersOpen] = useState(false);
  const [folders, setFolders] = useState<any[]>([]);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  useEffect(() => {
    const loadFolders = async () => {
      try {
        const storedFolders = await AsyncStorage.getItem('@my_folders');
        if (storedFolders) setFolders(JSON.parse(storedFolders));
      } catch (error) {
        console.error('Failed to load folders', error);
      }
    };
    loadFolders();
  }, []);

  const handleSaveFolder = async () => {
    if (!newFolderName.trim()) {
      setIsCreatingFolder(false);
      return;
    }

    try {
      const newFolder = { id: Date.now().toString(), name: newFolderName };
      const updatedFolders = [...folders, newFolder];

      setFolders(updatedFolders);
      await AsyncStorage.setItem('@my_folders', JSON.stringify(updatedFolders));

      setNewFolderName('');
      setIsCreatingFolder(false);
    } catch (error) {
      Alert.alert('Error', 'Could not save folder.');
    }
  };

const handleSync = async () => {
    try {
      Alert.alert('Syncing...', 'Please wait while we sync your notes.');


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

      Alert.alert('Success', 'Local and Cloud data are synchronized!');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Sync failed. Check your server connection.');
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props} contentContainerStyle={{ backgroundColor: '#0D6EFD' }}>

        <View style={styles.drawerHeader}>
          <Icon name="person-circle" size={80} color="#FFFFFF" />
          <Text style={styles.drawerHeaderText}>Tired Note-Taking App</Text>
          <Text style={styles.drawerSubText}>Group 37 Student Project</Text>
        </View>

        <View style={styles.drawerItemsContainer}>

          <DrawerItemList {...props} />

          <View style={styles.folderSection}>
            <TouchableOpacity
              style={styles.folderHeader}
              onPress={() => setIsFoldersOpen(!isFoldersOpen)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon name="folder-outline" size={22} color="#6C757D" style={{ marginRight: 10, marginLeft: 18 }} />
                <Text style={styles.folderHeaderText}>My Folders</Text>
              </View>
              <Icon name={isFoldersOpen ? "chevron-down" : "chevron-forward"} size={20} color="#6C757D" />
            </TouchableOpacity>

            {isFoldersOpen && (
              <View style={styles.folderList}>
                {folders.map((folder) => (
                  <TouchableOpacity
                    key={folder.id}
                    style={styles.folderItem}
                    onPress={() => props.navigation.navigate('FolderNotes', { folderId: folder.id, folderName: folder.name })}
                  >
                    <Icon name="return-down-forward-outline" size={16} color="#ADB5BD" style={{ marginRight: 10 }} />
                    <Text style={styles.folderItemText}>{folder.name}</Text>
                  </TouchableOpacity>
                ))}

                {isCreatingFolder ? (
                  <View style={styles.inlineInputContainer}>
                    <TextInput
                      style={styles.folderInput}
                      placeholder="Folder Name..."
                      value={newFolderName}
                      onChangeText={setNewFolderName}
                      autoFocus
                      onSubmitEditing={handleSaveFolder}
                    />
                    <TouchableOpacity onPress={handleSaveFolder} style={styles.saveFolderBtn}>
                      <Text style={styles.saveFolderText}>Save</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.addFolderBtn} onPress={() => setIsCreatingFolder(true)}>
                    <Icon name="add" size={18} color="#0D6EFD" style={{ marginRight: 8 }} />
                    <Text style={styles.addFolderText}>Create New Folder</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>

        </View>
        <DrawerItem
          label="Secret Vault"
          icon={({ color, size }) => <Icon name="lock-closed-outline" color="#DC3545" size={size} />}
          onPress={() => props.navigation.navigate('SecureFolder')}
        />
      </DrawerContentScrollView>

      <View style={styles.drawerFooter}>
        <DrawerItem
          label="Sync to Cloud"
          icon={({ color, size }) => <Icon name="cloud-upload-outline" color={color} size={size} />}
          onPress={handleSync}
        />
        <DrawerItem
          label="About"
          icon={({ color, size }) => <Icon name="information-circle-outline" color={color} size={size} />}
          onPress={() => Alert.alert('Is abit tired to build this note-taking app')}
        />
      </View>
    </View>
  );
}

const DrawerNavigator = () => {
  return (
    <Drawer.Navigator
      initialRouteName="HomeTabs"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerActiveBackgroundColor: '#E9ECEF',
        drawerActiveTintColor: '#0D6EFD',
        drawerInactiveTintColor: '#333',
        drawerLabelStyle: { fontSize: 16, marginLeft: -10 },
      }}
    >
      <Drawer.Screen
        name="HomeTabs"
        component={MainTabs}
        options={{
          title: 'My Notebook',
          drawerIcon: ({ color }) => <Icon name="book-outline" size={22} color={color} />
        }}
      />
      <Drawer.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          drawerIcon: ({ color }) => <Icon name="settings-outline" size={22} color={color} />
        }}
      />
    </Drawer.Navigator>
  );
}

const App = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="RootDrawer"
          component={DrawerNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="NoteDetail"
          component={NoteDetailScreen}
          options={{ title: 'View / Edit Note' }}
        />
        <Stack.Screen
          name="AddNote"
          component={AddNoteScreen}
          options={{ title: 'Create New Note' }}
        />
        <Stack.Screen
          name="FolderNotes"
          component={FolderNotesScreen}
          options={({ route }: any) => ({ title: route.params.folderName })}
        />
        <Stack.Screen
          name="SecureFolder"
          component={SecureFolderScreen}
          options={{ title: 'Secret Vault' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  drawerHeader: { padding: 20, backgroundColor: '#0D6EFD', alignItems: 'center' },
  drawerHeaderText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginTop: 10 },
  drawerSubText: { color: '#E0E0E0', fontSize: 14 },
  drawerItemsContainer: { flex: 1, backgroundColor: '#FFFFFF', paddingTop: 10 },
  drawerFooter: { padding: 20, borderTopWidth: 1, borderTopColor: '#DEE2E6', backgroundColor: '#FFFFFF' },
  folderSection: { marginTop: 10, borderTopWidth: 1, borderTopColor: '#F8F9FA', paddingTop: 10 },
  folderHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 15, paddingRight: 20 },
  folderHeaderText: { fontSize: 16, color: '#333', fontWeight: '500' },
  folderList: { backgroundColor: '#F8F9FA', paddingVertical: 10 },
  folderItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingLeft: 50 },
  folderItemText: { fontSize: 15, color: '#495057' },
  addFolderBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingLeft: 50, marginTop: 5 },
  addFolderText: { fontSize: 15, color: '#0D6EFD', fontWeight: '500' },
  inlineInputContainer: { flexDirection: 'row', alignItems: 'center', paddingLeft: 45, paddingRight: 20, marginTop: 5 },
  folderInput: { flex: 1, height: 35, borderBottomWidth: 1, borderBottomColor: '#0D6EFD', fontSize: 14, padding: 0, marginRight: 10, color: '#212529' },
  saveFolderBtn: { backgroundColor: '#0D6EFD', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4 },
  saveFolderText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' }
});

export default App;