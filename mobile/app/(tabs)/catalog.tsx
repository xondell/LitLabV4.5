import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { api } from '../../lib/api';
import { COLORS, SIZES } from '../../lib/theme';

export default function CatalogScreen() {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    loadBooks(debouncedSearch);
  }, [debouncedSearch]);

  const loadBooks = async (query: string) => {
    try {
      setLoading(true);
      const data = await api.getBooks(query);
      if (data && data.books) {
        setBooks(data.books);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.bookCard}
      onPress={() => router.push(`/book/${item.id}`)}
    >
      <View style={styles.bookCoverContainer}>
        {item.coverUrl ? (
          <Image source={{ uri: `http://10.0.2.2:3000${item.coverUrl}` }} style={styles.bookCover} />
        ) : (
          <View style={styles.bookCoverPlaceholder}>
            <Text style={styles.bookCoverEmoji}>📖</Text>
          </View>
        )}
      </View>
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>{item.author}</Text>
        <Text style={styles.bookYear}>{item.publishedYear}</Text>
        {item.userName && (
          <Text style={styles.bookAddedBy}>Adăugat de {item.userName}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Catalogul de cărți</Text>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Caută cărți, autori..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor={COLORS.gray400}
          />
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.black} />
        </View>
      ) : (
        <FlatList
          data={books}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ fontSize: 40, marginBottom: 10 }}>📚</Text>
              <Text style={styles.emptyTitle}>Nicio carte găsită</Text>
              <Text style={styles.emptyText}>Încearcă să ajustezi filtrele.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  headerTitle: {
    fontSize: SIZES.title,
    fontWeight: '900',
    color: COLORS.black,
    marginBottom: 15,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: SIZES.sm,
    color: COLORS.black,
    fontWeight: '500',
  },
  listContent: {
    padding: 20,
    gap: 15,
  },
  bookCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    overflow: 'hidden',
  },
  bookCoverContainer: {
    width: 90,
    height: 130,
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
    fontSize: 32,
  },
  bookInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  bookTitle: {
    fontWeight: '900',
    fontSize: SIZES.base,
    color: COLORS.black,
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: SIZES.sm,
    color: COLORS.gray500,
    fontWeight: '600',
    marginBottom: 4,
  },
  bookYear: {
    fontSize: SIZES.xs,
    color: COLORS.gray400,
  },
  bookAddedBy: {
    fontSize: 10,
    color: COLORS.gray400,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginTop: 8,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
  },
  emptyTitle: {
    fontSize: SIZES.lg,
    fontWeight: '900',
    color: COLORS.black,
  },
  emptyText: {
    fontSize: SIZES.sm,
    color: COLORS.gray500,
    marginTop: 5,
  },
});
