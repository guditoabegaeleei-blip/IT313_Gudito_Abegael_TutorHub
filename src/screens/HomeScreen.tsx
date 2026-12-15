
import React, { useMemo, useCallback } from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  RefreshControl,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import SessionCard from '@/components/SessionCard';
import { filterSessions } from '@/utils/filterSessions';
import { useFilterStore } from '@/store/useFilterStore';

import type { Category, TutorSession } from '@/types/tutoring';
import type { RootStackParamList } from '@/navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const categories: Array<Category | 'All'> = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();

  const {
    sessions,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useSessions();

  const { bookings } = useBookings();

  const searchQuery = useFilterStore((state) => state.searchQuery);
  const selectedCategory = useFilterStore(
    (state) => state.selectedCategory
  );
  const setSearchQuery = useFilterStore(
    (state) => state.setSearchQuery
  );
  const setSelectedCategory = useFilterStore(
    (state) => state.setSelectedCategory
  );
  const clearFilters = useFilterStore(
    (state) => state.clearFilters
  );

  // F19: Memoize filtered sessions
  const filteredSessions = useMemo(
    () => filterSessions(sessions, searchQuery, selectedCategory),
    [sessions, searchQuery, selectedCategory]
  );

  // F19: Keep renderSession callback stable
  const renderSession = useCallback(
    ({ item }: { item: TutorSession }) => {
      const isBooked = bookings.some(
        (booking) => booking.session_id === item.id
      );

      return (
        <SessionCard
          session={item}
          booked={isBooked}
          onPress={() =>
            navigation.navigate('SessionDetails', {
              sessionId: item.id,
            })
          }
        />
      );
    },
    [bookings, navigation]
  );

  const renderEmptyContent = () => {
    if (isLoading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#C17A91" />
          <Text style={styles.emptyTitle}>Loading Sessions...</Text>
          <Text style={styles.emptyText}>
            Connecting to TutorHub database.
          </Text>
        </View>
      );
    }

    if (isError) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>!</Text>

          <Text style={styles.emptyTitle}>
            Unable to Load Sessions
          </Text>

          <Text style={styles.emptyText}>
            {error instanceof Error
              ? error.message
              : 'Something went wrong while connecting to the server.'}
          </Text>

          <Pressable
            style={styles.resetButton}
            onPress={() => {
              void refetch();
            }}
            disabled={isFetching}
          >
            <Text style={styles.resetButtonText}>
              {isFetching ? 'Retrying...' : 'Retry'}
            </Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>⌕</Text>

        <Text style={styles.emptyTitle}>
          No Sessions Found
        </Text>

        <Text style={styles.emptyText}>
          Try another search or select a different category.
        </Text>

        <Pressable
          style={styles.resetButton}
          onPress={clearFilters}
        >
          <Text style={styles.resetButtonText}>
            Clear Filters
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={isError && sessions.length === 0 ? [] : filteredSessions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderSession}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              void refetch();
            }}
            tintColor="#C17A91"
            colors={['#641F35']}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <Text style={styles.eyebrow}>
                  WELCOME TO TUTORHUB
                </Text>

                <Text style={styles.heading}>
                  Explore Sessions
                </Text>

                <Text style={styles.subtitle}>
                  Find a tutoring session that fits your learning needs.
                </Text>
              </View>

              <View style={styles.logo}>
                <Text style={styles.logoText}>TH</Text>
              </View>
            </View>

            <TextInput
              style={styles.searchInput}
              placeholder="Search subjects or tutors..."
              placeholderTextColor="#89858F"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            <View style={styles.filterHeader}>
              <Text style={styles.sectionTitle}>
                Categories
              </Text>

              <Pressable onPress={clearFilters}>
                <Text style={styles.clearText}>
                  Clear Filters
                </Text>
              </Pressable>
            </View>

            <View style={styles.categoryContainer}>
              {categories.map((category) => {
                const isSelected = selectedCategory === category;

                return (
                  <Pressable
                    key={category}
                    style={[
                      styles.categoryButton,
                      isSelected && styles.selectedCategory,
                    ]}
                    onPress={() => setSelectedCategory(category)}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        isSelected && styles.selectedCategoryText,
                      ]}
                    >
                      {category}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.sessionsHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Available Sessions
                </Text>

                <Text style={styles.countText}>
                  {filteredSessions.length} sessions available
                </Text>
              </View>

              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>
                  {filteredSessions.length}
                </Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={renderEmptyContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111116',
  },

  listContent: {
    paddingBottom: 30,
    flexGrow: 1,
  },

  header: {
    backgroundColor: '#191747',
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 23,
    marginHorizontal: -16,
    marginTop: -16,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerContent: {
    flex: 1,
    paddingRight: 10,
  },

  eyebrow: {
    color: '#F2A93B',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.3,
    marginBottom: 6,
  },

  heading: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#D0CEDF',
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18,
  },

  logo: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#641F35',
    borderWidth: 1,
    borderColor: '#A14B68',
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  searchInput: {
    backgroundColor: '#211E25',
    borderWidth: 1,
    borderColor: '#38313C',
    borderRadius: 25,
    paddingHorizontal: 17,
    paddingVertical: 13,
    fontSize: 13,
    color: '#F3F1F3',
    marginBottom: 22,
  },

  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionTitle: {
    color: '#F3F1F3',
    fontSize: 16,
    fontWeight: 'bold',
  },

  clearText: {
    color: '#C17A91',
    fontSize: 12,
    fontWeight: '600',
  },

  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    marginBottom: 25,
  },

  categoryButton: {
    backgroundColor: '#211E25',
    borderWidth: 1,
    borderColor: '#38313C',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 20,
  },

  selectedCategory: {
    backgroundColor: '#191747',
    borderColor: '#46418B',
  },

  categoryText: {
    color: '#C1BDC6',
    fontSize: 12,
    fontWeight: '600',
  },

  selectedCategoryText: {
    color: '#FFFFFF',
  },

  sessionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  countText: {
    color: '#89858F',
    fontSize: 11,
    marginTop: 5,
  },

  countBadge: {
    backgroundColor: '#211E25',
    borderWidth: 1,
    borderColor: '#641F35',
    minWidth: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },

  countBadgeText: {
    color: '#C17A91',
    fontWeight: 'bold',
    fontSize: 12,
  },

  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: '#211E25',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#38313C',
  },

  emptyIcon: {
    fontSize: 36,
    color: '#C17A91',
    marginBottom: 10,
  },

  emptyTitle: {
    color: '#F3F1F3',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 7,
  },

  emptyText: {
    color: '#A5A1AA',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
  },

  resetButton: {
    backgroundColor: '#641F35',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 9,
    marginTop: 18,
  },

  resetButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
