import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import RNFS from 'react-native-fs';
import { Note } from '../../App';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

const NOTES_DIR = `${RNFS.ExternalStorageDirectoryPath}/Documents/EasyNotes`;

interface NotesContextType {
  notes: Note[];
  addNote: (note: Omit<Note, 'id'>) => Promise<void>;
  updateNote: (note: Note) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  isLoaded: boolean;
}

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export const useNotes = () => {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
};

const requestStoragePermission = async () => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      ]);
      return (
        granted['android.permission.READ_EXTERNAL_STORAGE'] === 'granted' &&
        granted['android.permission.WRITE_EXTERNAL_STORAGE'] === 'granted'
      );
    } catch (err) {
      console.warn(err);
      return false;
    }
  }
  return true;
};

export const NotesProvider = ({ children }: { children: ReactNode }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadNotes = async () => {
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
        setIsLoaded(true);
        return;
    }

    try {
        await RNFS.mkdir(NOTES_DIR);
    } catch (e) { /* Directory already exists */ }

    const files = await RNFS.readDir(NOTES_DIR);
    const loadedNotes: Note[] = [];
    for (const file of files) {
        if (file.name.endsWith('.json')) {
            try {
                const content = await RNFS.readFile(file.path);
                loadedNotes.push(JSON.parse(content));
            } catch (e) {
                console.error('Failed to read or parse note:', file.name, e);
            }
        }
    }
    setNotes(loadedNotes.sort((a, b) => a.title.localeCompare(b.title)));
    setIsLoaded(true);
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const addNote = async (note: Omit<Note, 'id'>) => {
    await RNFS.mkdir(NOTES_DIR).catch(() => {}); // Ensure directory exists
    const newNote = { ...note, id: uuidv4() };
    const path = `${NOTES_DIR}/${newNote.id}.json`;
    await RNFS.writeFile(path, JSON.stringify(newNote), 'utf8');
    setNotes(prev => [newNote, ...prev]);
  };

  const updateNote = async (updatedNote: Note) => {
    await RNFS.mkdir(NOTES_DIR).catch(() => {}); // Ensure directory exists
    const path = `${NOTES_DIR}/${updatedNote.id}.json`;
    await RNFS.writeFile(path, JSON.stringify(updatedNote), 'utf8');
    setNotes(prev => prev.map(n => n.id === updatedNote.id ? updatedNote : n));
  };

  const deleteNote = async (id: string) => {
    const path = `${NOTES_DIR}/${id}.json`;
    await RNFS.unlink(path).catch(e => console.error('Failed to delete file', e));
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  return (
    <NotesContext.Provider value={{ notes, addNote, updateNote, deleteNote, isLoaded }}>
      {children}
    </NotesContext.Provider>
  );
};