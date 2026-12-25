import React from 'react';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Text } from '@/components/atoms';
import type {
  AppTabsParamList,
  JournalStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { PlaceholderScreen } from './PlaceholderScreen';

// Onglet Courses
export function ShoppingScreen({
  navigation,
}: BottomTabScreenProps<AppTabsParamList, 'Shopping'>) {
  return (
    <PlaceholderScreen title="Courses" onBack={() => navigation.goBack()} />
  );
}

// Onglet Carnet
export function JournalScreen({
  navigation,
}: NativeStackScreenProps<JournalStackParamList, 'JournalList'>) {
  return (
    <PlaceholderScreen title="Carnet" onBack={() => navigation.goBack()} />
  );
}

export function JournalNewEntryScreen({
  navigation,
}: NativeStackScreenProps<JournalStackParamList, 'JournalNewEntry'>) {
  return (
    <PlaceholderScreen
      title="Nouvelle entrée"
      onBack={() => navigation.goBack()}
    />
  );
}

export function JournalEntryDetailScreen({
  navigation,
  route,
}: NativeStackScreenProps<JournalStackParamList, 'JournalEntryDetail'>) {
  return (
    <PlaceholderScreen title="Entrée" onBack={() => navigation.goBack()}>
      <Text muted>Entrée : {route.params.entryId}</Text>
    </PlaceholderScreen>
  );
}

// Écrans racine
export function ScanScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Scan'>) {
  return (
    <PlaceholderScreen
      title="Scanner un QR code"
      onBack={() => navigation.goBack()}
      safeBottom
    />
  );
}
