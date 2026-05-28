import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SIZES } from '../../lib/theme';

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.content}>
        <Text style={styles.emoji}>👤</Text>
        <Text style={styles.title}>Cabinetul meu</Text>
        <Text style={styles.subtitle}>Conectează-te pentru a gestiona cărțile și conținutul media din laborator.</Text>
        
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Conectare</Text>
        </TouchableOpacity>
        
        <Text style={styles.note}>
          Notă: Autentificarea completă în aplicația mobilă va fi adăugată într-una din versiunile viitoare. Vă rugăm să folosiți versiunea web pentru administrare.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  title: {
    fontSize: SIZES.title,
    fontWeight: '900',
    color: COLORS.black,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: SIZES.base,
    color: COLORS.gray500,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  button: {
    backgroundColor: COLORS.black,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 30,
    marginBottom: 40,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: SIZES.lg,
  },
  note: {
    fontSize: SIZES.sm,
    color: COLORS.gray400,
    textAlign: 'center',
    backgroundColor: COLORS.gray50,
    padding: 15,
    borderRadius: 12,
  }
});
