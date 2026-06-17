import React, { useState } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, useRouter } from '@tarojs/taro';
import styles from './index.module.scss';
import { recipes } from '@/data/recipes';
import { useAppStore } from '@/store/useAppStore';

const RecipeDetailPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.params;
  const recipe = recipes.find((r) => r.id === id);
  const [activeStep, setActiveStep] = useState(-1);
  const { updateAchievementProgress } = useAppStore();

  const [hasTrackedView, setHasTrackedView] = useState(false);

  useDidShow(() => {
    console.log('[RecipeDetailPage] 页面显示，食谱ID:', id);
    if (!hasTrackedView) {
      updateAchievementProgress('health', 1);
      setHasTrackedView(true);
    }
  });

  if (!recipe) {
    return (
      <ScrollView className={styles.page} scrollY>
        <View className={styles.placeholder}>
          <Text className={styles.icon}>🍳</Text>
          <Text className={styles.title}>食谱未找到</Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.recipeHeader}>
        <Text className={styles.recipeIcon}>🍳</Text>
        <Text className={styles.recipeTitle}>{recipe.name}</Text>
        <Text className={styles.recipeDesc}>{recipe.description}</Text>
        <View className={styles.recipeTag}>
          <Text>{recipe.categoryLabel}</Text>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>📋 食材</Text>
        <View className={styles.ingredientList}>
          {recipe.ingredients.map((ingredient, index) => (
            <View key={index} className={styles.ingredientItem}>
              <Text className={styles.ingredientDot}>•</Text>
              <Text className={styles.ingredientText}>{ingredient}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>👨‍🍳 做法</Text>
        <View className={styles.stepList}>
          {recipe.steps.map((step, index) => (
            <View
              key={index}
              className={styles.stepItem}
              onClick={() => setActiveStep(activeStep === index ? -1 : index)}
            >
              <View className={styles.stepNumber}>
                <Text className={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text className={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>📊 营养信息</Text>
        <View className={styles.nutritionGrid}>
          <View className={styles.nutritionItem}>
            <Text className={styles.nutritionValue}>{recipe.nutrition.calories}</Text>
            <Text className={styles.nutritionLabel}>千卡</Text>
          </View>
          <View className={styles.nutritionItem}>
            <Text className={styles.nutritionValue}>{recipe.nutrition.protein}g</Text>
            <Text className={styles.nutritionLabel}>蛋白质</Text>
          </View>
          <View className={styles.nutritionItem}>
            <Text className={styles.nutritionValue}>{recipe.nutrition.carbs}g</Text>
            <Text className={styles.nutritionLabel}>碳水</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default RecipeDetailPage;
