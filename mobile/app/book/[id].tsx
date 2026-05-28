import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { api } from '../../lib/api';
import { COLORS, SIZES } from '../../lib/theme';

export default function BookScreen() {
  const { id } = useLocalSearchParams();
  const [book, setBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBook();
  }, [id]);

  const loadBook = async () => {
    try {
      setLoading(true);
      const data = await api.getBookById(id as string);
      if (data && data.book) {
        setBook(data.book);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.black} />
      </SafeAreaView>
    );
  }

  if (!book) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Book not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <Text style={{ fontSize: 24, fontWeight: 'bold' }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{book.title}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.coverSection}>
          <View style={styles.coverWrapper}>
            {book.coverUrl ? (
              <Image source={{ uri: `http://10.0.2.2:3000${book.coverUrl}` }} style={styles.cover} />
            ) : (
              <View style={styles.coverPlaceholder}>
                <Text style={{ fontSize: 64 }}>📖</Text>
              </View>
            )}
          </View>
          
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.author}>{book.author}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Disponibil în LitLab</Text>
          </View>
        </View>

        {book.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Descriere</Text>
            <Text style={styles.description}>{book.description}</Text>
          </View>
        )}

        {book.plotSummary && (
          <View style={[styles.section, { backgroundColor: COLORS.gray50, padding: 20, borderRadius: 16 }]}>
            <Text style={styles.sectionTitle}>Rezumatul acțiunii</Text>
            <Text style={styles.description}>{book.plotSummary}</Text>
          </View>
        )}

        {book.characters?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personaje</Text>
            {book.characters.map((char: any) => (
              <View key={char.id} style={styles.characterCard}>
                <View style={styles.characterAvatar}>
                  {char.avatarUrl ? (
                    <Image source={{ uri: `http://10.0.2.2:3000${char.avatarUrl}` }} style={styles.cover} />
                  ) : (
                    <Text style={styles.characterAvatarText}>
                      {char.name.charAt(0).toUpperCase()}
                    </Text>
                  )}
                </View>
                <View style={styles.characterInfo}>
                  <Text style={styles.characterName}>{char.name}</Text>
                  <Text style={styles.characterRole}>{char.role}</Text>
                  <Text style={styles.characterDesc}>{char.description}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {book.media?.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { fontSize: SIZES.xl }]}>Laborator Media</Text>
            {book.media.map((m: any) => (
              <View key={m.id} style={styles.mediaCard}>
                <View style={styles.mediaIcon}>
                  <Text style={{ fontSize: 24 }}>
                    {m.type === 'podcast' ? '🎧' : m.type === 'video' ? '📺' : m.type === 'pdf_game' ? '🎮' : '🖼️'}
                  </Text>
                </View>
                <View style={styles.mediaInfo}>
                  <Text style={styles.mediaTitle}>{m.title}</Text>
                  <Text style={styles.mediaAuthor}>by {m.author}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  backIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: SIZES.lg,
    fontWeight: '900',
    color: COLORS.black,
    textAlign: 'center',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  coverSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  coverWrapper: {
    width: 160,
    height: 240,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: COLORS.gray50,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 20,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: SIZES.title,
    fontWeight: '900',
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: 5,
  },
  author: {
    fontSize: SIZES.lg,
    color: COLORS.gray500,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 15,
  },
  badge: {
    backgroundColor: '#e6ff99',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    color: COLORS.black,
    fontWeight: 'bold',
    fontSize: SIZES.xs,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: SIZES.lg,
    fontWeight: '900',
    color: COLORS.black,
    marginBottom: 15,
    textTransform: 'uppercase',
  },
  description: {
    fontSize: SIZES.base,
    color: COLORS.gray500,
    lineHeight: 24,
  },
  characterCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 16,
    padding: 15,
    marginBottom: 10,
  },
  characterAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.black,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    overflow: 'hidden',
  },
  characterAvatarText: {
    color: COLORS.white,
    fontSize: SIZES.xl,
    fontWeight: '900',
  },
  characterInfo: {
    flex: 1,
  },
  characterName: {
    fontSize: SIZES.base,
    fontWeight: '900',
    color: COLORS.black,
  },
  characterRole: {
    fontSize: SIZES.xs,
    color: COLORS.gray400,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginTop: 2,
    marginBottom: 5,
  },
  characterDesc: {
    fontSize: SIZES.sm,
    color: COLORS.gray500,
  },
  mediaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.black,
    borderRadius: 16,
    padding: 15,
    marginBottom: 10,
  },
  mediaIcon: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  mediaInfo: {
    flex: 1,
  },
  mediaTitle: {
    fontSize: SIZES.base,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  mediaAuthor: {
    fontSize: SIZES.xs,
    color: '#a3a3a3',
    marginTop: 3,
  },
  errorText: {
    fontSize: SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.error,
    marginBottom: 20,
  },
  backButton: {
    padding: 15,
    backgroundColor: COLORS.black,
    borderRadius: 10,
  },
  backText: {
    color: COLORS.white,
    fontWeight: 'bold',
  }
});
