import React, { useState, useEffect, useRef } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NoteContext = ({ route, navigation }) => {
  const noteIndex = route.params?.index;
  const [text, setText] = useState('');
  const isNewNote = useRef(noteIndex === undefined);


  useEffect(() => {
    const loadNote = async () => {
      const stored = await AsyncStorage.getItem('notes');
      const notes = stored ? JSON.parse(stored) : [];
      if (noteIndex !== undefined && notes[noteIndex]) {
        setText(notes[noteIndex].text);
      }
    };
    loadNote();
  }, [noteIndex]);


  useEffect(() => {
    const saveTimeout = setTimeout(async () => {
      const stored = await AsyncStorage.getItem('notes');
      let notes = stored ? JSON.parse(stored) : [];

    
      if (text.trim() === '') return;
      if (noteIndex !== undefined) {
        const existingNote = notes[noteIndex];
        const updatedNote = {
          text: text,
          date: existingNote.date ? existingNote.date : new Date().toLocaleString()
        };
        notes[noteIndex] = updatedNote;
      } else {
        if (isNewNote.current) {
          const newNote = {
            text: text,
            date: new Date().toLocaleString()
          };
          notes.push(newNote);
          isNewNote.current = false;
        } else {
          notes[notes.length - 1].text = text;
        }
      }
      await AsyncStorage.setItem('notes', JSON.stringify(notes));
    }, 600);
    return () => clearTimeout(saveTimeout);
  }, [text]);

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Write your note here..."
        placeholderTextColor="#888"
        value={text}
        onChangeText={setText}
        style={styles.textArea}
        multiline
      />
    </View>
  );
};

export default NoteContext;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 16,
  },
  textArea: {
    flex: 1,
    color: '#fff',
    fontSize: 18,
    textAlignVertical: 'top',
  },
});
