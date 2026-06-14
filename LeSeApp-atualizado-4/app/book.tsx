import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../ThemeContext';
import { searchBooks, GoogleBook } from '../../services/googleBooks';

export default function BookDetailScreen() {
  const { title, author, cover } = useLocalSearchParams<{ title: string; author: string; cover: string }>();
  const { dark, colors } = useTheme();
  const router = useRouter();

  const [book, setBook] = useState<GoogleBook | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetails();
  }, []);

  const fetchDetails = async () => {
    try {
      const results = await searchBooks(`${title} ${author}`, 1);
      if (results.length > 0) setBook(results[0]);
    } catch {
      // silently fail, will show local data
    } finally {
      setLoading(false);
    }
  };

  const displayTitle = book?.title ?? title ?? 'Sem título';
  const displayAuthor = book?.authors?.[0] ?? author ?? 'Autor desconhecido';
  const displayCover = book?.thumbnail ?? (cover as string) ?? '';
  const description = book?.description ?? 'Descrição não disponível para este livro.';
  const categories = book?.categories ?? [];
  const pageCount = book?.pageCount;
  const rating = book?.averageRating;
  const previewLink = book?.previewLink ?? '';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="#2F4F4F" />

      {/* Hero */}
      <View style={styles.hero}>
        {displayCover ? (
          <Image source={{ uri: displayCover }} style={styles.heroBg} blurRadius={8} />
        ) : null}
        <View style={styles.heroOverlay} />

        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>

        <View style={styles.heroContent}>
          {displayCover ? (
            <Image source={{ uri: displayCover }} style={styles.coverImg} />
          ) : (
            <View style={[styles.coverImg, styles.coverPlaceholder]}>
              <Text style={{ fontSize: 40 }}>📚</Text>
            </View>
          )}
          <View style={styles.heroInfo}>
            <Text style={styles.heroTitle} numberOfLines={3}>{displayTitle}</Text>
            <Text style={styles.heroAuthor}>{displayAuthor}</Text>
            {rating ? (
              <View style={styles.ratingRow}>
                <Text style={styles.star}>★</Text>
                <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} />
        ) : (
          <>
            {/* Chips */}
            {(categories.length > 0 || pageCount) ? (
              <View style={styles.chips}>
                {categories.slice(0, 2).map((c, i) => (
                  <View key={i} style={[styles.chip, { backgroundColor: colors.accent }]}>
                    <Text style={styles.chipText}>{c}</Text>
                  </View>
                ))}
                {pageCount ? (
                  <View style={[styles.chip, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.accent }]}>
                    <Text style={[styles.chipText, { color: colors.accent }]}>{pageCount} páginas</Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* Sinopse */}
            <Text style={[styles.sectionTitle, { color: colors.title }]}>Sinopse</Text>
            <Text style={[styles.description, { color: colors.text }]}>{description}</Text>

            {/* Botões */}
            <TouchableOpacity
              style={[styles.btnPrimary, { backgroundColor: colors.headerBg }]}
              onPress={() => previewLink && Linking.openURL(previewLink)}
              disabled={!previewLink}
            >
              <Text style={styles.btnPrimaryText}>
                {previewLink ? '📖  Ler prévia no Google Books' : '📖  Prévia não disponível'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnSecondary, { borderColor: colors.accent }]}
              onPress={() =>
                Linking.openURL(`https://books.google.com/books?q=${encodeURIComponent(displayTitle + ' ' + displayAuthor)}`)
              }
            >
              <Text style={[styles.btnSecondaryText, { color: colors.accent }]}>🔍  Buscar no Google Books</Text>
            </TouchableOpacity>
          </>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  hero: { height: 260, backgroundColor: '#2F4F4F', position: 'relative' },
  heroBg: { position: 'absolute', width: '100%', height: '100%', resizeMode: 'cover' },
  heroOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(47,79,79,0.75)' },
  backBtn: {
    position: 'absolute', top: 16, left: 16, zIndex: 10,
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center', justifyContent: 'center',
  },
  backText: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  heroContent: { position: 'absolute', bottom: 20, left: 16, right: 16, flexDirection: 'row', gap: 14, alignItems: 'flex-end' },
  coverImg: { width: 90, height: 130, borderRadius: 12, resizeMode: 'cover' },
  coverPlaceholder: { backgroundColor: '#3a6060', alignItems: 'center', justifyContent: 'center' },
  heroInfo: { flex: 1, paddingBottom: 4 },
  heroTitle: { color: '#fff', fontSize: 17, fontWeight: 'bold', fontFamily: 'Georgia', marginBottom: 6, lineHeight: 22 },
  heroAuthor: { color: '#66CDAA', fontSize: 13, fontStyle: 'italic', marginBottom: 6 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  star: { color: '#FFD700', fontSize: 16 },
  ratingText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  chip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5 },
  chipText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  description: { fontSize: 14, lineHeight: 22, fontStyle: 'italic', fontFamily: 'Georgia', marginBottom: 24 },
  btnPrimary: {
    borderRadius: 14, padding: 15, alignItems: 'center', marginBottom: 12,
  },
  btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: 'bold', fontFamily: 'Georgia' },
  btnSecondary: {
    borderRadius: 14, padding: 14, alignItems: 'center',
    borderWidth: 1.5, marginBottom: 8,
  },
  btnSecondaryText: { fontSize: 15, fontWeight: '600' },
});
