import React, { useState, useMemo } from 'react';
import { View, FlatList, Pressable, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Typography } from '../../components/ui/Typography';
import { Surface } from '../../components/ui/Surface';
import { ArrowLeft, Add, Trash, DocumentText, SearchNormal, FilterSearch, ArrowRight2, Task } from 'iconsax-react-native';
import { useMeasurementTemplates, MeasurementTemplate } from '../../hooks/useMeasurementTemplates';
import { Swipeable } from 'react-native-gesture-handler';
import { useConfirm } from '../../contexts/ConfirmContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useResourceLimits } from '../../hooks/useResourceLimits';
import { ActionSheet } from '../../components/ui/ActionSheet';

type SortOption = 'recent' | 'a-z' | 'z-a' | 'most-fields' | 'oldest';

const SORT_OPTIONS: { key: SortOption; label: string }[] = [
    { key: 'recent', label: 'Most Recent' },
    { key: 'a-z', label: 'Name (A-Z)' },
    { key: 'z-a', label: 'Name (Z-A)' },
    { key: 'most-fields', label: 'Most Fields' },
    { key: 'oldest', label: 'Oldest First' },
];

export default function MeasurementTemplatesScreen() {
    const router = useRouter();
    const { templates, loading, deleteTemplate } = useMeasurementTemplates();
    const { confirm } = useConfirm();
    const { isDark } = useTheme();
    const { user } = useAuth();
    const { getLimitStatus } = useResourceLimits();

    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('recent');
    const [showSortModal, setShowSortModal] = useState(false);

    const isPro = user?.subscriptionPlan === 'PRO' || user?.subscriptionPlan === 'STUDIO_AI';
    const templateLimit = getLimitStatus('templates');

    const filteredTemplates = useMemo(() => {
        let list = [...templates];

        if (search.trim()) {
            const q = search.toLowerCase().trim();
            list = list.filter(t =>
                (t.name || '').toLowerCase().includes(q) ||
                t.fields.some((f: any) => String(f).toLowerCase().includes(q))
            );
        }

        switch (sortBy) {
            case 'a-z':
                list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
                break;
            case 'z-a':
                list.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
                break;
            case 'most-fields':
                list.sort((a, b) => (b.fields.length || 0) - (a.fields.length || 0));
                break;
            case 'oldest':
                list.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
                break;
            case 'recent':
            default:
                list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
                break;
        }

        return list;
    }, [templates, search, sortBy]);

    const handleDelete = (id: string, name: string) => {
        confirm({
            title: "Delete Template",
            message: `Are you sure you want to delete "${name}"?`,
            confirmText: "Delete",
            type: "danger",
            onConfirm: () => deleteTemplate(id)
        });
    };

    const renderRightActions = (item: MeasurementTemplate) => {
        return (
            <View className="pl-3 mb-2.5 justify-center items-center">
                <Pressable
                    onPress={() => handleDelete(item.id, item.name || 'Template')}
                    className="bg-red-500 justify-center items-center w-14 h-14 rounded-2xl"
                >
                    <Trash size={20} color="white" variant="Bold" />
                </Pressable>
            </View>
        );
    };

    return (
        <View className={`flex-1 ${isDark ? 'bg-black' : 'bg-white'}`}>
            <SafeAreaView className="flex-1" edges={['top']}>
                {/* Header (Matching Orders and Customers screens) */}
                <View className={`px-6 pt-2 pb-4 ${isDark ? 'bg-black' : 'bg-white'}`}>
                    <View className="flex-row justify-between items-center mb-4">
                        <View className="flex-row items-center">
                            <TouchableOpacity
                                onPress={() => router.back()}
                                className="mr-3 p-1 -ml-1 rounded-full"
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <ArrowLeft size={24} color={isDark ? "white" : "black"} />
                            </TouchableOpacity>
                            <Typography variant="h2" weight="bold" className="text-2xl">Templates</Typography>
                            {!isPro && (
                                <View className={`ml-3 px-2 py-0.5 rounded-md ${isDark ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                                    <Typography variant="caption" weight="bold" color="gray">
                                        {templateLimit.current}/{templateLimit.limit}
                                    </Typography>
                                </View>
                            )}
                        </View>
                        <View className="flex-row items-center gap-2">
                            <TouchableOpacity
                                onPress={() => router.push('/extras/templates-library')}
                                className={`flex-row items-center px-3 py-1.5 rounded-full ${isDark ? 'bg-indigo-900/40' : 'bg-indigo-50'}`}
                            >
                                <Task size={18} color="#FF5678" />
                                <Typography variant="small" weight="bold" className={`ml-1 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>Library</Typography>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => router.push('/measurement-templates/create')}
                                className="flex-row items-center px-3 py-1.5 rounded-full bg-[#FF5678]"
                            >
                                <Add size={20} color="white" />
                                <Typography variant="small" weight="bold" color="white" className="ml-1">New</Typography>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Search Bar & Filter */}
                    <View className="flex-row items-center gap-3">
                        <Surface variant="muted" className={`flex-1 flex-row items-center px-3 h-11 border-0 ${isDark ? 'bg-zinc-800' : 'bg-zinc-100'}`} rounded="full">
                            <SearchNormal size={18} color="#8E8E93" />
                            <TextInput
                                className={`flex-1 ml-2 text-base ${isDark ? 'text-white' : 'text-black'}`}
                                placeholder="Search templates..."
                                placeholderTextColor="#8E8E93"
                                value={search}
                                onChangeText={setSearch}
                                clearButtonMode="while-editing"
                            />
                        </Surface>
                        <TouchableOpacity
                            onPress={() => setShowSortModal(true)}
                            className={`w-11 h-11 items-center justify-center rounded-full ${isDark ? 'bg-zinc-800' : 'bg-zinc-100'}`}
                        >
                            <FilterSearch size={22} color={isDark ? "#ff8fa3" : "#FF5678"} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* List Container */}
                <View className="flex-1 px-4">
                    <FlatList
                        data={filteredTemplates}
                        keyExtractor={item => item.id}
                        contentContainerClassName="pt-2 pb-20"
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <Swipeable
                                renderRightActions={() => renderRightActions(item)}
                                friction={2}
                                rightThreshold={40}
                            >
                                <Pressable onPress={() => router.push({ pathname: '/measurement-templates/edit', params: { templateId: item.id } })}>
                                    {/* Minimized Template Card */}
                                    <Surface
                                        variant="white"
                                        className={`flex-row items-center px-3.5 py-3 mb-2.5 border ${
                                            isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'
                                        }`}
                                        rounded="2xl"
                                        hasShadow={!isDark}
                                    >
                                        <View
                                            className={`w-10 h-10 items-center justify-center mr-3 rounded-xl ${
                                                isDark ? 'bg-indigo-900/40' : 'bg-soft-lavender'
                                            }`}
                                        >
                                            <DocumentText size={20} color={isDark ? "#ff8fa3" : "#FF5678"} variant="Bold" />
                                        </View>

                                        <View className="flex-1 mr-2">
                                            <Typography variant="body" weight="bold" className={`text-[15px] leading-tight ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                                                {item.name}
                                            </Typography>
                                            <View className="flex-row items-center gap-1.5 mt-1">
                                                <View className={`px-1.5 py-0.5 rounded ${isDark ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                                                    <Typography
                                                        variant="caption"
                                                        weight="bold"
                                                        className={`text-[10px] ${isDark ? 'text-zinc-300' : 'text-zinc-600'}`}
                                                    >
                                                        {item.fields.length} {item.fields.length === 1 ? 'field' : 'fields'}
                                                    </Typography>
                                                </View>
                                                <Typography
                                                    variant="caption"
                                                    color="gray"
                                                    numberOfLines={1}
                                                    className="text-[11px] flex-1 text-neutral-400"
                                                >
                                                    {item.fields.slice(0, 3).join(', ')}{item.fields.length > 3 ? '...' : ''}
                                                </Typography>
                                            </View>
                                        </View>

                                        <ArrowRight2 size={16} color={isDark ? "#71717A" : "#A1A1AA"} />
                                    </Surface>
                                </Pressable>
                            </Swipeable>
                        )}
                        ListEmptyComponent={
                            !loading ? (
                                <View className="items-center justify-center py-20 px-8">
                                    <View className={`w-16 h-16 rounded-full items-center justify-center mb-4 ${isDark ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                                        <DocumentText size={28} color="#FF5678" />
                                    </View>
                                    <Typography variant="h3" weight="bold" className="text-center mb-1">
                                        {search ? "No matching templates" : "No templates yet"}
                                    </Typography>
                                    <Typography variant="body" color="gray" className="text-center text-[13px] mb-6">
                                        {search ? `No templates found matching "${search}"` : "Create your first measurement template or import one from the library."}
                                    </Typography>
                                    {!search && (
                                        <TouchableOpacity
                                            onPress={() => router.push('/measurement-templates/create')}
                                            className="px-6 py-3 rounded-full bg-[#FF5678] flex-row items-center"
                                        >
                                            <Add size={18} color="white" />
                                            <Typography weight="bold" color="white" className="ml-1 text-sm">
                                                Create Template
                                            </Typography>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            ) : null
                        }
                    />
                </View>

                {/* Filter / Sort ActionSheet */}
                <ActionSheet
                    visible={showSortModal}
                    onClose={() => setShowSortModal(false)}
                    title="Sort Templates By"
                    options={SORT_OPTIONS}
                    selectedValue={sortBy}
                    onSelect={setSortBy}
                />
            </SafeAreaView>
        </View>
    );
}
