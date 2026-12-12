import React from 'react';
import {
    Modal,
    View,
    Image,
    TouchableOpacity,
    Dimensions,
    StyleSheet,
    Text,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

// Install expo-video with: npx expo install expo-video
let VideoView: any = null;
let useVideoPlayer: any = null;
try {
    const expoVideo = require('expo-video');
    VideoView = expoVideo.VideoView;
    useVideoPlayer = expoVideo.useVideoPlayer;
} catch {
    // expo-video not installed — video will render a placeholder
}

interface Announcement {
    mediaUrl: string;
    mediaType: 'IMAGE' | 'VIDEO';
    deepLink?: string;
}

interface AnnouncementModalProps {
    visible: boolean;
    onDismiss: () => void;
    announcement: Announcement | null;
}

const { width: screenWidth } = Dimensions.get('window');

// Inner component for video — only rendered when expo-video is available
function VideoMedia({ mediaUrl }: { mediaUrl: string }) {
    const player = useVideoPlayer(mediaUrl, (p: any) => {
        p.loop = true;
        p.play();
    });

    return (
        <VideoView
            player={player}
            style={{ width: screenWidth, height: screenWidth * 1.2 }}
            contentFit="contain"
        />
    );
}

// Placeholder shown when expo-video is not installed
function VideoPlaceholder({ mediaUrl }: { mediaUrl: string }) {
    return (
        <View style={styles.videoPlaceholder}>
            <Text style={styles.videoPlaceholderIcon}>▶</Text>
            <Text style={styles.videoPlaceholderText} numberOfLines={3}>
                {mediaUrl}
            </Text>
            <Text style={styles.videoPlaceholderHint}>
                Install expo-video:{'\n'}npx expo install expo-video
            </Text>
        </View>
    );
}

export function AnnouncementModal({ visible, onDismiss, announcement }: AnnouncementModalProps) {
    const insets = useSafeAreaInsets();

    if (!announcement) return null;

    const { mediaUrl, mediaType, deepLink } = announcement;

    const handleMediaPress = () => {
        if (deepLink) {
            onDismiss();
            router.push(deepLink as any);
        }
    };

    const mediaContent =
        mediaType === 'VIDEO' ? (
            useVideoPlayer && VideoView ? (
                <VideoMedia mediaUrl={mediaUrl} />
            ) : (
                <VideoPlaceholder mediaUrl={mediaUrl} />
            )
        ) : (
            <Image
                source={{ uri: mediaUrl }}
                style={{ width: screenWidth, height: screenWidth * 1.2, resizeMode: 'contain' }}
            />
        );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onDismiss}
            statusBarTranslucent
        >
            <View style={styles.backdrop}>
                {/* Media — tappable when deepLink is provided */}
                <View style={styles.mediaContainer}>
                    {deepLink ? (
                        <TouchableOpacity activeOpacity={0.9} onPress={handleMediaPress}>
                            {mediaContent}
                        </TouchableOpacity>
                    ) : (
                        mediaContent
                    )}
                </View>

                {/* Dismiss button */}
                <TouchableOpacity
                    onPress={onDismiss}
                    style={[
                        styles.dismissButton,
                        { top: Math.max(insets.top + 12, 50) },
                    ]}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    accessibilityLabel="Close announcement"
                    accessibilityRole="button"
                >
                    <Text style={styles.dismissIcon}>✕</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.92)',
    },
    mediaContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dismissButton: {
        position: 'absolute',
        right: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dismissIcon: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
        lineHeight: 18,
        textAlign: 'center',
    },
    videoPlaceholder: {
        width: screenWidth,
        height: screenWidth * 1.2,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    videoPlaceholderIcon: {
        fontSize: 48,
        color: 'rgba(255,255,255,0.4)',
        marginBottom: 16,
    },
    videoPlaceholderText: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 11,
        textAlign: 'center',
        marginBottom: 20,
    },
    videoPlaceholderHint: {
        color: 'rgba(255,255,255,0.3)',
        fontSize: 11,
        textAlign: 'center',
        lineHeight: 18,
    },
});
