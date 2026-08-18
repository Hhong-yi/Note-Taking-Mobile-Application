import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTES_KEY = '@my_notes';

interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  isFavorite: boolean;
  isSecure: boolean;
  folderId: string | null;
}

export const getNotes = async (): Promise<Note[]> => {
  try {
    const data = await AsyncStorage.getItem(NOTES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('getNotes error:', error);
    return [];
  }
};

export const saveNotes = async (notes: Note[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (error) {
    console.error('saveNotes error:', error);
  }
};

export const addNote = async (note: Partial<Note>): Promise<void> => {
  const notes = await getNotes();

  const newNote: Note = {
    id: note.id || Date.now().toString(),
    title: note.title || '',      
    content: note.content || '',       
    date: new Date().toISOString(),
    isFavorite: note.isFavorite ?? false,
    isSecure: note.isSecure ?? false,
    folderId: note.folderId ?? null,
  };

  notes.push(newNote);
  await saveNotes(notes);
};

export const updateNote = async (
  noteId: string,
  updatedData: Partial<Note>
): Promise<void> => {
  const notes = await getNotes();

  const updatedNotes = notes.map(note =>
    String(note.id) === String(noteId) ? { ...note, ...updatedData } : note
  );

  await saveNotes(updatedNotes);
};

export const deleteNote = async (noteId: string): Promise<void> => {
  const notes = await getNotes();

  const filtered = notes.filter(note => String(note.id) !== String(noteId));

  await saveNotes(filtered);
};

