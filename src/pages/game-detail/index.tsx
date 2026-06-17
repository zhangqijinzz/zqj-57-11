import React, { useState, useCallback } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { games } from '@/data/games';
import { useAppStore } from '@/store/useAppStore';

const GameDetailPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.params;
  const game = games.find((g) => g.id === id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [gameTime, setGameTime] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const { updateAchievementProgress, updateAchievementProgressById, setAchievementProgressById } =
    useAppStore();

  useDidShow(() => {
    console.log('[GameDetailPage] 页面显示，游戏ID:', id);
  });

  const handleStartGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setGameTime(0);
    console.log('[GameDetailPage] 开始游戏');
  };

  const handleSimulateScore = useCallback(() => {
    setScore((prev) => {
      const increment = Math.floor(Math.random() * 150) + 50;
      return prev + increment;
    });
    setGameTime((prev) => prev + 5);
  }, []);

  const handleFinishGame = () => {
    setIsPlaying(false);
    setGameOver(true);

    updateAchievementProgress('game', 1);

    const playTimeMinutes = Math.floor(gameTime / 60) + 1;
    updateAchievementProgressById('9', playTimeMinutes);

    if (game.id === '1' && score > 0) {
      setAchievementProgressById('10', score);
    }

    console.log('[GameDetailPage] 游戏结束，得分:', score, '时长:', gameTime, '秒');
  };

  const formatGameTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!game) {
    return (
      <ScrollView className={styles.page} scrollY>
        <View className={styles.placeholder}>
          <Text className={styles.icon}>🎮</Text>
          <Text className={styles.title}>游戏未找到</Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.gameHeader}>
        <Text className={styles.gameIcon}>🎮</Text>
        <Text className={styles.gameTitle}>{game.name}</Text>
        <Text className={styles.gameDesc}>{game.description}</Text>
      </View>

      {!isPlaying && !gameOver && (
        <View className={styles.startSection}>
          <View className={styles.gameInfo}>
            <View className={styles.infoItem}>
              <Text className={styles.infoLabel}>难度</Text>
              <Text className={styles.infoValue}>
                {game.difficulty === 'easy' ? '简单' : game.difficulty === 'medium' ? '中等' : '困难'}
              </Text>
            </View>
            <View className={styles.infoItem}>
              <Text className={styles.infoLabel}>预计时长</Text>
              <Text className={styles.infoValue}>{game.estimatedTime}分钟</Text>
            </View>
            <View className={styles.infoItem}>
              <Text className={styles.infoLabel}>最高分</Text>
              <Text className={styles.infoValue}>{game.highScore}</Text>
            </View>
          </View>
          <Button className={styles.startBtn} onClick={handleStartGame}>
            <Text>开始游戏</Text>
          </Button>
        </View>
      )}

      {isPlaying && (
        <View className={styles.playSection}>
          <View className={styles.scoreBoard}>
            <View className={styles.scoreItem}>
              <Text className={styles.scoreLabel}>得分</Text>
              <Text className={styles.scoreValue}>{score}</Text>
            </View>
            <View className={styles.scoreItem}>
              <Text className={styles.scoreLabel}>时间</Text>
              <Text className={styles.scoreValue}>{formatGameTime(gameTime)}</Text>
            </View>
          </View>

          <View className={styles.gameArea}>
            <Text className={styles.gameAreaText}>
              {game.category === '节奏' ? '🎵 跟随节奏点击！' : `🎯 ${game.name}进行中...`}
            </Text>
          </View>

          <View className={styles.gameControls}>
            <Button className={styles.tapBtn} onClick={handleSimulateScore}>
              <Text className={styles.tapBtnText}>
                {game.category === '节奏' ? '🎵 节拍' : '👆 点击'}
              </Text>
            </Button>
            <Button className={styles.finishBtn} onClick={handleFinishGame}>
              <Text>结束游戏</Text>
            </Button>
          </View>
        </View>
      )}

      {gameOver && (
        <View className={styles.resultSection}>
          <Text className={styles.resultTitle}>🎉 游戏结束</Text>
          <View className={styles.resultScore}>
            <Text className={styles.resultLabel}>最终得分</Text>
            <Text className={styles.resultValue}>{score}</Text>
          </View>
          <View className={styles.resultScore}>
            <Text className={styles.resultLabel}>游戏时长</Text>
            <Text className={styles.resultValue}>{formatGameTime(gameTime)}</Text>
          </View>
          <Button className={styles.startBtn} onClick={handleStartGame}>
            <Text>再玩一次</Text>
          </Button>
        </View>
      )}
    </ScrollView>
  );
};

export default GameDetailPage;
