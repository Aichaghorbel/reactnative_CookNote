import React, { useRef, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Spinner, Text } from '@/components/atoms';
import { useTranslation } from '@/i18n';
import { persistPhoto } from '@/services/photoStorage';
import { showDialog } from '@/store/useDialogStore';
import { useTheme } from '@/theme';

type Props = {
  photoUri: string;
  onChange: (uri: string) => void;
  label?: string;
  helperText?: string;
  error?: string;
};

const isDisplayableUri = (uri: string): boolean =>
  uri.startsWith('file://') ||
  uri.startsWith('content://') ||
  uri.startsWith('http://') ||
  uri.startsWith('https://');

export function PhotoPicker({
  photoUri,
  onChange,
  label,
  helperText,
  error,
}: Props) {
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const resolvedHelper = helperText ?? t.photoSavedHint;
  const cameraRef = useRef<Camera | null>(null);
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();

  const [sourceSheetOpen, setSourceSheetOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [busy, setBusy] = useState(false);

  const saveAndApply = async (rawUri: string) => {
    setBusy(true);
    try {
      const persisted = await persistPhoto(rawUri);
      onChange(persisted);
    } catch {
      showDialog(t.photoErrorTitle, t.photoErrorMsg);
    } finally {
      setBusy(false);
    }
  };

  const handleOpenGallery = async () => {
    setSourceSheetOpen(false);
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        quality: 0.8,
      });
      if (result.didCancel) {
        return;
      }
      if (result.errorCode) {
        showDialog(
          t.galleryUnavailableTitle,
          result.errorMessage ?? t.galleryErrorMsg,
        );
        return;
      }
      const assetUri = result.assets?.[0]?.uri;
      if (assetUri) {
        await saveAndApply(assetUri);
      }
    } catch {
      showDialog(t.galleryUnavailableTitle, t.galleryErrorMsg);
    }
  };

  const handleOpenCamera = async () => {
    setSourceSheetOpen(false);
    setPermissionDenied(false);
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) {
        setPermissionDenied(true);
        return;
      }
    }
    setCameraOpen(true);
  };

  const handleCapture = async () => {
    if (!cameraRef.current || busy) {
      return;
    }
    setBusy(true);
    try {
      const photo = await cameraRef.current.takePhoto();
      const rawUri = photo.path.startsWith('file://')
        ? photo.path
        : `file://${photo.path}`;
      const persisted = await persistPhoto(rawUri);
      setCameraOpen(false);
      onChange(persisted);
    } catch {
      showDialog(t.cameraErrorTitle, t.cameraErrorMsg);
    } finally {
      setBusy(false);
    }
  };

  const hasPhoto = isDisplayableUri(photoUri);

  return (
    <View style={{ gap: spacing.xs + 4 }}>
      {label ? (
        <Text
          variant="caption"
          style={[styles.label, { color: colors.textMuted }]}
        >
          {label}
        </Text>
      ) : null}

      {hasPhoto ? (
        <View
          style={[
            styles.previewBox,
            {
              backgroundColor: colors.background,
              borderColor: error ? colors.danger : colors.border,
              borderRadius: radius.lg,
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.changePhoto}
            onPress={() => setSourceSheetOpen(true)}
          >
            <Image
              source={{ uri: photoUri }}
              style={styles.previewImage}
              resizeMode="cover"
              accessibilityLabel="Photo sélectionnée"
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.removePhoto}
            hitSlop={8}
            onPress={() => onChange('')}
            style={[
              styles.removeBadge,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.removeText, { color: colors.danger }]}>×</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.changePhoto}
            onPress={() => setSourceSheetOpen(true)}
            style={styles.changePill}
          >
            <Text variant="caption" style={styles.changePillText}>
              {t.changePhoto}
            </Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.addPhoto}
          disabled={busy}
          onPress={() => setSourceSheetOpen(true)}
          style={({ pressed }) => [
            styles.emptyBox,
            {
              backgroundColor: colors.background,
              borderColor: error ? colors.danger : colors.border,
              borderRadius: radius.lg,
              padding: spacing.lg,
              gap: spacing.xs + 2,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          {busy ? (
            <Spinner label={t.savingPhoto} />
          ) : (
            <>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.surfaceAlt },
                ]}
              >
                <Text style={styles.emptyEmoji}>📷</Text>
              </View>
              <Text variant="body" style={styles.emptyTitle}>
                {t.addPhoto}
              </Text>
              <Text variant="caption" muted style={styles.centerText}>
                {t.addPhotoHint}
              </Text>
            </>
          )}
        </Pressable>
      )}

      {permissionDenied ? (
        <View
          style={[
            styles.permissionCard,
            {
              backgroundColor: colors.surfaceAlt,
              borderColor: colors.danger,
              borderRadius: radius.md,
              padding: spacing.sm + 2,
              gap: spacing.xs,
            },
          ]}
        >
          <Text variant="caption" style={{ color: colors.danger }}>
            {t.photoPermissionDeniedMsg}
          </Text>
          <Button
            variant="secondary"
            title={t.openSettings}
            onPress={() => Linking.openSettings()}
            style={styles.settingsBtn}
          />
        </View>
      ) : null}

      {error ? (
        <Text variant="caption" style={{ color: colors.danger }}>
          {error}
        </Text>
      ) : (
        <Text variant="caption" muted>
          {resolvedHelper}
        </Text>
      )}

      {/* Feuille de choix Caméra / Galerie */}
      <Modal
        visible={sourceSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSourceSheetOpen(false)}
      >
        <View style={styles.sheetRoot}>
          <Pressable
            style={[StyleSheet.absoluteFill, styles.sheetBackdrop]}
            accessibilityLabel={t.close}
            onPress={() => setSourceSheetOpen(false)}
          />
          <View
            style={[
              styles.sheetCard,
              {
                backgroundColor: colors.surface,
                borderTopLeftRadius: radius.lg + 6,
                borderTopRightRadius: radius.lg + 6,
                paddingHorizontal: spacing.lg,
                paddingTop: spacing.sm + 2,
                paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.sm,
                gap: spacing.md,
              },
            ]}
          >
            <View
              style={[styles.sheetHandle, { backgroundColor: colors.border }]}
            />
            <View style={{ gap: 2 }}>
              <Text variant="subtitle">{t.addPhoto}</Text>
              <Text variant="caption" muted>
                {t.chooseImageSource}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.camera}
              onPress={handleOpenCamera}
              style={({ pressed }) => [
                styles.optionRow,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  padding: spacing.md,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.optionIconBox,
                  { backgroundColor: colors.surfaceAlt, borderRadius: radius.md },
                ]}
              >
                <Text style={styles.optionEmoji}>📷</Text>
              </View>
              <View style={styles.optionText}>
                <Text variant="body" style={styles.optionTitle}>
                  {t.camera}
                </Text>
                <Text variant="caption" muted>
                  {t.cameraHint}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: colors.primary }]}>›</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.gallery}
              onPress={handleOpenGallery}
              style={({ pressed }) => [
                styles.optionRow,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  padding: spacing.md,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.optionIconBox,
                  { backgroundColor: colors.surfaceAlt, borderRadius: radius.md },
                ]}
              >
                <Text style={styles.optionEmoji}>🖼️</Text>
              </View>
              <View style={styles.optionText}>
                <Text variant="body" style={styles.optionTitle}>
                  {t.gallery}
                </Text>
                <Text variant="caption" muted>
                  {t.galleryHint}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: colors.primary }]}>›</Text>
            </Pressable>

            <Button
              variant="secondary"
              title={t.cancel}
              onPress={() => setSourceSheetOpen(false)}
            />
          </View>
        </View>
      </Modal>

      {/* Modale Caméra VisionCamera */}
      <Modal
        visible={cameraOpen}
        animationType="slide"
        onRequestClose={() => setCameraOpen(false)}
      >
        <View style={styles.cameraContainer}>
          {device ? (
            <Camera
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              device={device}
              isActive={cameraOpen}
              photo
            />
          ) : (
            <View style={styles.noDevice}>
              <Text style={styles.noDeviceText}>{t.noBackCamera}</Text>
            </View>
          )}

          <View
            style={[
              styles.cameraTopBar,
              { paddingTop: Math.max(insets.top, spacing.md) },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.close}
              hitSlop={10}
              onPress={() => setCameraOpen(false)}
              style={styles.closeCameraBtn}
            >
              <Text style={styles.closeCameraText}>×</Text>
            </Pressable>
          </View>

          <View
            style={[
              styles.cameraBottomBar,
              { paddingBottom: Math.max(insets.bottom, spacing.lg) },
            ]}
          >
            {device ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Prendre la photo"
                disabled={busy}
                onPress={handleCapture}
                style={({ pressed }) => [
                  styles.shutterOuter,
                  { opacity: busy ? 0.5 : pressed ? 0.8 : 1 },
                ]}
              >
                <View style={styles.shutterInner} />
              </Pressable>
            ) : (
              <Button
                variant="secondary"
                title={t.close}
                onPress={() => setCameraOpen(false)}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: '600',
  },
  previewBox: {
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: 196,
  },
  removeBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  removeText: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 22,
    marginTop: -1,
  },
  changePill: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  changePillText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  emptyBox: {
    minHeight: 148,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEmoji: {
    fontSize: 26,
  },
  emptyTitle: {
    fontWeight: '700',
  },
  centerText: {
    textAlign: 'center',
  },
  permissionCard: {
    borderWidth: 1,
  },
  settingsBtn: {
    minHeight: 38,
  },
  sheetRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  sheetCard: {
    elevation: 16,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: 2,
    marginBottom: 4,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 12,
  },
  optionIconBox: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionEmoji: {
    fontSize: 22,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontWeight: '700',
  },
  chevron: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 26,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'space-between',
  },
  noDevice: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  noDeviceText: {
    color: '#FFFFFF',
    textAlign: 'center',
  },
  cameraTopBar: {
    paddingHorizontal: 16,
    alignItems: 'flex-start',
  },
  closeCameraBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeCameraText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 28,
    marginTop: -2,
  },
  cameraBottomBar: {
    alignItems: 'center',
    paddingTop: 16,
  },
  shutterOuter: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FFFFFF',
  },
});
