import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, Share } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types';

type ResultsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Results'>;
type ResultsScreenRouteProp = RouteProp<RootStackParamList, 'Results'>;

interface Props {
  navigation: ResultsScreenNavigationProp;
  route: ResultsScreenRouteProp;
}

export default function ResultsScreen({ navigation, route }: Props) {
  const { score, imageUri, analysis } = route.params;

  const getScoreGrade = (score: number): string => {
    if (score >= 95) return 'Perfect Pour! 🏆';
    if (score >= 85) return 'Excellent! 🌟';
    if (score >= 75) return 'Great Job! 👍';
    if (score >= 65) return 'Good Effort! 👌';
    if (score >= 50) return 'Not Bad! 💪';
    return 'Keep Practicing! 📚';
  };

  const getScoreColor = (score: number): string => {
    if (score >= 85) return '#4CAF50';
    if (score >= 70) return '#FFC107';
    return '#FF5722';
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `I scored ${score}/100 on the Guinness Split the G Challenge! 🍺\n\n${analysis}`,
        title: 'My Guinness Score',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleTryAgain = () => {
    navigation.navigate('Camera');
  };

  const handleGoHome = () => {
    navigation.navigate('Home');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Your Score</Text>

        <View style={styles.scoreContainer}>
          <Text style={[styles.scoreText, { color: getScoreColor(score) }]}>
            {score}
          </Text>
          <Text style={styles.scoreOutOf}>/100</Text>
        </View>

        <Text style={styles.gradeText}>{getScoreGrade(score)}</Text>

        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.image} />
        </View>

        <View style={styles.analysisContainer}>
          <Text style={styles.analysisTitle}>Analysis</Text>
          <Text style={styles.analysisText}>{analysis}</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Text style={styles.shareButtonText}>📤 Share Score</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tryAgainButton} onPress={handleTryAgain}>
            <Text style={styles.tryAgainButtonText}>📸 Try Again</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.homeButton} onPress={handleGoHome}>
          <Text style={styles.homeButtonText}>🏠 Back to Home</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F0F',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: 10,
  },
  scoreText: {
    fontSize: 80,
    fontWeight: 'bold',
  },
  scoreOutOf: {
    fontSize: 32,
    color: '#666',
    marginBottom: 10,
    marginLeft: 5,
  },
  gradeText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFD700',
    textAlign: 'center',
    marginBottom: 30,
  },
  imageContainer: {
    width: '100%',
    height: 300,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 30,
    backgroundColor: '#1a1a1a',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  analysisContainer: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
  },
  analysisTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  analysisText: {
    fontSize: 16,
    color: '#ccc',
    lineHeight: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  shareButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    padding: 18,
    borderRadius: 12,
    marginRight: 8,
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  tryAgainButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    padding: 18,
    borderRadius: 12,
    marginLeft: 8,
  },
  tryAgainButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  homeButton: {
    backgroundColor: '#333',
    padding: 18,
    borderRadius: 12,
    marginBottom: 30,
  },
  homeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
