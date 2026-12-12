import { Tabs, router, usePathname } from 'expo-router';
import { View, Image, Text, Animated as RNAnimated, TouchableOpacity, Platform, UIManager } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
    interpolateColor,
    FadeIn,
    FadeOut,
    LinearTransition,
    Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { Home, User, People, Calendar, Messages1 } from 'iconsax-react-native';
import Svg, { Path } from 'react-native-svg';
import { LimitedOfflineBanner } from '../../components/LimitedOfflineBanner';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useUnreadOrderRequests } from '../../hooks/useUnreadOrderRequests';
import { useUnreadChats } from '../../hooks/useUnreadChats';
import { useCatalog } from '../../hooks/useCatalog';
import { useEffect, useState, useRef, useCallback } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { usePostHog } from 'posthog-react-native';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface CustomTabBarProps {
    state: any;
    descriptors: any;
    navigation: any;
    insets: { top: number; right: number; bottom: number; left: number };
    isDark: boolean;
    totalUnread: number;
    unreadChats: number;
    userProfilePicture?: string;
    hideTabBar: boolean;
    onTabPress: (tabName: string) => void;
}

interface CustomTabItemProps {
    isFocused: boolean;
    isDark: boolean;
    label: string;
    iconNode: React.ReactNode;
    activeColor: string;
    onPress: () => void;
    onLayout: (layout: { x: number; y: number; width: number; height: number }) => void;
}

function CustomTabItem({
    isFocused,
    label,
    iconNode,
    activeColor,
    onPress,
    onLayout,
}: CustomTabItemProps) {
    return (
        <Animated.View
            layout={LinearTransition.duration(200).easing(Easing.out(Easing.cubic))}
            onLayout={(e) => onLayout(e.nativeEvent.layout)}
            style={{
                borderRadius: 22,
                overflow: 'hidden',
                backgroundColor: 'transparent',
                zIndex: 1,
            }}
        >
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.75}
                accessibilityRole="tab"
                accessibilityState={{ selected: isFocused }}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: 9,
                    paddingHorizontal: isFocused ? 13 : 10,
                    gap: isFocused ? 6 : 0,
                }}
            >
                {iconNode}
                {isFocused && (
                    <Animated.View
                        entering={FadeIn.duration(160).easing(Easing.out(Easing.cubic))}
                        exiting={FadeOut.duration(120).easing(Easing.in(Easing.cubic))}
                        style={{ overflow: 'hidden' }}
                    >
                        <Text
                            numberOfLines={1}
                            style={{
                                color: activeColor,
                                fontSize: 13,
                                fontWeight: '700',
                                letterSpacing: -0.2,
                            }}
                        >
                            {label}
                        </Text>
                    </Animated.View>
                )}
            </TouchableOpacity>
        </Animated.View>
    );
}

function CustomTabBar({
    state,
    descriptors,
    navigation,
    insets,
    isDark,
    totalUnread,
    unreadChats,
    userProfilePicture,
    hideTabBar,
    onTabPress,
}: CustomTabBarProps) {
    if (hideTabBar) return null;

    const activeRouteKey = state.routes[state.index]?.key;
    const tabLayouts = useRef<Record<string, { x: number; y: number; width: number; height: number }>>({});
    const hasPlaced = useRef(false);

    const indicatorX = useSharedValue(0);
    const indicatorY = useSharedValue(0);
    const indicatorW = useSharedValue(0);
    const indicatorH = useSharedValue(0);
    const indicatorOpacity = useSharedValue(0);

    const moveIndicator = useCallback((layout: { x: number; y: number; width: number; height: number }, animate: boolean) => {
        if (animate) {
            const cfg = { duration: 200, easing: Easing.out(Easing.cubic) };
            indicatorX.value = withTiming(layout.x, cfg);
            indicatorY.value = withTiming(layout.y, cfg);
            indicatorW.value = withTiming(layout.width, cfg);
            indicatorH.value = withTiming(layout.height, cfg);
        } else {
            indicatorX.value = layout.x;
            indicatorY.value = layout.y;
            indicatorW.value = layout.width;
            indicatorH.value = layout.height;
        }
        indicatorOpacity.value = withTiming(1, { duration: 120 });
    }, [indicatorX, indicatorY, indicatorW, indicatorH, indicatorOpacity]);

    const handleTabLayout = useCallback((key: string, layout: { x: number; y: number; width: number; height: number }) => {
        tabLayouts.current[key] = layout;
        if (key === activeRouteKey) {
            moveIndicator(layout, hasPlaced.current);
            hasPlaced.current = true;
        }
    }, [activeRouteKey, moveIndicator]);

    useEffect(() => {
        const layout = tabLayouts.current[activeRouteKey];
        if (layout) {
            moveIndicator(layout, hasPlaced.current);
            hasPlaced.current = true;
        }
    }, [activeRouteKey, moveIndicator]);

    const indicatorAnimatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: indicatorX.value },
            { translateY: indicatorY.value },
        ],
        width: indicatorW.value,
        height: indicatorH.value,
        opacity: indicatorOpacity.value,
    }));

    return (
        <View
            style={{
                width: '100%',
                backgroundColor: isDark ? '#000000' : '#FFFFFF',
                borderTopWidth: 1,
                borderTopColor: isDark ? '#27272a' : '#E5E7EB',
                paddingTop: 12,
                paddingBottom: insets.bottom > 0 ? insets.bottom + 6 : 14,
                elevation: 0,
            }}
        >
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    paddingHorizontal: 12,
                    position: 'relative',
                }}
            >
                {/* Smooth Sliding Active Pill Indicator */}
                <Animated.View
                    pointerEvents="none"
                    style={[
                        {
                            position: 'absolute',
                            borderRadius: 22,
                            backgroundColor: isDark ? 'rgba(255, 86, 120, 0.16)' : 'rgba(255, 86, 120, 0.1)',
                            zIndex: 0,
                        },
                        indicatorAnimatedStyle,
                    ]}
                />
                {state.routes.map((route: any, index: number) => {
                    const isHidden = descriptors[route.key]?.options?.href === null;
                    if (isHidden) return null;

                    const isFocused = state.index === index;
                    const inactiveColor = '#9CA3AF';
                    const activeColor = '#FF5678';

                    let label = 'Home';
                    let iconNode: React.ReactNode = null;

                    if (route.name === 'index') {
                        label = 'Home';
                        iconNode = (
                            <View style={{ position: 'relative' }}>
                                <Home
                                    size={22}
                                    color={isFocused ? activeColor : inactiveColor}
                                    variant={isFocused ? 'Bold' : 'Linear'}
                                />
                                {totalUnread > 0 && (
                                    <View
                                        style={{
                                            position: 'absolute',
                                            top: -5,
                                            right: -8,
                                            minWidth: 16,
                                            height: 16,
                                            borderRadius: 8,
                                            backgroundColor: '#EF4444',
                                            borderWidth: 2,
                                            borderColor: isDark ? '#000000' : '#FFFFFF',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            paddingHorizontal: 2,
                                        }}
                                    >
                                        <Text style={{ fontSize: 9, fontWeight: 'bold', color: 'white', lineHeight: 11 }}>
                                            {totalUnread > 99 ? '99+' : totalUnread}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        );
                    } else if (route.name === 'customers') {
                        label = 'Customers';
                        iconNode = (
                            <People
                                size={22}
                                color={isFocused ? activeColor : inactiveColor}
                                variant={isFocused ? 'Bold' : 'Linear'}
                            />
                        );
                    } else if (route.name === 'orders') {
                        label = 'Orders';
                        iconNode = (
                            <Calendar
                                size={22}
                                color={isFocused ? activeColor : inactiveColor}
                                variant={isFocused ? 'Bold' : 'Linear'}
                            />
                        );
                    } else if (route.name === 'chats') {
                        label = 'Chats';
                        iconNode = (
                            <View style={{ position: 'relative' }}>
                                <Messages1
                                    size={22}
                                    color={isFocused ? activeColor : inactiveColor}
                                    variant={isFocused ? 'Bold' : 'Linear'}
                                />
                                {unreadChats > 0 && (
                                    <View
                                        style={{
                                            position: 'absolute',
                                            top: -5,
                                            right: -8,
                                            minWidth: 16,
                                            height: 16,
                                            borderRadius: 8,
                                            backgroundColor: '#EF4444',
                                            borderWidth: 2,
                                            borderColor: isDark ? '#000000' : '#FFFFFF',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            paddingHorizontal: 2,
                                        }}
                                    >
                                        <Text style={{ fontSize: 9, fontWeight: 'bold', color: 'white', lineHeight: 11 }}>
                                            {unreadChats > 99 ? '99+' : unreadChats}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        );
                    } else if (route.name === 'extras') {
                        label = 'Extras';
                        iconNode = (
                            <Svg width="22" height="22" viewBox="0 0 24 24">
                                <Path
                                    fill={isFocused ? activeColor : 'none'}
                                    stroke={isFocused ? activeColor : inactiveColor}
                                    strokeWidth="1.5"
                                    d="M15.5 6.5a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0Zm6.5 11a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0Zm-13 0a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0Z"
                                />
                            </Svg>
                        );
                    } else if (route.name === 'profile') {
                        label = 'Profile';
                        iconNode = userProfilePicture ? (
                            <Image
                                source={{ uri: userProfilePicture }}
                                style={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: 12,
                                    borderWidth: isFocused ? 1.5 : 0,
                                    borderColor: activeColor,
                                    opacity: isFocused ? 1 : 0.75,
                                }}
                            />
                        ) : (
                            <User
                                size={22}
                                color={isFocused ? activeColor : inactiveColor}
                                variant={isFocused ? 'Bold' : 'Linear'}
                            />
                        );
                    }

                    const onPress = () => {
                        if (route.name === 'chats') {
                            onTabPress('chats');
                            router.push('/chats');
                            return;
                        }

                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            onTabPress(route.name);
                            navigation.navigate(route.name);
                        }
                    };

                    return (
                        <CustomTabItem
                            key={route.key}
                            isFocused={isFocused}
                            isDark={isDark}
                            label={label}
                            iconNode={iconNode}
                            activeColor={activeColor}
                            onPress={onPress}
                            onLayout={(layout) => handleTabLayout(route.key, layout)}
                        />
                    );
                })}
            </View>
        </View>
    );
}

export default function TabLayout() {
    const { user } = useAuth();
    const { isDark } = useTheme();
    const { unreadCount } = useUnreadOrderRequests();
    const { unreadChats } = useUnreadChats();
    const { needsVisibility } = useCatalog();
    const posthog = usePostHog();
    const insets = useSafeAreaInsets();

    const totalUnread = unreadCount + (needsVisibility ? 1 : 0);

    const pathname = usePathname();
    const hideTabBar = [
        '/profile/catalog',
        '/profile/personal',
        '/profile/preferences',
        '/profile/analytics',
        '/profile/backup',
        '/profile/learn',
    ].includes(pathname);

    const [isOffline, setIsOffline] = useState(false);
    const [animation] = useState(new RNAnimated.Value(150)); // Start below screen

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            const offline = state.isConnected === false;
            setIsOffline(offline);

            RNAnimated.spring(animation, {
                toValue: offline ? 0 : 150,
                useNativeDriver: true,
                friction: 8,
                tension: 40,
            }).start();
        });

        return () => unsubscribe();
    }, []);

    return (
        <View className={`flex-1 ${isDark ? 'bg-background-dark' : 'bg-white'}`}>
            {/* <LimitedOfflineBanner /> */}
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <Tabs
                    tabBar={(props) => (
                        <CustomTabBar
                            {...props}
                            isDark={isDark}
                            totalUnread={totalUnread}
                            unreadChats={unreadChats}
                            userProfilePicture={user?.profilePicture}
                            hideTabBar={hideTabBar}
                            onTabPress={(tabName) => {
                                posthog.capture('tab_changed', { tab: tabName });
                            }}
                        />
                    )}
                    screenOptions={{
                        headerShown: false,
                    }}
                >
                    <Tabs.Screen
                        name="index"
                        options={{
                            title: 'Home',
                        }}
                    />

                    <Tabs.Screen
                        name="customers"
                        options={{
                            title: 'Customers',
                        }}
                    />

                    <Tabs.Screen
                        name="orders"
                        options={{
                            title: 'Orders',
                        }}
                    />

                    {/* Chats tab right after Orders */}
                    <Tabs.Screen
                        name="chats"
                        options={{
                            title: 'Chats',
                        }}
                        listeners={{
                            tabPress: (e) => {
                                e.preventDefault();
                                router.push('/chats');
                            },
                        }}
                    />

                    <Tabs.Screen
                        name="extras"
                        options={{
                            title: 'Extras',
                        }}
                    />

                    <Tabs.Screen
                        name="profile"
                        options={{
                            title: 'Profile',
                        }}
                    />
                </Tabs>
            </SafeAreaView>
        </View>
    );
}
