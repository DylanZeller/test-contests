# 🍺 Split the G - Guinness Challenge App

A React Native mobile app that uses AI to rate how well you "split the G" when pouring a Guinness. Challenge your friends and share your perfect pours!

## 🎯 What is "Split the G"?

"Split the G" is when the foam line on your Guinness perfectly bisects the Guinness harp logo on the glass. It's a sign of a perfectly poured pint!

## ✨ Features

- 📸 Camera integration for taking photos of your Guinness
- 🤖 AI-powered image analysis using Claude Vision API
- 📊 Detailed scoring breakdown:
  - Overall score (0-100)
  - Split accuracy
  - Foam quality
  - Glass positioning
- 📱 Share your scores with friends
- 🎨 Beautiful Guinness-themed UI

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo Go app on your phone (for testing)
- Anthropic API key ([Get one here](https://console.anthropic.com/))

### Installation

1. Clone the repository and navigate to the app directory:

```bash
cd guinness-app
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file from the example:

```bash
cp .env.example .env
```

4. Add your Anthropic API key to `.env`:

```
EXPO_PUBLIC_ANTHROPIC_API_KEY=your_actual_api_key_here
```

### Running the App

Start the development server:

```bash
npm start
```

Then:
- Scan the QR code with Expo Go (Android) or Camera app (iOS)
- Press `a` for Android emulator
- Press `i` for iOS simulator (macOS only)
- Press `w` for web browser

## 📱 How to Use

1. **Pour Your Guinness**: Use the classic two-part pour method
   - Fill to 3/4 full
   - Let it settle (about 90 seconds)
   - Top it off to create the perfect head

2. **Position the Glass**: Hold your glass so the foam line goes through the Guinness logo

3. **Take a Photo**: Use the in-app camera to capture your perfect pour

4. **Get Your Score**: AI analyzes your photo and gives you a score out of 100

5. **Share with Friends**: Challenge your friends to beat your score!

## 🛠️ Technology Stack

- **Framework**: React Native with Expo
- **Navigation**: React Navigation
- **AI Analysis**: Anthropic Claude 3.5 Sonnet with Vision
- **Camera**: Expo Camera
- **TypeScript**: For type safety

## 🧠 How the AI Works

The app uses Anthropic's Claude 3.5 Sonnet model with vision capabilities to analyze your Guinness photo. The AI evaluates:

1. **Split Accuracy**: How precisely the foam line splits through the logo
2. **Foam Quality**: The thickness, consistency, and appearance of the head
3. **Positioning**: How well the glass is positioned in the photo

The AI provides a detailed analysis with scores for each category and fun commentary on your pour!

## 🎨 Customization

### Changing the AI Model

Edit `src/services/aiService.ts` to use a different model or adjust the analysis prompt.

### Styling

All styles are defined in the component files. The color scheme uses:
- Background: `#0F0F0F` (Dark black)
- Accent: `#FFD700` (Gold)
- Secondary: `#1a1a1a` (Dark gray)

## 📝 Future Enhancements

- [ ] Leaderboard to compete with friends
- [ ] History of all your pours
- [ ] Different challenge modes
- [ ] Tips for improving your pour
- [ ] Integration with social media
- [ ] Backend to store scores
- [ ] User accounts and profiles

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

This project is for educational and entertainment purposes.

## ⚠️ Disclaimer

This app is not affiliated with Guinness or Diageo. It's a fun project for Guinness enthusiasts!

## 🙏 Credits

- Built with React Native and Expo
- AI powered by Anthropic Claude
- Inspired by the perfect Guinness pour

---

**Enjoy responsibly! 🍺**
