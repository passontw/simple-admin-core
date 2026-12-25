import { StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';

import { Screen } from '@/components/Screen';
import { spacing, typography } from '@/constants/tokens';
import { useAppSelector } from '@/navigation/store/hooks';

export default function DashboardScreen() {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <Screen title="儀表板" titleTestID="dashboard-title">
      <Card>
        <Card.Content style={styles.cardContent}>
          <Text style={typography.h6}>歡迎回來{user?.nickname ? `，${user.nickname}` : ''}</Text>
          {user?.id !== undefined && (
            <View testID="dashboard-user-info" style={styles.userInfo}>
              <Text>ID: {user.id}</Text>
              <Text>帳號: {user.username}</Text>
              <Text>暱稱: {user.nickname}</Text>
            </View>
          )}
        </Card.Content>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardContent: {
    gap: spacing(1.5),
  },
  userInfo: {
    gap: spacing(1),
  },
});
