import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import {
  Appbar,
  Text,
  Searchbar,
} from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList, Note } from '../../App';
import Markdown from 'react-native-markdown-display';
import SyntaxHighlighter from 'react-native-syntax-highlighter';
import { prism } from 'react-syntax-highlighter/styles/prism';
import { useNotes } from '../context/NotesContext';
import { useHistory } from '../hooks/useHistory';
import EditorToolbar, { MarkdownFormat } from '../components/EditorToolbar';
import sampleNoteContent from '../assets/sample.md';

type EditorScreenRouteProp = RouteProp<RootStackParamList, 'Editor'>;

const renderers = {
    fence: ({ node }) => {
        const language = node.params;
        return (
            <SyntaxHighlighter language={language} style={prism}>
                {node.content}
            </SyntaxHighlighter>
        );
    },
};

const EditorScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<EditorScreenRouteProp>();
  const { addNote, updateNote } = useNotes();
  const note = route.params?.note;

  const { state: noteState, set: setNoteState, undo, redo, canUndo, canRedo } = useHistory({ title: '', content: '' });
  const { title, content } = noteState;

  const [date, setDate] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selection, setSelection] = useState({ start: 0, end: 0 });

  useEffect(() => {
    if (note) {
      setNoteState({ title: note.title, content: note.content }, true);
    } else {
      setNoteState({ title: '新笔记', content: sampleNoteContent }, true);
    }
    const today = new Date();
    const time = today.getHours().toString().padStart(2, '0') + ':' + today.getMinutes().toString().padStart(2, '0');
    setDate(`今天 ${time}`);
  }, [note]);

  const togglePreview = () => setIsPreview(!isPreview);
  const showSearch = () => setIsSearchVisible(true);
  const hideSearch = () => setIsSearchVisible(false);

  const handleSave = async () => {
    if (note) {
      await updateNote({ ...note, title, content });
    } else {
      await addNote({ title, content });
    }
    navigation.goBack();
  };

  const applyMarkdownFormat = (format: MarkdownFormat) => {
    const { start, end } = selection;
    const selectedText = content.substring(start, end);
    let newText = '';

    switch (format) {
        case 'bold':
            newText = `**${selectedText}**`;
            break;
        case 'italic':
            newText = `*${selectedText}*`;
            break;
        case 'h1':
            newText = `# ${selectedText}`;
            break;
        case 'h2':
            newText = `## ${selectedText}`;
            break;
        case 'h3':
            newText = `### ${selectedText}`;
            break;
        case 'code':
            newText = `

${selectedText}

`;
            break;
        // Add other cases here
        default:
            newText = selectedText;
    }

    const updatedContent = content.substring(0, start) + newText + content.substring(end);
    setNoteState({ ...noteState, content: updatedContent });
  };

  return (
    <View style={styles.container}>
         {isSearchVisible ? (
            <Searchbar
               placeholder="Search in note..."
               onChangeText={setSearchQuery}
               value={searchQuery}
               onIconPress={hideSearch}
             autoFocus
               style={styles.searchbar}
             />
         ) : (
              <Appbar.Header style={styles.appbar}>
                 <Appbar.BackAction onPress={() => navigation.goBack()} />
                  <View style={styles.appbarActions}>
                       {isPreview ? (
                            <Appbar.Action icon="pencil-outline" onPress={togglePreview} />
                       ) : (
                           <>
                                <Appbar.Action icon="undo" onPress={undo} disabled={!canUndo} />
                                <Appbar.Action icon="redo" onPress={redo} disabled={!canRedo} />
                           <Appbar.Action icon="eye-outline" onPress={togglePreview} />
                      </>
                    )}
                   <Appbar.Action icon="magnify" onPress={showSearch} />
                   <Appbar.Action icon="check" onPress={handleSave} />
                  </View>
              </Appbar.Header>
          )}
           <KeyboardAvoidingView
            style={{ flex: 1 }}
           behavior={Platform.OS === "ios" ? "padding" : undefined}
              keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}>
                <ScrollView style={styles.contentContainer}>
                 {isPreview ? (
                       <View>
                            <Text style={styles.titleInput}>{title}</Text>
                         <Text style={styles.dateText}>{date}</Text>
                           <Markdown style={{ body: {color: '#444', fontSize: 16, lineHeight: 24} }} renderers={renderers}>{content}</Markdown>
                      </View>
                 ) : (
                       <>
                          <TextInput
                              value={title}
                            onChangeText={(text) => setNoteState({ ...noteState, title: text })}
                            style={styles.titleInput}
                            placeholder="Title"
                         />
                          <Text style={styles.dateText}>{date}</Text>
                          <TextInput
                             value={content}
                            onChangeText={(text) => setNoteState({ ...noteState, content: text })}
                         onSelectionChange={({ nativeEvent: { selection } }) => setSelection(selection)}
                           style={styles.contentInput}
                            multiline
                          placeholder="Start writing..."
                          />
                     </>
                 )}
           </ScrollView>
             {!isPreview && <EditorToolbar onFormat={applyMarkdownFormat} />}
         </KeyboardAvoidingView>
     </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  appbar: {
    backgroundColor: 'transparent',
    elevation: 0,
    justifyContent: 'space-between',
  },
  searchbar: {
      margin: 8,
  },
  appbarActions: {
      flexDirection: 'row',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  titleInput: {
    fontSize: 32,
    fontWeight: 'bold',
    paddingTop: 8,
    paddingBottom: 4,
    color: '#333',
  },
  dateText: {
    color: '#888',
    fontSize: 12,
    marginBottom: 16,
  },
  contentInput: {
    flex: 1,
    fontSize: 16,
    textAlignVertical: 'top',
    lineHeight: 24,
    color: '#444',
    minHeight: 200, // Ensure it has some minimum height
  },
});

export default EditorScreen;
