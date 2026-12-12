import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from '../lib/axios';
import { CurrentRecapResponse } from '../types/recap';

const CACHE_KEY_PREFIX = 'needlex_recap_cache';
const SEEN_KEY_PREFIX = 'needlex_recap_seen';

function getCacheKey(userId: string) {
  return `${CACHE_KEY_PREFIX}_${userId}`;
}

function getSeenKey(userId: string, year: number) {
  return `${SEEN_KEY_PREFIX}_${year}_${userId}`;
}

export const RecapService = {
  async fetchCurrentRecap(userId: string, forceRefresh = false): Promise<CurrentRecapResponse | null> {
    try {
      const response = await axiosInstance.get<CurrentRecapResponse>('/recap/current', {
        params: forceRefresh ? { refresh: 'true' } : undefined,
      });
      if (response.data) {
        await AsyncStorage.setItem(getCacheKey(userId), JSON.stringify(response.data));
      }
      return response.data;
    } catch (error) {
      console.warn('[RecapService] Failed to fetch current recap, falling back to cache:', error);
      return this.getCachedRecap(userId);
    }
  },

  async getCachedRecap(userId: string): Promise<CurrentRecapResponse | null> {
    try {
      const raw = await AsyncStorage.getItem(getCacheKey(userId));
      if (!raw) return null;
      return JSON.parse(raw) as CurrentRecapResponse;
    } catch {
      return null;
    }
  },

  async hasSeenLocally(userId: string, year: number): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(getSeenKey(userId, year));
      return value === 'true';
    } catch {
      return false;
    }
  },

  async markSeen(userId: string, year: number): Promise<void> {
    try {
      await AsyncStorage.setItem(getSeenKey(userId, year), 'true');
      // Update cached payload seenAt too so home state reflects immediately
      const cached = await this.getCachedRecap(userId);
      if (cached && !cached.seenAt) {
        cached.seenAt = new Date().toISOString();
        await AsyncStorage.setItem(getCacheKey(userId), JSON.stringify(cached));
      }
      await axiosInstance.post(`/recap/${year}/seen`);
    } catch (error) {
      console.warn('[RecapService] Failed to sync seen state to API:', error);
    }
  },

  async trackShare(year: number): Promise<void> {
    try {
      await axiosInstance.post(`/recap/${year}/share`);
    } catch (error) {
      console.warn('[RecapService] Failed to track share:', error);
    }
  },
};
