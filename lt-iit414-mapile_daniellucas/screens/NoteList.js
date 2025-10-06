// Imports
import React, { useState, useEffect, useContext } from 'react';
import {View,Text,TouchableOpacity,FlatList,StyleSheet,Alert,TextInput,ActivityIndicator,} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ThemeContext } from '../App';


export default function NoteList({ navigation }) {
  // State Variables
  const [notes, setNotes] = useState([]); 
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { isDark, setIsDark } = useContext(ThemeContext);

  //Loading Notes
  useEffect(() => {
    const loadNotes = async () => {
      try {
        setLoading(true);
        const stored = await AsyncStorage.getItem('notes');
        const data = stored ? JSON.parse(stored) : [];
        setNotes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('loadNotes error:', err);
      } finally {
        setLoading(false);
      }
    };
    const unsubscribe = navigation.addListener('focus', loadNotes);
    loadNotes();
    return unsubscribe;
  }, [navigation]);

  //Searched Items
  const visibleNotes = notes
    .map((note, idx) => {
      const text = typeof note === 'string' ? note : (note?.  text ?? '');
      const createdAt = typeof note === 'object' && note?.createdAt ? note.createdAt : null;
      return { text, createdAt, originalIndex: idx };
    })
    .filter(n => n.text.toLowerCase().includes(search.toLowerCase()));

  // Date
  const formatDate = (iso) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleString('en-PH', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return '';
    }
  };

  // Delete
  const deleteNote = (originalIndex) => {
    Alert.alert('Delete Note', 'Are you sure you want to delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const newNotes = notes.filter((_, i) => i !== originalIndex);
            setNotes(newNotes);
            await AsyncStorage.setItem('notes', JSON.stringify(newNotes));
          } catch (err) {
            console.error('deleteNote error:', err);
            Alert.alert('Error', 'Could not delete the note. See console for details.');
          }
        }
      }
    ]);
  };

  // Rednering note
  const renderNote = ({ item }) => {
    const previewWords = item.text.split(/\s+/).slice(0, 100).join(' ');
    const hasMore = item.text.split(/\s+/).length > 100;
    return (
      <TouchableOpacity
        style={[styles.noteCard, { backgroundColor: isDark ? '#1f1f1f' : '#f2f2f2' }]}
        onPress={() => navigation.navigate('Edit Note', { index: item.originalIndex })}
      >
        <View style={{ flex: 1 }}>
          <Text style={[styles.noteText, { color: isDark ? '#eee' : '#000' }]}>
            {previewWords}{hasMore ? '...' : ''}
          </Text>
          {item.createdAt ? (
            <Text style={[styles.dateText, { color: isDark ? '#999' : '#555' }]}>
              {formatDate(item.createdAt)}
            </Text>
          ) : null}
        </View>

        <TouchableOpacity onPress={() => deleteNote(item.originalIndex)} style={styles.trashBtn}>
          <Ionicons name="trash-outline" size={20} color="#ff6666" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? '#121212' : '#fff', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={isDark ? '#fff' : '#333'} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#121212' : '#fff' }]}>
      <View style={[styles.searchContainer, { backgroundColor: isDark ? '#1f1f1f' : '#ececec' }]}>
        <Ionicons name="search" size={20} color={isDark ? '#aaa' : '#555'} />
        <TextInput
          style={[styles.searchInput, { color: isDark ? '#fff' : '#000' }]}
          placeholder="Search notes..."
          placeholderTextColor={isDark ? '#888' : '#888'}
          value={search}
          onChangeText={setSearch}
        />
        <TouchableOpacity onPress={() => setIsDark(!isDark)} style={{ paddingLeft: 8 }}>
          <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={22} color={isDark ? '#ffd36b' : '#333'} />
        </TouchableOpacity>
      </View>

      {visibleNotes.length === 0 ? (
        <Text style={[styles.emptyText, { color: isDark ? '#aaa' : '#777' }]}>
          No notes found. Tap + to add one!
        </Text>
      ) : (
        <FlatList
          data={visibleNotes}
          renderItem={renderNote}
          keyExtractor={(item) => item.originalIndex.toString()}
          contentContainerStyle={{ paddingBottom: 120 }}
        />
      )}

      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: isDark ? '#6C63FF' : '#007bff' }]}
        onPress={() => navigation.navigate('Edit Note')}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, 
              padding: 16 },
  searchContainer: {flexDirection: 'row', 
                    alignItems: 'center', 
                    padding: 10, 
                    borderRadius: 10, 
                    marginBottom: 14 },
  searchInput: {flex: 1, 
                marginLeft: 10, 
                fontSize: 16 },
  noteCard: {borderRadius: 12, 
            padding: 16, marginBottom: 12, 
            flexDirection: 'row', 
            alignItems: 'flex-start', 
            elevation: 3 },
  noteText: {fontSize: 16, 
            marginRight: 10 },
  dateText: {marginTop: 8, 
            fontSize: 12 },
  trashBtn: { paddingLeft: 10 },
  addButton: {position: 'absolute', 
              bottom: 26, 
              right: 26, 
              width: 60, 
              height: 60, 
              borderRadius: 30, 
              justifyContent: 'center', 
              alignItems: 'center', 
              shadowColor: '#000', 
              shadowOpacity: 0.4, 
              shadowOffset: { width: 0, height: 4 }, 
              shadowRadius: 4 },
  emptyText: {textAlign: 'center', 
              marginTop: 100, 
              fontSize: 16 },
});
