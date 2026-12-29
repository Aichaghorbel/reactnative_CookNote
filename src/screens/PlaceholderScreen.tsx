import React, { ReactNode } from 'react';
import { Text } from '@/components/atoms';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';

type Props = {
  title: string;
  onBack?: () => void;
  headerRight?: ReactNode;
  safeBottom?: boolean;
  children?: ReactNode;
};

export function PlaceholderScreen({
  title,
  onBack,
  headerRight,
  safeBottom = false,
  children,
}: Props) {
  return (
    <AppLayout
      header={<Header title={title} onBack={onBack} right={headerRight} />}
      safeBottom={safeBottom}
    >
      {children ?? <Text muted>Écran à implémenter.</Text>}
    </AppLayout>
  );
}