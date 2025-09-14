# Mood Diary Application Design Document

## Technology Stack

### Frontend Technology
- **Framework**: React (using Create React App)
- **Styling**: CSS3 + CSS Modules or Styled Components
- **Chart Library**: Chart.js or Recharts (for mood trend charts)
- **State Management**: React Hooks (useState, useEffect)
- **Sentiment Analysis**: Frontend using Sentiment.js or backend API calls

### Backend Technology
- **Framework**: Flask (Python)
- **Database**: SQLite (simple and suitable for small applications)
- **Sentiment Analysis**: TextBlob or VADER Sentiment
- **API**: RESTful API

### Application Architecture
```
Frontend (React) ←→ Backend API (Flask) ←→ Database (SQLite)
```

## Feature Module Design

### 1. Diary Input Module
- Text input area (textarea)
- Emotion tag selector (multi-select buttons)
- Submit button
- Date display

### 2. Sentiment Analysis Module
- Text sentiment analysis engine
- Mood score calculation (-1 to 1)
- Mood classification (positive/neutral/negative)

### 3. Real-time Feedback Module
- Display suggestions based on analysis results
- Dynamic prompt messages
- Positive encouragement or advice

### 4. History Module
- Diary list display
- Date filtering functionality
- Mood trend charts (line chart/bar chart)

## User Interface Design

### Main Pages
1. **Home/Today's Diary**: Input today's mood and text
2. **History**: View past diary entries
3. **Trend Analysis**: Mood change charts

### Design Style
- **Colors**: Warm, soothing tones (light blue, light green, off-white)
- **Typography**: Easy-to-read sans-serif fonts
- **Layout**: Clean, intuitive card-based design
- **Interactions**: Smooth transition animations and micro-interactions

### Emotion Tag Design
- Anxious 😰 (Orange)
- Happy 😊 (Yellow)
- Sad 😢 (Blue)
- Angry 😠 (Red)
- Calm 😌 (Green)
- Excited 🤩 (Purple)

## Database Design

### Diary Entries Table (diary_entries)
```sql
CREATE TABLE diary_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATE NOT NULL,
    content TEXT NOT NULL,
    emotion_tags TEXT, -- JSON format to store selected emotion tags
    sentiment_score REAL, -- Sentiment analysis score (-1 to 1)
    sentiment_label TEXT, -- positive/neutral/negative
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Development Plan

### First Version Features (MVP)
1. Basic diary input and storage
2. Simple sentiment analysis
3. Basic history viewing
4. Simple mood trend chart

### Future Enhancement Features
1. User account system
2. More accurate sentiment analysis
3. Personalized suggestions
4. Social sharing features
5. Reminder and notification features

