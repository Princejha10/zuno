import { StyleSheet } from 'react-native';

export const COLORS = {
  primary: '#4A90E2', // Soft Blue
  secondary: '#A78BFA', // Light Purple
  background: '#F8FAFC', // Off-white
  surface: '#FFFFFF', // White cards
  textDark: '#1E293B',
  textLight: '#64748B',
  success: '#22C55E', // Green
  danger: '#EF4444', // Red
  border: '#E2E8F0',
};

export const SIZES = {
  radius: 16,
  padding: 20,
  base: 8,
};

export const SHADOWS = StyleSheet.create({
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  light: {
    shadowColor: '#4A90E2',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  }
});
