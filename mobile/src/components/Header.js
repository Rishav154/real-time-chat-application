import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, useTheme } from 'react-native-paper';

const Header = ({ title, subtitle, onBack, actions = [], avatar }) => {
  const theme = useTheme();

  return (
    <Appbar.Header style={{ backgroundColor: theme.colors.surface }} mode="center-aligned">
      {onBack && (
        <Appbar.BackAction 
          onPress={onBack} 
          color={theme.colors.onSurface} 
        />
      )}
      
      {avatar && (
        <View style={style.avatarContainer}>
          {avatar}
        </View>
      )}

      <Appbar.Content 
        title={title} 
        subtitle={subtitle}
        titleStyle={[style.title, { color: theme.colors.text }]}
        subtitleStyle={[style.subtitle, { color: theme.colors.onSurfaceVariant }]}
      />

      {actions.map((action, index) => (
        <Appbar.Action
          key={index}
          icon={action.icon}
          onPress={action.onPress}
          disabled={action.disabled}
          color={action.color || theme.colors.onSurface}
        />
      ))}
    </Appbar.Header>
  );
};

const style = StyleSheet.create({
  avatarContainer: {
    marginLeft: 8,
    marginRight: 4,
  },
  title: {
    fontWeight: '700',
    fontSize: 18,
  },
  subtitle: {
    fontSize: 12,
  },
});

export default React.memo(Header);
