import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme, Card, Divider } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import Avatar from '../components/Avatar';

const Profile = ({ navigation }) => {
  const theme = useTheme();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigation.replace('Login');
  };

  return (
    <View style={[style.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Profile" onBack={() => navigation.goBack()} />

      <View style={style.content}>
        
        {/* Profile Card */}
        <Card style={style.card}>
          <Card.Content style={style.cardContent}>
            <View style={style.avatarContainer}>
              <Avatar 
                name={user?.username || 'User'} 
                isOnline={true} 
                size={96} 
              />
            </View>

            <Text variant="headlineMedium" style={[style.username, { color: theme.colors.text }]}>
              {user?.username || 'Username'}
            </Text>
            
            <Text variant="bodyLarge" style={[style.email, { color: theme.colors.onSurfaceVariant }]}>
              {user?.email || 'email@example.com'}
            </Text>
          </Card.Content>
        </Card>

        {/* Account Details */}
        <Card style={style.detailsCard}>
          <Card.Content>
            <Text variant="titleMedium" style={[style.sectionTitle, { color: theme.colors.primary }]}>
              Account Information
            </Text>
            
            <View style={style.detailRow}>
              <MaterialCommunityIcons name="account-circle-outline" size={22} color={theme.colors.onSurfaceVariant} />
              <View style={style.detailTextContainer}>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Username</Text>
                <Text variant="bodyLarge" style={{ color: theme.colors.text, fontWeight: '600' }}>{user?.username}</Text>
              </View>
            </View>

            <Divider style={style.divider} />

            <View style={style.detailRow}>
              <MaterialCommunityIcons name="email-outline" size={22} color={theme.colors.onSurfaceVariant} />
              <View style={style.detailTextContainer}>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Email Address</Text>
                <Text variant="bodyLarge" style={{ color: theme.colors.text, fontWeight: '600' }}>{user?.email}</Text>
              </View>
            </View>

            <Divider style={style.divider} />

            <View style={style.detailRow}>
              <MaterialCommunityIcons name="circle-double" size={22} color={theme.colors.success} />
              <View style={style.detailTextContainer}>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Presence Status</Text>
                <Text variant="bodyLarge" style={{ color: theme.colors.success, fontWeight: '700' }}>Online</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {style.logoutButton && (
          <Button
            mode="contained-tonal"
            onPress={handleLogout}
            icon="logout"
            buttonColor={theme.colors.errorContainer}
            textColor={theme.colors.onErrorContainer}
            style={style.logoutButton}
            labelStyle={style.buttonLabel}
          >
            Log Out
          </Button>
        )}
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    borderRadius: 16,
    marginBottom: 20,
    elevation: 1,
  },
  cardContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  username: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  email: {
    marginTop: 4,
    opacity: 0.8,
  },
  detailsCard: {
    width: '100%',
    borderRadius: 16,
    marginBottom: 24,
    elevation: 1,
  },
  sectionTitle: {
    fontWeight: '700',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailTextContainer: {
    marginLeft: 16,
  },
  divider: {
    marginVertical: 10,
  },
  logoutButton: {
    width: '100%',
    paddingVertical: 4,
    borderRadius: 10,
  },
  buttonLabel: {
    fontWeight: '700',
    fontSize: 16,
  },
});

export default Profile;
