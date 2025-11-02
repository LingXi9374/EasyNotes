import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Appbar } from 'react-native-paper';

export type MarkdownFormat = 'bold' | 'italic' | 'h1' | 'h2' | 'h3' | 'list-bullet' | 'list-number' | 'link' | 'code';

interface EditorToolbarProps {
  onFormat: (format: MarkdownFormat) => void;
}

const EditorToolbar = ({ onFormat }: EditorToolbarProps) => {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.toolbar}>
      <Appbar.Action icon="format-bold" onPress={() => onFormat('bold')} />
      <Appbar.Action icon="format-italic" onPress={() => onFormat('italic')} />
      <Appbar.Action icon="format-header-1" onPress={() => onFormat('h1')} />
      <Appbar.Action icon="format-header-2" onPress={() => onFormat('h2')} />
      <Appbar.Action icon="format-header-3" onPress={() => onFormat('h3')} />
      <Appbar.Action icon="format-list-bulleted" onPress={() => onFormat('list-bullet')} />
      <Appbar.Action icon="format-list-numbered" onPress={() => onFormat('list-number')} />
      <Appbar.Action icon="link" onPress={() => onFormat('link')} />
      <Appbar.Action icon="code-tags" onPress={() => onFormat('code')} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
});

export default EditorToolbar;
