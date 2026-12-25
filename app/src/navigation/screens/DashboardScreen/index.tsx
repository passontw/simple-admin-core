import { StyleSheet, View, Pressable } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useAppDispatch, useAppSelector } from '@/navigation/store/hooks';
import { signOutAction } from '@/navigation/store/actions/authActions';

export default function DashboardScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(signOutAction());
  };

  return (
    <View style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText testID="dashboard-title" type="title">儀表板</ThemedText>
      </ThemedView>

      <ThemedView style={styles.userCard}>
        <ThemedText type="subtitle">歡迎回來{user?.nickname ? `，${user.nickname}` : ''}</ThemedText>
        {user?.id !== undefined && (
          <ThemedView testID="dashboard-user-info" style={styles.userInfo}>
            <ThemedText>ID: {user.id}</ThemedText>
            <ThemedText>帳號: {user.username}</ThemedText>
            <ThemedText>暱稱: {user.nickname}</ThemedText>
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
  userCard: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  userInfo: {
    gap: 8,
    paddingTop: 8,
    backgroundColor: 'transparent',
  },
  logoutButton: {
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
