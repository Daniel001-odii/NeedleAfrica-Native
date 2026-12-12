import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ViewShot, { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { CloseCircle, Edit2, ExportCurve, TickCircle } from 'iconsax-react-native';

const THANK_YOU_TEMPLATE = require('../../assets/orders/thank_you_template.webp');
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = Math.min(SCREEN_WIDTH - 36, 380);
const TEMPLATE_ASPECT_RATIO = 720 / 901;

export interface ThankYouOrderInfo {
  id: string;
  styleName?: string | null;
  customerName?: string | null;
  styleImage?: string | null;
}

interface OrderThankYouModalProps {
  visible: boolean;
  order: ThankYouOrderInfo | null;
  designerName: string;
  onClose: () => void;
  onShared?: () => void;
}

const DEFAULT_MESSAGE =
  'Thank you for trusting us with your style! Every stitch was crafted with love—hope you love wearing it as much as we loved making it.';
const MAX_NOTE_LENGTH = 150;

export const OrderThankYouModal: React.FC<OrderThankYouModalProps> = ({
  visible,
  order,
  designerName,
  onClose,
  onShared,
}) => {
  const viewShotRef = useRef<React.ComponentRef<typeof ViewShot>>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const [note, setNote] = useState(DEFAULT_MESSAGE);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    if (visible) {
      setNote(DEFAULT_MESSAGE);
      setIsEditingNote(false);
    }
  }, [visible, order?.id]);

  if (!order) return null;

  const clientName = (order.customerName || '').trim() || 'Valued Client';

  const handleShare = async () => {
    if (isSharing || !viewShotRef.current) return;
    setIsSharing(true);
    setIsEditingNote(false);

    try {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );

      const uri = await captureRef(viewShotRef, {
        format: 'png',
        quality: 1.0,
        result: 'tmpfile',
      });

      if (uri && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(uri, {
          UTI: 'public.png',
          mimeType: 'image/png',
          dialogTitle: `Thank You Card for ${clientName}`,
        });
        onShared?.();
      }
    } catch (error) {
      console.error('[OrderThankYouModal] Share failed:', error);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
        style={styles.backdrop}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Capturable Template Card + Top-Right Close Button */}
          <View style={styles.cardOuterWrap}>
            <ViewShot
              ref={viewShotRef}
              options={{ format: 'png', quality: 1.0, result: 'tmpfile' }}
              style={styles.cardShadowWrap}
            >
            <View style={styles.card}>
              <Image
                source={THANK_YOU_TEMPLATE}
                style={[StyleSheet.absoluteFill, styles.templateBg]}
                resizeMode="cover"
              />

              {/* Dynamic Overlay Content matching reference layout */}
              <View style={styles.overlayContent} pointerEvents="none">
                <Text
                  style={styles.clientName}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {clientName}
                </Text>

                <Text style={styles.messageText} numberOfLines={6}>
                  {note.trim() || DEFAULT_MESSAGE}
                </Text>

                <View style={styles.signOffBlock}>
                  <Text style={styles.signOffLabel}>With love and appreciation,</Text>
                  <Text
                    style={styles.designerName}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {designerName}
                  </Text>
                </View>
              </View>
            </View>
          </ViewShot>

            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.8}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={styles.cardCloseBtn}
              accessibilityLabel="Close thank you card"
            >
              <CloseCircle size={24} color="#FFFFFF" variant="Bold" />
            </TouchableOpacity>
          </View>

          {/* Optional Quick-Edit Note */}
          {isEditingNote && (
            <View style={styles.editorBox}>
              <TextInput
                value={note}
                onChangeText={setNote}
                multiline
                autoFocus
                maxLength={MAX_NOTE_LENGTH}
                onFocus={() => {
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 120);
                }}
                placeholder="Write a personal thank-you note..."
                placeholderTextColor="rgba(255,255,255,0.45)"
                style={styles.noteInput}
              />
              <Text style={styles.charCounter}>
                {note.length}/{MAX_NOTE_LENGTH}
              </Text>
            </View>
          )}

          {/* Action Controls: Share + Icon-only Edit */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={handleShare}
              disabled={isSharing}
              activeOpacity={0.88}
              style={styles.shareBtn}
            >
              {isSharing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <ExportCurve size={18} color="#FFFFFF" variant="Bold" />
                  <Text style={styles.shareBtnText}>Share with Client</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setIsEditingNote((prev) => !prev)}
              activeOpacity={0.85}
              style={[
                styles.editIconBtn,
                isEditingNote && styles.editIconBtnActive,
              ]}
              accessibilityLabel={isEditingNote ? 'Done editing note' : 'Edit note'}
            >
              {isEditingNote ? (
                <TickCircle size={20} color="#FFFFFF" variant="Bold" />
              ) : (
                <Edit2 size={20} color="#FFFFFF" variant="Bold" />
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(12, 3, 7, 0.82)',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 36,
    gap: 16,
  },
  cardOuterWrap: {
    width: CARD_WIDTH,
    position: 'relative',
  },
  cardShadowWrap: {
    width: CARD_WIDTH,
    borderRadius: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.38,
    shadowRadius: 26,
    elevation: 12,
  },
  cardCloseBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: CARD_WIDTH,
    aspectRatio: TEMPLATE_ASPECT_RATIO,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#2A0812',
  },
  templateBg: {
    width: '100%',
    height: '100%',
  },
  overlayContent: {
    position: 'absolute',
    top: '20.5%',
    left: 24,
    right: 24,
    alignItems: 'center',
    gap: 14,
  },
  clientName: {
    fontFamily: 'Grotesk-Bold',
    fontSize: 28,
    lineHeight: 33,
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  messageText: {
    fontFamily: 'Grotesk-Regular',
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255, 255, 255, 0.92)',
    textAlign: 'center',
    paddingHorizontal: 6,
  },
  signOffBlock: {
    alignItems: 'center',
    gap: 2,
    marginTop: 4,
  },
  signOffLabel: {
    fontFamily: 'Grotesk-Bold',
    fontSize: 13,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  designerName: {
    fontFamily: 'Grotesk-Bold',
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  editorBox: {
    width: CARD_WIDTH,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: 12,
  },
  noteInput: {
    fontFamily: 'Grotesk-Regular',
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
    minHeight: 64,
    textAlignVertical: 'top',
  },
  charCounter: {
    fontFamily: 'Grotesk-Medium',
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'right',
    marginTop: 4,
  },
  actionsRow: {
    width: CARD_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 999,
    backgroundColor: '#FF5678',
  },
  shareBtnText: {
    fontFamily: 'Grotesk-Bold',
    fontSize: 15,
    color: '#FFFFFF',
  },
  editIconBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editIconBtnActive: {
    backgroundColor: '#16A34A',
    borderColor: '#16A34A',
  },
});
