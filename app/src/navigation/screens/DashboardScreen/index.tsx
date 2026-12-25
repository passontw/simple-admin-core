import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useAppSelector } from '@/navigation/store/hooks';

export default function DashboardScreen() {
  const { user } = useAppSelector((state) => state.auth);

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
});
