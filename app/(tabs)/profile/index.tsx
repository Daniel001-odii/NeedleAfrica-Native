import React, { useEffect, useState, useCallback } from 'react';
import Constants from 'expo-constants';
import { View, ScrollView, Image, Pressable, Linking, RefreshControl, TouchableOpacity, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import * as StoreReview from 'expo-store-review';
import { Platform } from 'react-native';
import {
    Setting2,
    User,
    MessageQuestion,
    CloudChange,
    Crown,
    ArrowRight2,
    People,
    Gallery,
    Star,
    Chart2,
    Book1,
    Logout,
    MagicStar,
    Flash
} from 'iconsax-react-native';
import { useAuth } from '../../../contexts/AuthContext';
import { Typography } from '../../../components/ui/Typography';
import { SubscriptionModal } from '../../../components/SubscriptionModal';
import { ReferralModal } from '../../../components/ReferralModal';
import { PaygBundleSelectorModal } from '../../../components/PaygBundleSelectorModal';
import { useTheme } from '../../../contexts/ThemeContext';
import { useConfirm } from '../../../contexts/ConfirmContext';
import Svg, { Path } from 'react-native-svg';
import { StoreReviewService } from '../../../services/StoreReviewService';

export default function Profile() {
    const { user, refreshUser, logout } = useAuth();
    const { confirm } = useConfirm();
    const router = useRouter();
    const { isDark } = useTheme();

    const [refreshing, setRefreshing] = useState(false);
    const [isSubscriptionModalVisible, setIsSubscriptionModalVisible] = useState(false);
    const [isReferralModalVisible, setIsReferralModalVisible] = useState(false);
    const [isPaygModalVisible, setIsPaygModalVisible] = useState(false);

    const userIsPro = user?.subscriptionPlan === 'PRO' && user?.subscriptionStatus === 'ACTIVE';
    const planType = user?.currentPlanCode || 'monthly';

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await refreshUser();
        setRefreshing(false);
    }, [refreshUser]);

    useEffect(() => {
        refreshUser();
    }, []);

    // Shared style for the grouping cards
    const cardBaseStyle = isDark
        ? 'bg-[#1C1C1E] border border-white/5'
        : 'bg-white border border-gray-100 shadow-sm shadow-gray-100/50';

    return (
        <View className={`flex-1 ${isDark ? 'bg-black' : 'bg-white'}`}>
            <ScrollView
                contentContainerClassName="p-5 pb-12 pt-6"
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3b82f6" />}
            >
                {/* Reduced User Info Card */}
                <View className="flex-row items-center justify-between mb-5 mt-2 px-1">
                    <View className="flex-row items-center flex-1 mr-3">
                        {user?.profilePicture ? (
                            <Image
                                source={{ uri: user.profilePicture }}
                                className="w-10 h-10 rounded-full mr-3"
                            />
                        ) : (
                            <View className={`w-10 h-10 items-center justify-center mr-3 ${isDark ? 'bg-indigo-900/50' : 'bg-blue-50'} rounded-full`}>
                                <Typography variant="caption" weight="bold" color="primary" className="text-[12px]">
                                    {(user?.username || 'J')[0].toUpperCase()}
                                </Typography>
                            </View>
                        )}
                        <View className="flex-1">
                            <Typography variant="body" weight="bold" className="text-[14px]" numberOfLines={1}>
                                {user?.username || 'Tailor Workspace'}
                            </Typography>
                            <Typography variant="caption" color="gray" className="text-[11px]" numberOfLines={1}>
                                {user?.email || 'tailor@needleafrica.com'}
                            </Typography>
                        </View>
                    </View>

                    {/* User Points Badge */}
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => setIsReferralModalVisible(true)}
                        className={`flex-row items-center px-3 py-1.5 rounded-full border ${
                            isDark
                                ? 'bg-amber-500/10 border-amber-500/20'
                                : 'bg-amber-50 border-amber-200'
                        }`}
                    >
                        <MagicStar size={14} color="#F59E0B" variant="Bold" />
                        <Typography
                            variant="caption"
                            weight="bold"
                            className="ml-1.5 text-[12px] text-amber-600 dark:text-amber-400"
                        >
                            {user?.referralPoints || 0} pts
                        </Typography>
                    </TouchableOpacity>
                </View>

                {/* Referrals Hero Card (mimicking extras header layout) */}
                <View className="mb-6">
                    <Pressable
                        onPress={() => setIsReferralModalVisible(true)}
                        className="overflow-hidden rounded-[24px]"
                        style={{ height: 160 }}
                    >
                        <ImageBackground
                            source={require('../../../assets/images/referral_bg.png')}
                            resizeMode="cover"
                            className="w-full h-full"
                        >
                            <View className="w-full h-full justify-between p-5" style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}>
                                <View className="w-4/5">
                                    <Typography variant="subtitle" weight="bold" color="white" className="text-[16px] font-bold">
                                        Refer & Earn Rewards
                                    </Typography>
                                    <Typography variant="small" className="text-white mt-1 text-[11.5px] leading-4">
                                        Invite tailors, earn points, and unlock upgraded capacity limits for free!
                                    </Typography>
                                </View>
                                <View className="bg-white self-start px-4 py-2 mt-4 rounded-full shadow-sm">
                                    <Typography variant="small" weight="bold" className="text-black text-[11px]">
                                        Invite Friends
                                    </Typography>
                                </View>
                            </View>
                        </ImageBackground>
                    </Pressable>
                </View>

                {/* Account Section */}
                <View className="mb-6">
                    <Typography variant="caption" color="gray" weight="bold" className="ml-4 mb-2 uppercase tracking-wider text-[11px]">
                        Account
                    </Typography>
                    <View className={`rounded-[24px] overflow-hidden ${cardBaseStyle}`}>
                        <ProfileItem
                            icon={<User size={20} color={isDark ? "#ff8fa3" : "#3b82f6"} variant="Bulk" />}
                            title="Personal Information"
                            onPress={() => router.push('/(tabs)/profile/personal')}
                            isDark={isDark}
                        />
                        <ProfileItem
                            icon={<Setting2 size={20} color={isDark ? "#ff8fa3" : "#3b82f6"} variant="Bulk" />}
                            title="Preferences"
                            onPress={() => router.push('/(tabs)/profile/preferences')}
                            isDark={isDark}
                        />
                        <ProfileItem
                            icon={<Crown size={20} color={isDark ? "#ff8fa3" : "#3b82f6"} variant="Bulk" />}
                            title="Subscription"
                            badge={userIsPro ? (planType === 'monthly' ? 'PRO' : 'PRO') : ''}
                            badgeColor={userIsPro ? 'bg-yellow-500' : 'bg-blue-600'}
                            onPress={() => setIsSubscriptionModalVisible(true)}
                            isDark={isDark}
                        />
                        <ProfileItem
                            icon={<Flash size={20} color={isDark ? "#F59E0B" : "#D97706"} variant="Bulk" />}
                            title="Buy Creation Credits"
                            subtitle={
                                (user?.paygCreditsOrders || 0) > 0
                                    ? `+${user?.paygCreditsOrders} extra orders available • Top up anytime`
                                    : 'Top up customer & order capacity from ₦499'
                            }
                            badge="PAYG"
                            badgeColor="bg-amber-500"
                            onPress={() => setIsPaygModalVisible(true)}
                            isDark={isDark}
                            isLast
                        />
                    </View>
                </View>

                {/* Section: Grow (Catalog Storefront) */}
                <View className="mb-6">
                    <View className="flex-row items-center ml-4 mb-2">
                        <Typography variant="caption" color="gray" weight="bold" className="uppercase tracking-wider text-[11px]">
                            Grow
                        </Typography>
                        <View className="bg-blue-600 px-1.5 py-0.5 rounded-md ml-2">
                            <Typography color="white" weight="bold" className="text-[8px] uppercase">New</Typography>
                        </View>
                    </View>
                    <View className={`rounded-[24px] overflow-hidden ${cardBaseStyle}`}>
                        <ProfileItem
                            icon={<Gallery size={20} color={isDark ? "#ff8fa3" : "#3b82f6"} variant="Bulk" />}
                            title="Catalog-Website Settings"
                            onPress={() => router.push('/(tabs)/profile/catalog')}
                            isDark={isDark}
                        />
                        <ProfileItem
                            icon={<People size={20} color={isDark ? "#ff8fa3" : "#3b82f6"} variant="Bulk" />}
                            title="Refer & Earn Rewards"
                            badge={user?.referralPoints ? `${user.referralPoints} pts` : ''}
                            badgeColor="bg-blue-600"
                            onPress={() => setIsReferralModalVisible(true)}
                            isDark={isDark}
                        />
                        <ProfileItem
                            icon={<Chart2 size={20} color={isDark ? "#ff8fa3" : "#3b82f6"} variant="Bulk" />}
                            title="Business Analytics"
                            onPress={() => router.push('/(tabs)/profile/analytics')}
                            isDark={isDark}
                            isLast
                        />
                    </View>
                </View>

                {/* Data & Security Section */}
                <View className="mb-6">
                    <Typography variant="caption" color="gray" weight="bold" className="ml-4 mb-2 uppercase tracking-wider text-[11px]">
                        Data & Security
                    </Typography>
                    <View className={`rounded-[24px] overflow-hidden ${cardBaseStyle}`}>
                        <ProfileItem
                            icon={<CloudChange size={20} color={isDark ? "#ff8fa3" : "#3b82f6"} variant="Bulk" />}
                            title="Backup Data"
                            onPress={() => router.push('/(tabs)/profile/backup')}
                            isDark={isDark}
                            isLast
                        />
                    </View>
                </View>

                {/* Support Section */}
                <View className="mb-6">
                    <Typography variant="caption" color="gray" weight="bold" className="ml-4 mb-2 uppercase tracking-wider text-[11px]">
                        Support & Community
                    </Typography>
                    <View className={`rounded-[24px] overflow-hidden ${cardBaseStyle}`}>
                        <ProfileItem
                            icon={<Book1 size={20} color="#10B981" variant="Bulk" />}
                            title="Learn"
                            onPress={() => router.push('/(tabs)/profile/learn')}
                            isDark={isDark}
                        />
                        <ProfileItem
                            icon={<MessageQuestion size={20} color={isDark ? "#ff8fa3" : "#3b82f6"} variant="Bulk" />}
                            title="Help & Support"
                            onPress={() => Linking.openURL('https://wa.me/2347076626371')}
                            isDark={isDark}
                        />
                        <ProfileItem
                            icon={<People size={20} color={isDark ? "#ff8fa3" : "#3b82f6"} variant="Bulk" />}
                            title="Join our Community"
                            onPress={() => Linking.openURL('https://chat.whatsapp.com/FTIvYiBIyfE4ZLniuOJWmL?mode=gi_t')}
                            isDark={isDark}
                        />

                        <ProfileItem
                            icon={<Star size={20} color="#FDB022" variant="Bulk" />}
                            title="Rate Needle Africa"
                            onPress={() => StoreReviewService.requestReview(true)}
                            isDark={isDark}
                        />
                        <ProfileItem
                            icon={
                                <Svg width="20" height="20" color={isDark ? "#ff8fa3" : "#3b82f6"} viewBox="0 0 24 24">
                                    <Path fill="currentColor" d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2S2 6.477 2 12c0 1.6.376 3.112 1.043 4.453c.178.356.237.763.134 1.148l-.595 2.226a1.3 1.3 0 0 0 1.591 1.592l2.226-.596a1.63 1.63 0 0 1 1.149.133A9.96 9.96 0 0 0 12 22" opacity=".5" />
                                    <Path fill="currentColor" d="M7.825 12.85a.825.825 0 0 0 0 1.65h6.05a.825.825 0 0 0 0-1.65zm0-3.85a.825.825 0 0 0 0 1.65h8.8a.825.825 0 0 0 0-1.65z" />
                                </Svg>
                            }
                            title="Send Feedback"
                            onPress={() => Linking.openURL('mailto:hello@needleafrica.com?subject=Feedback for NeedleX')}
                            isDark={isDark}
                            isLast
                        />
                    </View>
                </View>

                {/* Session */}
                <View className="mb-6">
                    <Typography variant="caption" color="gray" weight="bold" className="ml-4 mb-2 uppercase tracking-wider text-[11px]">
                        Session
                    </Typography>
                    <View className={`rounded-[24px] overflow-hidden ${cardBaseStyle}`}>
                        <ProfileItem
                            icon={<Logout size={20} color={isDark ? "#9CA3AF" : "#6B7280"} variant="Bulk" />}
                            title="Log Out"
                            subtitle="Sign out of your account"
                            onPress={() =>
                                confirm({
                                    title: 'Log Out',
                                    message: 'Are you sure you want to log out? You will need to sign in again to access your account.',
                                    confirmText: 'Log Out',
                                    type: 'danger',
                                    onConfirm: logout
                                })
                            }
                            isDark={isDark}
                            isLast
                        />
                    </View>
                </View>

                {/* App Version & Legal */}
                <View className="items-center pb-4 opacity-60">
                    <Pressable onPress={() => Linking.openURL('https://needleafrica.com/privacy-policy')} className="mb-4">
                        <Typography variant="small" color="primary" weight="bold" className="underline">Privacy Policy</Typography>
                    </Pressable>
                    <View className="items-center">
                        <Typography variant="small" color="gray" className="mb-2 text-[11px]">
                            Version {Constants.expoConfig?.version || '1.0.0'} from
                        </Typography>
                        <Image
                            source={{ uri: "https://whatsell-git-main-daniel001odiis-projects.vercel.app/_nuxt/muna.eTG7Ant_.png" }}
                            className="w-16 h-6 opacity-60"
                            resizeMode="contain"
                        />
                    </View>
                </View>

            </ScrollView>

            <SubscriptionModal
                visible={isSubscriptionModalVisible}
                onClose={() => setIsSubscriptionModalVisible(false)}
            />

            <ReferralModal
                visible={isReferralModalVisible}
                onClose={() => setIsReferralModalVisible(false)}
            />

            <PaygBundleSelectorModal
                visible={isPaygModalVisible}
                onClose={() => setIsPaygModalVisible(false)}
                onSuccess={() => {
                    setIsPaygModalVisible(false);
                    refreshUser();
                }}
            />
        </View>
    );
}

// ----------------------------------------------------------------------
// Reusable List Item
// ----------------------------------------------------------------------

interface ProfileItemProps {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    badge?: string;
    onPress?: () => void;
    badgeColor?: string;
    isLast?: boolean;
    isDark?: boolean;
}

function ProfileItem({
    icon,
    title,
    subtitle,
    badge,
    onPress,
    badgeColor = 'bg-blue-600',
    isLast = false,
    isDark = false
}: ProfileItemProps) {

    // Bottom border for all items except the last one in a block
    const borderStyle = !isLast
        ? (isDark ? 'border-b border-white/5' : 'border-b border-gray-100')
        : '';

    return (
        <Pressable
            className={`active:bg-gray-50/50 dark:active:bg-white/5 flex-row items-center py-[10px] px-4 ${borderStyle}`}
            onPress={onPress}
        >
            <View className={`w-9 h-9 items-center justify-center rounded-[12px] mr-3.5 ${isDark ? 'bg-indigo-900/20' : 'bg-blue-50'}`}>
                {icon}
            </View>

            <View className="flex-1 mr-2">
                <Typography variant="body" weight="bold" className="text-[15px] mb-0.5">{title}</Typography>
                {subtitle && (
                    <Typography
                        variant="small"
                        color="gray"
                        className={`leading-tight text-[12px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
                    >
                        {subtitle}
                    </Typography>
                )}
            </View>

            <View className="flex-row items-center">
                {badge && (
                    <View className={`${badgeColor} px-2.5 py-0.5 rounded-full mr-2`}>
                        <Typography variant="small" color="white" weight="bold" className="text-[10px] uppercase">
                            {badge}
                        </Typography>
                    </View>
                )}
                <ArrowRight2 size={16} color="#9CA3AF" />
            </View>
        </Pressable>
    );
}