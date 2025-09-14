import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { Heart, Smile, Frown, Angry, Meh, Zap, Calendar, TrendingUp, BookOpen, Sparkles, Moon, Sun } from 'lucide-react'
import Sentiment from 'sentiment'
import './App.css'

const sentiment = new Sentiment()

const emotionTags = [
  { id: 'happy', label: 'Happy', icon: Smile, color: 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 hover:from-yellow-200 hover:to-yellow-300 border-yellow-300' },
  { id: 'sad', label: 'Sad', icon: Frown, color: 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 hover:from-blue-200 hover:to-blue-300 border-blue-300' },
  { id: 'angry', label: 'Angry', icon: Angry, color: 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 hover:from-red-200 hover:to-red-300 border-red-300' },
  { id: 'anxious', label: 'Anxious', icon: Zap, color: 'bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800 hover:from-orange-200 hover:to-orange-300 border-orange-300' },
  { id: 'calm', label: 'Calm', icon: Heart, color: 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 hover:from-green-200 hover:to-green-300 border-green-300' },
  { id: 'excited', label: 'Excited', icon: Sparkles, color: 'bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 hover:from-purple-200 hover:to-purple-300 border-purple-300' }
]

function App() {
  const [diaryText, setDiaryText] = useState('')
  const [selectedEmotions, setSelectedEmotions] = useState([])
  const [entries, setEntries] = useState([])
  const [sentimentResult, setSentimentResult] = useState(null)
  const [isDarkMode, setIsDarkMode] = useState(false)

  // Load data from localStorage
  useEffect(() => {
    const savedEntries = localStorage.getItem('moodDiaryEntries')
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries))
    }
    
    const savedTheme = localStorage.getItem('moodDiaryTheme')
    if (savedTheme === 'dark') {
      setIsDarkMode(true)
      document.documentElement.classList.add('dark')
    }
  }, [])

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('moodDiaryEntries', JSON.stringify(entries))
  }, [entries])

  // Theme toggle
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode)
    if (!isDarkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('moodDiaryTheme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('moodDiaryTheme', 'light')
    }
  }

  // Sentiment analysis
  useEffect(() => {
    if (diaryText.trim()) {
      const result = sentiment.analyze(diaryText)
      setSentimentResult(result)
    } else {
      setSentimentResult(null)
    }
  }, [diaryText])

  const toggleEmotion = (emotionId) => {
    setSelectedEmotions(prev => 
      prev.includes(emotionId) 
        ? prev.filter(id => id !== emotionId)
        : [...prev, emotionId]
    )
  }

  const getSentimentLabel = (score) => {
    if (score > 0) return 'Positive'
    if (score < 0) return 'Negative'
    return 'Neutral'
  }

  const getSentimentColor = (score) => {
    if (score > 0) return 'text-emerald-600 dark:text-emerald-400'
    if (score < 0) return 'text-rose-600 dark:text-rose-400'
    return 'text-slate-600 dark:text-slate-400'
  }

  const getSuggestion = (score) => {
    if (score > 0) {
      return 'Keep up the positive vibes! Today seems like a wonderful day. ✨'
    } else if (score < -2) {
      return 'Consider taking deep breaths, going for a walk, or watching something uplifting. Remember, difficult moments will pass. 🌈'
    } else if (score < 0) {
      return 'Try doing something that brings you joy, like listening to music or chatting with a friend. 🎵'
    } else {
      return 'Maintain your daily routine. Today is a peaceful day. 🌸'
    }
  }

  const saveEntry = () => {
    if (!diaryText.trim()) return

    const newEntry = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      content: diaryText,
      emotions: selectedEmotions,
      sentimentScore: sentimentResult?.score || 0,
      sentimentLabel: getSentimentLabel(sentimentResult?.score || 0),
      timestamp: new Date().toISOString()
    }

    setEntries(prev => [newEntry, ...prev])
    setDiaryText('')
    setSelectedEmotions([])
    setSentimentResult(null)
  }

  const getChartData = () => {
    const last7Days = entries
      .slice(0, 7)
      .reverse()
      .map(entry => ({
        date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sentiment: entry.sentimentScore,
        label: entry.sentimentLabel
      }))
    return last7Days
  }

  const getEmotionDistribution = () => {
    const emotionCounts = {}
    emotionTags.forEach(tag => {
      emotionCounts[tag.label] = 0
    })
    
    entries.forEach(entry => {
      entry.emotions.forEach(emotionId => {
        const emotion = emotionTags.find(e => e.id === emotionId)
        if (emotion) {
          emotionCounts[emotion.label]++
        }
      })
    })
    
    return Object.entries(emotionCounts).map(([emotion, count]) => ({
      emotion,
      count
    }))
  }

  const getEmotionIcon = (emotionId) => {
    const emotion = emotionTags.find(e => e.id === emotionId)
    return emotion ? emotion.icon : Meh
  }

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    }`}>
      <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <header className="text-center mb-12 relative">
          <div className="absolute top-0 right-0">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              className="rounded-full p-2 backdrop-blur-sm bg-white/20 dark:bg-black/20 border-white/30 dark:border-white/20"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
          </div>
          
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
              Mood Diary
            </h1>
          </div>
          <p className="text-xl text-slate-600 dark:text-slate-300 font-medium">
            Track your emotions, understand your patterns
          </p>
        </header>

        <Tabs defaultValue="write" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-white/20 dark:border-white/10 rounded-2xl p-1">
            <TabsTrigger 
              value="write" 
              className="flex items-center gap-2 rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-white/10 data-[state=active]:shadow-lg transition-all duration-200"
            >
              <Calendar className="w-4 h-4" />
              Today's Entry
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="flex items-center gap-2 rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-white/10 data-[state=active]:shadow-lg transition-all duration-200"
            >
              <Heart className="w-4 h-4" />
              History
            </TabsTrigger>
            <TabsTrigger 
              value="trends" 
              className="flex items-center gap-2 rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-white/10 data-[state=active]:shadow-lg transition-all duration-200"
            >
              <TrendingUp className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="write" className="space-y-8">
            <Card className="backdrop-blur-sm bg-white/70 dark:bg-black/20 border-white/20 dark:border-white/10 shadow-xl rounded-3xl overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20">
                <CardTitle className="text-2xl font-bold text-slate-800 dark:text-white">How are you feeling today?</CardTitle>
                <CardDescription className="text-slate-600 dark:text-slate-300">
                  Share your thoughts and emotions. Let's understand your mood together.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="relative">
                  <Textarea
                    placeholder="What happened today? How do you feel about it? Share your thoughts..."
                    value={diaryText}
                    onChange={(e) => setDiaryText(e.target.value)}
                    className="min-h-40 text-lg leading-relaxed resize-none border-2 border-slate-200 dark:border-slate-700 rounded-2xl focus:border-purple-400 dark:focus:border-purple-500 transition-colors bg-white/50 dark:bg-black/20 backdrop-blur-sm"
                  />
                  <div className="absolute bottom-4 right-4 text-sm text-slate-400">
                    {diaryText.length} characters
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">Choose your emotions:</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {emotionTags.map((emotion) => {
                      const Icon = emotion.icon
                      const isSelected = selectedEmotions.includes(emotion.id)
                      return (
                        <Badge
                          key={emotion.id}
                          variant={isSelected ? "default" : "outline"}
                          className={`cursor-pointer transition-all duration-200 transform hover:scale-105 p-4 rounded-2xl border-2 ${
                            isSelected 
                              ? emotion.color + ' shadow-lg scale-105' 
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                          onClick={() => toggleEmotion(emotion.id)}
                        >
                          <Icon className="w-5 h-5 mr-2" />
                          <span className="font-medium">{emotion.label}</span>
                        </Badge>
                      )
                    })}
                  </div>
                </div>

                {sentimentResult && (
                  <Card className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 border-slate-200 dark:border-slate-600 rounded-2xl">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-lg font-semibold text-slate-800 dark:text-white">Sentiment Analysis:</span>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold text-lg ${getSentimentColor(sentimentResult.score)}`}>
                            {getSentimentLabel(sentimentResult.score)}
                          </span>
                          <Badge variant="outline" className="font-mono">
                            {sentimentResult.score > 0 ? '+' : ''}{sentimentResult.score}
                          </Badge>
                        </div>
                      </div>
                      <div className="p-4 bg-white/50 dark:bg-black/20 rounded-xl">
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          {getSuggestion(sentimentResult.score)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Button 
                  onClick={saveEntry} 
                  disabled={!diaryText.trim()}
                  className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  Save Today's Entry
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            {entries.length === 0 ? (
              <Card className="backdrop-blur-sm bg-white/70 dark:bg-black/20 border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
                <CardContent className="pt-12 pb-12 text-center">
                  <BookOpen className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                  <p className="text-xl text-slate-500 dark:text-slate-400">No entries yet. Start writing your first diary entry!</p>
                </CardContent>
              </Card>
            ) : (
              entries.map((entry, index) => (
                <Card key={entry.id} className="backdrop-blur-sm bg-white/70 dark:bg-black/20 border-white/20 dark:border-white/10 shadow-xl rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.01]">
                  <CardHeader className="bg-gradient-to-r from-slate-50/50 to-slate-100/50 dark:from-slate-800/50 dark:to-slate-700/50">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl font-bold text-slate-800 dark:text-white">
                        {new Date(entry.date).toLocaleDateString('en-US', { 
                          weekday: 'long',
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </CardTitle>
                      <Badge className={`${getSentimentColor(entry.sentimentScore)} bg-white/50 dark:bg-black/20 border-current`}>
                        {entry.sentimentLabel}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <p className="text-slate-700 dark:text-slate-300 mb-4 leading-relaxed text-lg">{entry.content}</p>
                    {entry.emotions.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {entry.emotions.map((emotionId) => {
                          const emotion = emotionTags.find(e => e.id === emotionId)
                          const Icon = getEmotionIcon(emotionId)
                          return (
                            <Badge key={emotionId} variant="outline" className="text-sm py-1 px-3 rounded-full bg-white/50 dark:bg-black/20">
                              <Icon className="w-3 h-3 mr-1" />
                              {emotion?.label}
                            </Badge>
                          )
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="trends" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="backdrop-blur-sm bg-white/70 dark:bg-black/20 border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-slate-800 dark:text-white">Mood Trend</CardTitle>
                  <CardDescription className="text-slate-600 dark:text-slate-300">
                    Your emotional journey over the past week
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {entries.length === 0 ? (
                    <div className="text-center py-12">
                      <TrendingUp className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                      <p className="text-slate-500 dark:text-slate-400">
                        Need more entries to show trends
                      </p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={getChartData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="date" stroke="#64748b" />
                        <YAxis stroke="#64748b" />
                        <Tooltip 
                          formatter={(value, name) => [value, 'Mood Score']}
                          labelFormatter={(label) => `Date: ${label}`}
                          contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            border: 'none',
                            borderRadius: '12px',
                            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="sentiment" 
                          stroke="url(#gradient)" 
                          strokeWidth={3}
                          dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 6 }}
                          activeDot={{ r: 8, fill: '#a855f7' }}
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#8b5cf6" />
                            <stop offset="100%" stopColor="#ec4899" />
                          </linearGradient>
                        </defs>
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <Card className="backdrop-blur-sm bg-white/70 dark:bg-black/20 border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-slate-800 dark:text-white">Emotion Distribution</CardTitle>
                  <CardDescription className="text-slate-600 dark:text-slate-300">
                    Frequency of different emotions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {entries.length === 0 ? (
                    <div className="text-center py-12">
                      <Heart className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                      <p className="text-slate-500 dark:text-slate-400">
                        No emotion data yet
                      </p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={getEmotionDistribution()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="emotion" stroke="#64748b" />
                        <YAxis stroke="#64748b" />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            border: 'none',
                            borderRadius: '12px',
                            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                        <Bar dataKey="count" fill="url(#barGradient)" radius={[4, 4, 0, 0]} />
                        <defs>
                          <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#8b5cf6" />
                            <stop offset="100%" stopColor="#ec4899" />
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </div>

            {entries.length > 0 && (
              <Card className="backdrop-blur-sm bg-white/70 dark:bg-black/20 border-white/20 dark:border-white/10 shadow-xl rounded-3xl">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-slate-800 dark:text-white">Statistics Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-2xl">
                      <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{entries.length}</p>
                      <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">Total Entries</p>
                    </div>
                    <div className="text-center p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-2xl">
                      <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                        {entries.filter(e => e.sentimentScore > 0).length}
                      </p>
                      <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">Positive Days</p>
                    </div>
                    <div className="text-center p-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/20 dark:to-slate-700/20 rounded-2xl">
                      <p className="text-3xl font-bold text-slate-600 dark:text-slate-400">
                        {entries.filter(e => e.sentimentScore === 0).length}
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">Neutral Days</p>
                    </div>
                    <div className="text-center p-6 bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-900/20 dark:to-rose-800/20 rounded-2xl">
                      <p className="text-3xl font-bold text-rose-600 dark:text-rose-400">
                        {entries.filter(e => e.sentimentScore < 0).length}
                      </p>
                      <p className="text-sm text-rose-700 dark:text-rose-300 font-medium">Challenging Days</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default App

