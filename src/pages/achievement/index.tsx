import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import AchievementBadge from '@/components/AchievementBadge';
import { useAppStore } from '@/store/useAppStore';
import type { Achievement } from '@/types';

const categoryOptions = [
  { id: 'all', label: '全部' },
  { id: 'checkin', label: '打卡' },
  { id: 'social', label: '社交' },
  { id: 'game', label: '游戏' },
  { id: 'health', label: '健康' },
];

const sortAchievements = (list: Achievement[]): Achievement[] => {
  return [...list].sort((a, b) => {
    if (!a.isUnlocked && a.progress > 0 && (b.isUnlocked || b.progress === 0)) return -1;
    if (!b.isUnlocked && b.progress > 0 && (a.isUnlocked || a.progress === 0)) return 1;
    if (a.isUnlocked && !b.isUnlocked && b.progress === 0) return -1;
    if (b.isUnlocked && !a.isUnlocked && a.progress === 0) return 1;

    if (!a.isUnlocked && a.progress > 0 && !b.isUnlocked && b.progress > 0) {
      const aRatio = a.progress / a.target;
      const bRatio = b.progress / b.target;
      return bRatio - aRatio;
    }

    return 0;
  });
};

const AchievementPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const { achievements, unlockedNotifications, dismissUnlockNotification } = useAppStore();

  const filteredAchievements = useMemo(() => {
    let filtered = achievements;
    if (activeCategory !== 'all') {
      filtered = achievements.filter((a) => a.category === activeCategory);
    }
    return sortAchievements(filtered);
  }, [achievements, activeCategory]);

  const latestNotification = unlockedNotifications.length > 0
    ? unlockedNotifications[unlockedNotifications.length - 1]
    : null;

  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [unlockingAchievement, setUnlockingAchievement] = useState<Achievement | null>(null);

  useDidShow(() => {
    console.log('[AchievementPage] 页面显示');
  });

  useEffect(() => {
    if (latestNotification && !showUnlockModal) {
      setUnlockingAchievement(latestNotification.achievement);
      setShowUnlockModal(true);
      dismissUnlockNotification(latestNotification.timestamp);

      setTimeout(() => {
        setShowUnlockModal(false);
        setUnlockingAchievement(null);
      }, 3000);
    }
  }, [latestNotification]);

  const handleCategoryClick = (categoryId: string) => {
    console.log('[AchievementPage] 点击分类:', categoryId);
    setActiveCategory(categoryId);
  };

  const handleCloseUnlockModal = () => {
    setShowUnlockModal(false);
    setUnlockingAchievement(null);
  };

  const unlockedCount = achievements.filter((a) => a.isUnlocked).length;
  const totalCount = achievements.length;

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <Text className={styles.title}>🏆 成就中心</Text>
        <View className={styles.stats}>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{unlockedCount}</Text>
            <Text className={styles.statLabel}>已解锁</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{totalCount}</Text>
            <Text className={styles.statLabel}>全部成就</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>
              {Math.round((unlockedCount / totalCount) * 100)}%
            </Text>
            <Text className={styles.statLabel}>完成度</Text>
          </View>
        </View>
      </View>

      <ScrollView className={styles.tabs} scrollX>
        {categoryOptions.map((category) => (
          <View
            key={category.id}
            className={classnames(styles.tabItem, activeCategory === category.id && styles.active)}
            onClick={() => handleCategoryClick(category.id)}
          >
            <Text className={styles.tabLabel}>{category.label}</Text>
          </View>
        ))}
      </ScrollView>

      <View className={styles.achievementList}>
        {filteredAchievements.map((achievement) => (
          <AchievementBadge key={achievement.id} achievement={achievement} />
        ))}
      </View>

      {showUnlockModal && unlockingAchievement && (
        <View className={styles.unlockOverlay} onClick={handleCloseUnlockModal}>
          <View className={styles.unlockModal}>
            <View className={styles.unlockGlow} />
            <View className={styles.unlockIconWrap}>
              <Text className={styles.unlockIcon}>{unlockingAchievement.icon}</Text>
            </View>
            <Text className={styles.unlockTitle}>🎉 成就解锁！</Text>
            <Text className={styles.unlockName}>{unlockingAchievement.name}</Text>
            <Text className={styles.unlockDesc}>{unlockingAchievement.description}</Text>
            <Text className={styles.unlockHint}>点击关闭</Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default AchievementPage;
