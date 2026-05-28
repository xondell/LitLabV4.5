import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { api } from '../../lib/api';
import { COLORS, SIZES } from '../../lib/theme';

export default function HomeScreen() {
  const [latestBooks, setLatestBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    try {
      setLoading(true);
      const data = await api.getLatestBooks(4);
      if (data && data.books) {
        setLatestBooks(data.books);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const DIRECTIONS = [
    { icon: '🎧', title: 'Ascultă' },
    { icon: '📺', title: 'Vizuializează' },
    { icon: '🎮', title: 'Joacă' },
    { icon: '🖼️', title: 'Explorează' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>
            Lit<Text style={styles.heroTitleHighlight}>Lab</Text>
          </Text>
          <Text style={styles.heroSubtitle}>
            Un laborator literar interactiv care conectează cărțile cu conținut multimedia creat de studenți.
          </Text>
          <TouchableOpacity 
            style={styles.heroButton}
            onPress={() => router.push('/catalog')}
          >
            <Text style={styles.heroButtonText}>Explorează catalogul</Text>
          </TouchableOpacity>
        </View>

        {/* Directions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Patru direcții de descoperire</Text>
          <View style={styles.directionsGrid}>
            {DIRECTIONS.map((dir, i) => (
              <View key={i} style={styles.directionCard}>
                <Text style={styles.directionIcon}>{dir.icon}</Text>
                <Text style={styles.directionTitle}>{dir.title}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Latest Additions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Adăugiri recente</Text>
            <TouchableOpacity onPress={() => router.push('/catalog')}>
              <Text style={styles.viewAllText}>Vezi toate</Text>
            </TouchableOpacity>
          </View>
          
          {loading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.booksScroll}>
              {latestBooks.map(book => (
                <TouchableOpacity 
                  key={book.id} 
                  style={styles.bookCard}
                  onPress={() => router.push(`/book/${book.id}`)}
                >
                  <View style={styles.bookCoverContainer}>
                    {book.coverUrl ? (
                      <Image source={{ uri: `http://10.0.2.2:3000${book.coverUrl}` }} style={styles.bookCover} />
                    ) : (
                      <View style={styles.bookCoverPlaceholder}>
                        <Text style={styles.bookCoverEmoji}>📖</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.bookTitle} numberOfLines={2}>{book.title}</Text>
                  <Text style={styles.bookAuthor} numberOfLines={1}>{book.author}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  hero: {
    padding: 30,
    alignItems: 'center',
    backgroundColor: COLORS.gray50,
  },
  heroTitle: {
    fontSize: SIZES.hero,
    fontWeight: '900',
    color: COLORS.black,
  },
  heroTitleHighlight: {
    color: '#a8d600', // Slightly darker variant for text readability
  },
  heroSubtitle: {
    fontSize: SIZES.base,
    color: COLORS.gray500,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
    lineHeight: 24,
  },
  heroButton: {
    backgroundColor: COLORS.black,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 30,
  },
  heroButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: SIZES.base,
  },
  section: {
    padding: 20,
    marginTop: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: SIZES.xl,
    fontWeight: '900',
    color: COLORS.black,
    marginBottom: 15,
  },
  viewAllText: {
    color: COLORS.gray500,
    fontWeight: 'bold',
  },
  directionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  directionCard: {
    width: '47%',
    backgroundColor: COLORS.black,
    borderRadius: 16,
    padding: 16,
    alignItems: 'flex-start',
  },
  directionIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  directionTitle: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: SIZES.base,
  },
  booksScroll: {
    marginLeft: -20,
    paddingLeft: 20,
  },
  bookCard: {
    width: 140,
    marginRight: 15,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    overflow: 'hidden',
  },
  bookCoverContainer: {
    height: 190,
    backgroundColor: COLORS.gray50,
  },
  bookCover: {
    width: '100%',
    height: '100%',
  },
  bookCoverPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookCoverEmoji: {
    fontSize: SIZES.hero,
  },
  bookTitle: {
    fontWeight: '900',
    fontSize: SIZES.sm,
    paddingHorizontal: 10,
    paddingTop: 10,
    color: COLORS.black,
  },
  bookAuthor: {
    fontSize: SIZES.xs,
    color: COLORS.gray500,
    paddingHorizontal: 10,
    paddingBottom: 10,
    marginTop: 2,
  },
});
