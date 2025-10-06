// Imports
import React, { useState, createContext } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import NoteList from './screens/NoteList';
import NoteContext from './screens/NoteContext';

export const ThemeContext = createContext();

const Stack = createStackNavigator();

export default function App() {
  // State Variable
  const [isDark, setIsDark] = useState(true);

  return (
    // Theme toggle
    <ThemeContext.Provider value={{ isDark, setIsDark }}>
      <NavigationContainer theme={isDark ? DarkTheme : DefaultTheme}>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: isDark ? '#1f1f1f' : '#f8f8f8' },
            headerTintColor: isDark ? '#fff' : '#000',
            headerTitleStyle: { fontWeight: '600' },
          }}
        >
          <Stack.Screen name="My Notes" component={NoteList} />
          <Stack.Screen name="Edit Note" component={NoteContext} />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeContext.Provider>
  );
}
