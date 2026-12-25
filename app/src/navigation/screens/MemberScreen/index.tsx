import { StyleSheet, View } from 'react-native';
import { Button, Card, Text, useTheme, type MD2Theme } from 'react-native-paper';

import { Screen } from '@/components/Screen';
import { spacing, typography } from '@/constants/tokens';
import { useAppDispatch, useAppSelector } from '@/navigation/store/hooks';
import { signOutAction } from '@/navigation/store/actions/authActions';

export default function MemberScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { colors } = useTheme<MD2Theme>();

  const handleLogout = () => {
    dispatch(signOutAction());
  };

  return (
    <Screen title="會員" titleTestID="member-title">
      <Card>
        <Card.Content style={styles.cardContent}>
          <Text style={typography.h6}>個人資訊</Text>
          {user?.id !== undefined && (
            <View testID="member-user-info" style={styles.userInfo}>
              <View style={styles.infoRow}>
                <Text style={[typography.body2, { color: colors.placeholder }]}>ID</Text>
                <Text>{user.id}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[typography.body2, { color: colors.placeholder }]}>帳號</Text>
                <Text>{user.username}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[typography.body2, { color: colors.placeholder }]}>暱稱</Text>
                <Text>{user.nickname}</Text>
              </View>
            </View>
          )}

          <Button testID="logout-button" mode="contained" buttonColor={colors.error} onPress={handleLogout}>
            登出
          </Button>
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
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
