import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export default function HomeScreen({ navigation }: Props) {
  const handleStartChallenge = () => {
    navigation.navigate('Camera');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.beerEmoji}>🍺</Text>
          <Text style={styles.title}>Split the G</Text>
          <Text style={styles.subtitle}>Guinness Challenge</Text>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>How to Play</Text>

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Pour Your Guinness</Text>
              <Text style={styles.stepText}>
                Pour your Guinness using the two-part pour method for the perfect head
              </Text>
            </View>
          </View>

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Line It Up</Text>
              <Text style={styles.stepText}>
                Position your glass so the foam line splits through the middle of the Guinness logo
              </Text>
            </View>
          </View>

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Take the Photo</Text>
              <Text style={styles.stepText}>
                Capture your perfect pour and let our AI rate your "Split the G"
              </Text>
            </View>
          </View>

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>4</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Share Your Score</Text>
              <Text style={styles.stepText}>
                Show off your pouring skills to friends and challenge them to beat your score!
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.startButton} onPress={handleStartChallenge}>
          <Text style={styles.startButtonText}>📸 Start Challenge</Text>
        </TouchableOpacity>

        <View style={styles.tipContainer}>
          <Text style={styles.tipTitle}>💡 Pro Tip</Text>
          <Text style={styles.tipText}>
            The perfect Guinness pour takes 119.5 seconds. Use a two-part pour: fill to 3/4, let it
            settle, then top it off. The head should be about 20mm thick.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Powered by AI Vision</Text>
          <Text style={styles.footerSubtext}>
            This app uses advanced AI to analyze your Guinness pour
          </Text>
        </View>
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
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  beerEmoji: {
    fontSize: 80,
    marginBottom: 10,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 24,
    color: '#fff',
    textAlign: 'center',
    marginTop: 5,
  },
  infoContainer: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
  },
  infoTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  stepNumberText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F0F0F',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  stepText: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
  },
  startButton: {
    backgroundColor: '#FFD700',
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
    elevation: 5,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  startButtonText: {
    color: '#0F0F0F',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  tipContainer: {
    backgroundColor: '#2a2a2a',
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  tipTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
  },
  tipText: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  footerSubtext: {
    fontSize: 11,
    color: '#555',
    textAlign: 'center',
  },
});
