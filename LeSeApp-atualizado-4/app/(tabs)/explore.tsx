import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../../ThemeContext';
import { searchBooks, GoogleBook } from '../../services/googleBooks';

const COLLECTIONS = [
  { id: 1, label: 'Para Relaxar', query: 'livros para relaxar', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=300&fit=crop' },
  { id: 2, label: 'Clássicos BR', query: 'clássicos brasileiros', image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop' },
  { id: 3, label: 'Ficção Científica', query: 'ficção científica', image: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?w=400&h=300&fit=crop' },
  { id: 4, label: 'Romance', query: 'romance contemporâneo', image: 'https://images.unsplash.com/photo-1474932430478-367dbb6832c1?w=400&h=300&fit=crop' },
];

function BookCard({ book, colors }: { book: GoogleBook; colors: any }) {
  return (
    <TouchableOpacity
      style={[styles.bookCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => book.previewLink && Linking.openURL(book.previewLink)}
    >
      {book.thumbnail ? (
        <Image source={{ uri: book.thumbnail }} style={styles.bookCover} />
      ) : (
        <View style={[styles.bookCover, { backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ fontSize: 28 }}>📚</Text>
        </View>
      )}
      <Text style={[styles.bookTitle, { color: colors.title }]} numberOfLines={2}>{book.title}</Text>
      <Text style={[styles.bookAuthor, { color: colors.secondary }]} numberOfLines={1}>{book.authors[0]}</Text>
      {book.averageRating ? (
        <View style={styles.ratingRow}>
          <Text style={[styles.star, { color: colors.accent }]}>★</Text>
          <Text style={[styles.rating, { color: colors.accent }]}>{book.averageRating.toFixed(1)}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

export default function ExploreScreen() {
  const { dark, colors } = useTheme();
  const [query, setQuery] = useState('');
  const [books, setBooks] = useState<GoogleBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadQuery('bestseller literatura'); }, []);

  const loadQuery = async (q: string) => {
    setLoading(true); setError('');
    try {
      const results = await searchBooks(q, 12, 'pt');
      setBooks(results);
    } catch {
      setError('Não foi possível buscar livros. Verifique sua conexão.');
    } finally { setLoading(false); }
  };

  const handleSearch = () => { if (query.trim()) loadQuery(query.trim()); };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} backgroundColor={colors.headerBg} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: colors.headerBg }]}>
          <Text style={styles.heroTitle}>Lê-Se</Text>
          <Text style={[styles.heroSub, { color: colors.accent }]}>Descubra sua próxima história!</Text>
          <View style={[styles.searchBox, { backgroundColor: colors.inputBg, borderColor: colors.accent }]}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Buscar no Google Books..."
              placeholderTextColor={colors.secondary}
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={handleSearch} style={styles.searchBtn}>
                <Text style={[styles.searchBtnText, { color: colors.accent }]}>Buscar</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.title }]}>Coleções</Text>
          <View style={styles.collectionsGrid}>
            {COLLECTIONS.map((c) => (
              <TouchableOpacity key={c.id} style={styles.collectionCard} onPress={() => loadQuery(c.query)}>
                <Image source={{ uri: c.image }} style={styles.collectionImage} />
                <View style={styles.collectionOverlay}>
                  <Text style={styles.collectionTitle}>{c.label}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.title }]}>
            {query ? `Resultados para "${query}"` : 'Mais Buscados'}
          </Text>
          {loading && <ActivityIndicator color={colors.accent} style={{ marginVertical: 20 }} />}
          {!!error && <Text style={styles.errorText}>{error}</Text>}
          {!loading && books.length > 0 && (
            <FlatList
              data={books}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(b) => b.id}
              renderItem={({ item }) => <BookCard book={item} colors={colors} />}
            />
          )}
        </View>
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
  hero: { padding: 20, paddingTop: 52 },
  heroTitle: { fontSize: 30, fontWeight: 'bold', fontFamily: 'serif', color: '#FFFAF0', marginBottom: 2 },
  heroSub: { fontSize: 14, fontStyle: 'italic', fontFamily: 'Georgia', marginBottom: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 2, borderWidth: 1.5 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 12 },
  searchBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  searchBtnText: { fontSize: 14, fontWeight: '600' },
  section: { paddingHorizontal: 16, paddingTop: 20 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', marginBottom: 14 },
  bookCard: { width: 150, borderRadius: 14, padding: 10, marginRight: 12, borderWidth: 1 },
  bookCover: { width: '100%', height: 180, borderRadius: 10, marginBottom: 10 },
  bookTitle: { fontSize: 13, fontWeight: 'bold', marginBottom: 4 },
  bookAuthor: { fontSize: 12, marginBottom: 6 },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  star: { fontSize: 13, marginRight: 4 },
  rating: { fontSize: 12, fontWeight: '600' },
  collectionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 4 },
  collectionCard: { width: '47%', height: 110, borderRadius: 14, overflow: 'hidden' },
  collectionImage: { width: '100%', height: '100%' },
  collectionOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(47,79,79,0.6)', alignItems: 'center', justifyContent: 'center', padding: 8 },
  collectionTitle: { color: '#fff', fontSize: 13, fontWeight: 'bold', textAlign: 'center' },
  errorText: { color: '#E24B4A', fontSize: 13, textAlign: 'center', marginVertical: 12 },
});
