import { StyleSheet, View, Pressable } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useAppDispatch, useAppSelector } from '@/navigation/store/hooks';
import { signOutAction } from '@/navigation/store/actions/authActions';

export default function MemberScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(signOutAction());
  };

  return (
    <View style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText testID="member-title" type="title">會員</ThemedText>
      </ThemedView>

      <ThemedView style={styles.profileCard}>
        <ThemedText type="subtitle">個人資訊</ThemedText>
        {user?.id !== undefined && (
          <ThemedView testID="member-user-info" style={styles.infoList}>
            <ThemedView style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>ID</ThemedText>
              <ThemedText style={styles.infoValue}>{user.id}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>帳號</ThemedText>
              <ThemedText style={styles.infoValue}>{user.username}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>暱稱</ThemedText>
              <ThemedText style={styles.infoValue}>{user.nickname}</ThemedText>
            </ThemedView>
          </ThemedView>
        )}
      </ThemedView>

      <Pressable
        testID="logout-button"
        style={({ pressed }) => [
          styles.logoutButton,
          pressed && styles.logoutButtonPressed,
        ]}
        onPress={handleLogout}
      >
        <ThemedText style={styles.logoutButtonText}>登出</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#f5f5f5',
  },
  header: {
    marginBottom: 24,
    backgroundColor: 'transparent',
  },
  profileCard: {
    padding: 20,
    borderRadius: 12,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  infoList: {
    gap: 12,
    backgroundColor: 'transparent',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'transparent',
    paddingVertical: 4,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '400',
  },
  logoutButton: {
    marginTop: 24,
    backgroundColor: '#FF3B30',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  logoutButtonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
