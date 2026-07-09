/* eslint-disable react/no-unstable-nested-components */
import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { List, Switch, useTheme, Card, Text } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useThemeMode } from '../context/ThemeContext';
import Header from '../components/Header';

const Settings = ({ navigation }) => {
  const theme = useTheme();
  const { isDarkMode, toggleTheme } = useThemeMode();

  return (
    <View style={[style.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Settings" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={style.scrollContainer}>
        
        {/* Theme Settings Card */}
        <Text variant="titleSmall" style={[style.sectionTitle, { color: theme.colors.primary }]}>
          APPEARANCE
        </Text>
        <Card style={style.card}>
          <Card.Content style={style.cardContent}>
            <List.Item
              title="Dark Mode"
              description="Switch between light and dark themes"
              left={(props) => (
                <View style={style.iconContainer}>
                  <MaterialCommunityIcons 
                    name="theme-light-dark" 
                    size={24} 
                    color={theme.colors.onSurfaceVariant} 
                  />
                </View>
              )}
              right={() => (
                <Switch 
                  value={isDarkMode} 
                  onValueChange={toggleTheme} 
                  color={theme.colors.primary}
                />
              )}
            />
          </Card.Content>
        </Card>

        {/* Mock Notification Settings Card */}
        <Text variant="titleSmall" style={[style.sectionTitle, { color: theme.colors.primary }]}>
          PREFERENCES
        </Text>
        <Card style={style.card}>
          <Card.Content style={style.cardContent}>
            <List.Item
              title="Push Notifications"
              description="Receive alerts for new messages"
              left={(props) => (
                <View style={style.iconContainer}>
                  <MaterialCommunityIcons 
                    name="bell-outline" 
                    size={24} 
                    color={theme.colors.onSurfaceVariant} 
                  />
                </View>
              )}
              right={() => (
                <Switch 
                  value={true} 
                  disabled
                  color={theme.colors.primary}
                />
              )}
            />
            <List.Item
              title="Media Auto-Download"
              description="Download images over mobile network"
              left={(props) => (
                <View style={style.iconContainer}>
                  <MaterialCommunityIcons 
                    name="download-outline" 
                    size={24} 
                    color={theme.colors.onSurfaceVariant} 
                  />
                </View>
              )}
              right={() => (
                <Switch 
                  value={false} 
                  disabled
                  color={theme.colors.primary}
                />
              )}
            />
          </Card.Content>
        </Card>

        {/* Help & Support Card */}
        <Text variant="titleSmall" style={[style.sectionTitle, { color: theme.colors.primary }]}>
          SUPPORT
        </Text>
        <Card style={style.card}>
          <Card.Content style={style.cardContent}>
            <List.Item
              title="Version"
              description="1.0.0 (Internship Release)"
              left={(props) => (
                <View style={style.iconContainer}>
                  <MaterialCommunityIcons 
                    name="information-outline" 
                    size={24} 
                    color={theme.colors.onSurfaceVariant} 
                  />
                </View>
              )}
            />
            <List.Item
              title="Terms of Service & Privacy Policy"
              left={(props) => (
                <View style={style.iconContainer}>
                  <MaterialCommunityIcons 
                    name="shield-check-outline" 
                    size={24} 
                    color={theme.colors.onSurfaceVariant} 
                  />
                </View>
              )}
            />
          </Card.Content>
        </Card>

      </ScrollView>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginLeft: 4,
    marginBottom: 8,
    marginTop: 16,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 1,
    marginBottom: 8,
  },
  cardContent: {
    padding: 0,
    paddingVertical: 4,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
    height: 40,
  },
});

export default Settings;
