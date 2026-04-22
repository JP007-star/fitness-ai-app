import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './App.css'

const STORAGE_KEY = 'fitnessAIData'

const initialData = {
  weight: '',
  height: '',
  'resting-hr': '',
  'run-distance': '',
  pushups: '',
  squats: '',
  plank: '',
  sprint30: '',
  shuttle: '',
  ladder: '',
  'sit-reach': '',
  'shoulder-flex': '',
  'hip-mobility': '',
  'single-leg': '',
  'wall-sit': '',
  'mountain-climbers': '',
  notes: ''
}

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [data, setData] = useState(initialData)
  const [chatOpen, setChatOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I'm your AI fitness assistant. Ask me about workouts, nutrition, or track your progress!" }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      setData(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const updateField = (field, value) => {
    setData(prev => ({ ...prev, [field]: value }))
  }

  const calculateBMI = () => {
    const w = parseFloat(data.weight)
    const h = parseFloat(data.height)
    if (w && h) {
      return (w / ((h / 100) ** 2)).toFixed(1)
    }
    return null
  }

  const getScore = (value, type) => {
    const val = parseFloat(value)
    if (!val) return null

    const rules = {
      'run': { beginner: 1500, average: 2000 },
      'pushups': { beginner: 10, average: 20 },
      'plank': { beginner: 30, average: 60 },
      'squats': { beginner: 20, average: 35 },
      'sprint30': { beginner: 6, average: 4.5, inverse: true },
      'sit-reach': { beginner: 0, average: 15 }
    }

    const rule = rules[type]
    if (!rule) return null

    if (rule.inverse) {
      if (val > rule.beginner) return 'beginner'
      if (val > rule.average) return 'average'
      return 'good'
    } else {
      if (val < rule.beginner) return 'beginner'
      if (val < rule.average) return 'average'
      return 'good'
    }
  }

  const getScoreLabel = (score) => {
    if (score === 'beginner') return { label: 'Beginner', class: 'score-beginner' }
    if (score === 'average') return { label: 'Average', class: 'score-average' }
    if (score === 'good') return { label: 'Good', class: 'score-good' }
    return null
  }

  const completedTests = () => {
    const keys = ['weight', 'height', 'resting-hr', 'run-distance', 'pushups', 'plank', 'sprint30', 'shuttle', 'sit-reach', 'single-leg', 'wall-sit', 'mountain-climbers']
    return keys.filter(k => data[k]).length
  }

  const getBestCategory = () => {
    const categories = [
      { name: 'Endurance', score: getScore(data['run-distance'], 'run') },
      { name: 'Strength', score: getScore(data.pushups, 'pushups') || getScore(data.plank, 'plank') },
      { name: 'Mobility', score: data['hip-mobility'] === 'Good' || data['shoulder-flex'] === 'Good' ? 'good' : data['hip-mobility'] === 'Moderate' || data['shoulder-flex'] === 'Moderate' ? 'average' : null }
    ]
    const good = categories.find(c => c.score === 'good')
    if (good) return { name: good.name, label: 'Good' }
    const avg = categories.find(c => c.score === 'average')
    if (avg) return { name: avg.name, label: 'Average' }
    return null
  }

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return
    const userMsg = { role: 'user', content: inputMessage }
    setMessages(prev => [...prev, userMsg])
    setInputMessage('')
    setIsTyping(true)

    setTimeout(() => {
      const response = generateResponse(inputMessage)
      setMessages(prev => [...prev, { role: 'assistant', content: response }])
      setIsTyping(false)
    }, 1000 + Math.random() * 1000)
  }

  const generateResponse = (msg) => {
    const lower = msg.toLowerCase()
    if (lower.includes('hello') || lower.includes('hi')) {
      return "Hey there! Ready to crush your fitness goals? Ask me anything about your training!"
    }
    if (lower.includes('bmi')) {
      const bmi = calculateBMI()
      if (bmi) {
        let status = bmi < 18.5 ? 'underweight' : bmi >= 25 ? 'overweight' : 'healthy'
        return `Your BMI is ${bmi}, which is in the ${status} range. ${bmi >= 18.5 && bmi < 25 ? 'Great job maintaining a healthy weight!' : 'Let me know if you want tips on reaching your ideal BMI.'}`
      }
      return "I need your weight and height to calculate BMI. Please enter those in the tracker!"
    }
    if (lower.includes('workout') || lower.includes('exercise')) {
      return "Here's a quick full-body workout:\n• 20 push-ups (3 sets)\n• 30 squats\n• 60-second plank\n• 10 burpees\nWant me to create a custom plan based on your results?"
    }
    if (lower.includes('progress') || lower.includes('result')) {
      const completed = completedTests()
      const best = getBestCategory()
      return `You've completed ${completed}/12 tests. ${best ? `Your best category is ${best.name} (${best.label}).` : 'Keep tracking to see your progress!'}${data.notes ? `\n\nYour notes: ${data.notes.substring(0, 100)}...` : ''}`
    }
    if (lower.includes('tip') || lower.includes('advice')) {
      return "Fitness Tips:\n• Always warm up for 5-10 minutes before testing\n• Stay hydrated throughout\n• Test at the same time each day for accuracy\n• Get 7-8 hours of sleep for recovery"
    }
    if (lower.includes('food') || lower.includes('diet') || lower.includes('nutrition')) {
      return "Nutrition basics:\n• Protein: 1.6-2.2g per kg body weight\n• Carbs: 45-65% of calories\n• Healthy fats: 20-35% of calories\n• Stay hydrated: 30ml per kg body weight"
    }
    if (lower.includes('stretch') || lower.includes('flexibility')) {
      return "Flexibility routine:\n• Neck rolls: 10 each direction\n• Shoulder stretches: 30 sec each\n• Hamstring stretch: 60 sec each leg\n• Hip flexors: 60 sec each side\n• Cat-cow stretches: 10 reps"
    }
    return "I'm here to help! Ask me about workouts, BMI, nutrition, progress, or any fitness-related questions. You can also use the tracker to log your daily tests!"
  }

  const quickActions = [
    "What's my BMI?",
    "Give me a workout",
    "Show my progress",
    "Fitness tips"
  ]

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'weekplan', label: 'Week Plan', icon: '📅' },
    { id: 'tracker', label: 'Tracker', icon: '📝' },
    { id: 'scoring', label: 'Scoring', icon: '📋' },
    { id: 'analysis', label: 'Analysis', icon: '🔍' }
  ]

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <motion.div
          className="logo"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <span className="logo-icon">⚡</span>
          <h1>FITNESS <span className="neon-text">AI</span></h1>
        </motion.div>
        <div className="header-actions">
          <motion.button
            className="btn btn-outline"
            onClick={() => {
              setData(initialData)
              localStorage.removeItem(STORAGE_KEY)
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            🗑️ Clear
          </motion.button>
          <motion.button
            className="btn btn-outline"
            onClick={() => window.print()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            🖨️ Print
          </motion.button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="nav">
        {tabs.map(tab => (
          <motion.button
            key={tab.id}
            className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            <span>{tab.icon}</span> {tab.label}
          </motion.button>
        ))}
      </nav>

      {/* Main Content */}
      <main className="main">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && <Dashboard key="dashboard" data={data} calculateBMI={calculateBMI} completedTests={completedTests} getBestCategory={getBestCategory} />}
          {activeTab === 'weekplan' && <WeekPlan key="weekplan" />}
          {activeTab === 'tracker' && <Tracker key="tracker" data={data} updateField={updateField} getScore={getScore} getScoreLabel={getScoreLabel} />}
          {activeTab === 'scoring' && <ScoringGuide key="scoring" />}
          {activeTab === 'analysis' && <Analysis key="analysis" data={data} getScore={getScore} />}
        </AnimatePresence>
      </main>

      {/* Chat Button */}
      <motion.button
        className="chat-toggle"
        onClick={() => setChatOpen(true)}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <span className="chat-icon">💬</span>
        <span className="chat-pulse"></span>
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            className="chat-panel"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
          >
            <div className="chat-header">
              <span>🤖 AI Fitness Assistant</span>
              <button onClick={() => setChatOpen(false)}>✕</button>
            </div>
            <div className="chat-messages">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  className={`chat-message ${msg.role}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {msg.content}
                </motion.div>
              ))}
              {isTyping && (
                <div className="chat-message assistant typing">
                  <span className="typing-dot">•</span>
                  <span className="typing-dot">•</span>
                  <span className="typing-dot">•</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="quick-actions">
              {quickActions.map((action, i) => (
                <button key={i} onClick={() => { setInputMessage(action); handleSendMessage() }}>
                  {action}
                </button>
              ))}
            </div>
            <div className="chat-input">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask me anything..."
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button onClick={handleSendMessage}>➤</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Dashboard Component
function Dashboard({ data, calculateBMI, completedTests, getBestCategory }) {
  const bmi = calculateBMI()
  const completed = completedTests()
  const best = getBestCategory()

  return (
    <motion.div
      className="section dashboard"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className="stats-grid">
        <motion.div
          className="stat-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="stat-glow"></div>
          <div className="stat-label">BMI</div>
          <div className="stat-value">{bmi || '--'}</div>
          <div className="stat-sub">
            {bmi
              ? bmi < 18.5 ? 'Underweight' : bmi >= 25 ? 'Overweight' : 'Healthy'
              : 'Enter weight & height'}
          </div>
        </motion.div>

        <motion.div
          className="stat-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="stat-glow purple"></div>
          <div className="stat-label">Resting HR</div>
          <div className="stat-value">{data['resting-hr'] || '--'}</div>
          <div className="stat-sub">bpm</div>
        </motion.div>

        <motion.div
          className="stat-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="stat-glow green"></div>
          <div className="stat-label">Completed</div>
          <div className="stat-value">{completed}/12</div>
          <div className="stat-sub">Tests logged</div>
        </motion.div>

        <motion.div
          className="stat-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="stat-glow cyan"></div>
          <div className="stat-label">Best Category</div>
          <div className="stat-value">{best?.name || '--'}</div>
          <div className="stat-sub">{best?.label || 'Keep testing'}</div>
        </motion.div>
      </div>

      <div className="tips-card">
        <h3>💡 Pro Tips</h3>
        <ul>
          <li>Warm up 5-10 minutes before each test</li>
          <li>Test at the same time daily for accuracy</li>
          <li>Stay hydrated - aim for 2-3L water daily</li>
          <li>Get 7-8 hours sleep for recovery</li>
        </ul>
      </div>
    </motion.div>
  )
}

// Week Plan Component
function WeekPlan() {
  const days = [
    { day: 1, title: 'Body Measurements', tests: ['Weight', 'Height', 'BMI', 'Resting HR'], color: 'cyan' },
    { day: 2, title: 'Endurance', tests: ['12-min Run Test'], color: 'green' },
    { day: 3, title: 'Strength', tests: ['Push-ups', 'Squats', 'Plank'], color: 'purple' },
    { day: 4, title: 'Speed & Agility', tests: ['30m Sprint', 'Shuttle Run', 'Ladder Drills'], color: 'orange' },
    { day: 5, title: 'Flexibility', tests: ['Sit & Reach', 'Shoulder Flex', 'Hip Mobility'], color: 'cyan' },
    { day: 6, title: 'Core & Balance', tests: ['Single-leg Stand', 'Wall Sit', 'Mountain Climbers'], color: 'purple' },
    { day: 7, title: 'Recovery & Analysis', tests: ['Stretch/Yoga', 'Compare Results', 'Set Goals'], color: 'green' }
  ]

  return (
    <motion.div
      className="section weekplan"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className="week-timeline">
        {days.map((day, i) => (
          <motion.div
            key={day.day}
            className={`day-node ${day.color}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="day-number">{day.day}</div>
            <div className="day-content">
              <h4>Day {day.day} — {day.title}</h4>
              <ul>
                {day.tests.map((test, j) => (
                  <li key={j}>{test}</li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

// Tracker Component
function Tracker({ data, updateField, getScore, getScoreLabel }) {
  const [expandedDay, setExpandedDay] = useState(1)

  const renderScoreBadge = (value, type) => {
    const score = getScore(value, type)
    const info = getScoreLabel(score)
    if (!info) return null
    return <span className={`score-badge ${info.class}`}>{info.label}</span>
  }

  return (
    <motion.div
      className="section tracker"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      {[1, 2, 3, 4, 5, 6, 7].map(day => (
        <motion.div
          key={day}
          className={`tracker-card ${expandedDay === day ? 'expanded' : ''}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: day * 0.05 }}
        >
          <div className="tracker-header" onClick={() => setExpandedDay(expandedDay === day ? 0 : day)}>
            <div className="tracker-title">
              <span className="day-num">Day {day}</span>
              <span className="day-name">
                {day === 1 && 'Body Measurements'}
                {day === 2 && 'Endurance'}
                {day === 3 && 'Strength'}
                {day === 4 && 'Speed & Agility'}
                {day === 5 && 'Flexibility'}
                {day === 6 && 'Core & Balance'}
                {day === 7 && 'Analysis'}
              </span>
            </div>
            <span className="expand-icon">{expandedDay === day ? '−' : '+'}</span>
          </div>

          <AnimatePresence>
            {expandedDay === day && (
              <motion.div
                className="tracker-body"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                {day === 1 && (
                  <div className="input-row">
                    <div className="input-group">
                      <label>Weight (kg)</label>
                      <input type="number" value={data.weight} onChange={e => updateField('weight', e.target.value)} placeholder="68" />
                    </div>
                    <div className="input-group">
                      <label>Height (cm)</label>
                      <input type="number" value={data.height} onChange={e => updateField('height', e.target.value)} placeholder="172" />
                    </div>
                    <div className="input-group">
                      <label>BMI</label>
                      <input type="text" value={data.weight && data.height ? (data.weight / ((data.height / 100) ** 2)).toFixed(1) : ''} readOnly placeholder="--" />
                    </div>
                    <div className="input-group">
                      <label>Resting HR (bpm)</label>
                      <input type="number" value={data['resting-hr']} onChange={e => updateField('resting-hr', e.target.value)} placeholder="68" />
                    </div>
                  </div>
                )}

                {day === 2 && (
                  <div className="input-row">
                    <div className="input-group full">
                      <label>12-minute Run Distance (m)</label>
                      <input type="number" value={data['run-distance']} onChange={e => updateField('run-distance', e.target.value)} placeholder="1840" />
                      {renderScoreBadge(data['run-distance'], 'run')}
                    </div>
                  </div>
                )}

                {day === 3 && (
                  <div className="input-row">
                    <div className="input-group">
                      <label>Push-ups (max)</label>
                      <input type="number" value={data.pushups} onChange={e => updateField('pushups', e.target.value)} placeholder="18" />
                      {renderScoreBadge(data.pushups, 'pushups')}
                    </div>
                    <div className="input-group">
                      <label>Squats in 1 min</label>
                      <input type="number" value={data.squats} onChange={e => updateField('squats', e.target.value)} placeholder="36" />
                    </div>
                    <div className="input-group">
                      <label>Plank (sec)</label>
                      <input type="number" value={data.plank} onChange={e => updateField('plank', e.target.value)} placeholder="52" />
                      {renderScoreBadge(data.plank, 'plank')}
                    </div>
                  </div>
                )}

                {day === 4 && (
                  <div className="input-row">
                    <div className="input-group">
                      <label>30m Sprint (sec)</label>
                      <input type="number" step="0.01" value={data.sprint30} onChange={e => updateField('sprint30', e.target.value)} placeholder="5.12" />
                    </div>
                    <div className="input-group">
                      <label>Shuttle 5×10m (sec)</label>
                      <input type="number" step="0.1" value={data.shuttle} onChange={e => updateField('shuttle', e.target.value)} placeholder="18.6" />
                    </div>
                    <div className="input-group">
                      <label>Ladder Drills</label>
                      <input type="text" value={data.ladder} onChange={e => updateField('ladder', e.target.value)} placeholder="Notes" />
                    </div>
                  </div>
                )}

                {day === 5 && (
                  <div className="input-row">
                    <div className="input-group">
                      <label>Sit & Reach (cm)</label>
                      <input type="number" value={data['sit-reach']} onChange={e => updateField('sit-reach', e.target.value)} placeholder="9" />
                    </div>
                    <div className="input-group">
                      <label>Shoulder Flexibility</label>
                      <select value={data['shoulder-flex']} onChange={e => updateField('shoulder-flex', e.target.value)}>
                        <option value="">Select...</option>
                        <option value="Good">Good</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Poor">Poor</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Hip Mobility</label>
                      <select value={data['hip-mobility']} onChange={e => updateField('hip-mobility', e.target.value)}>
                        <option value="">Select...</option>
                        <option value="Good">Good</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Poor">Poor</option>
                      </select>
                    </div>
                  </div>
                )}

                {day === 6 && (
                  <div className="input-row">
                    <div className="input-group">
                      <label>Single-leg Stand (sec)</label>
                      <input type="number" value={data['single-leg']} onChange={e => updateField('single-leg', e.target.value)} placeholder="28" />
                    </div>
                    <div className="input-group">
                      <label>Wall Sit (sec)</label>
                      <input type="number" value={data['wall-sit']} onChange={e => updateField('wall-sit', e.target.value)} placeholder="70" />
                    </div>
                    <div className="input-group">
                      <label>Mountain Climbers (1 min)</label>
                      <input type="number" value={data['mountain-climbers']} onChange={e => updateField('mountain-climbers', e.target.value)} placeholder="52" />
                    </div>
                  </div>
                )}

                {day === 7 && (
                  <div className="input-group full">
                    <label>Notes / Week Analysis</label>
                    <textarea value={data.notes} onChange={e => updateField('notes', e.target.value)} rows="4" placeholder="Strong in endurance. Need better core and sprint work..." />
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </motion.div>
  )
}

// Scoring Guide Component
function ScoringGuide() {
  const scores = [
    { test: 'Push-ups', beginner: '<10', average: '10-20', good: '20+' },
    { test: 'Plank', beginner: '<30 sec', average: '30-60 sec', good: '60+ sec' },
    { test: '12-min Run', beginner: '<1500m', average: '1500-2000m', good: '2000+ m' },
    { test: 'BMI', beginner: '<18.5 or 25+', average: '18.5-24.9', good: 'Healthy' },
    { test: 'Squats (1 min)', beginner: '<20', average: '20-35', good: '35+' },
    { test: '30m Sprint', beginner: '>6 sec', average: '4.5-6 sec', good: '<4.5 sec' }
  ]

  return (
    <motion.div
      className="section scoring"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className="scoring-table">
        <table>
          <thead>
            <tr>
              <th>Test</th>
              <th>Beginner</th>
              <th>Average</th>
              <th>Good</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((row, i) => (
              <motion.tr
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <td>{row.test}</td>
                <td><span className="score-badge score-beginner">{row.beginner}</span></td>
                <td><span className="score-badge score-average">{row.average}</span></td>
                <td><span className="score-badge score-good">{row.good}</span></td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  )
}

// Analysis Component
function Analysis({ data, getScore }) {
  const strong = []
  const weak = []

  const runScore = getScore(data['run-distance'], 'run')
  if (runScore === 'good') strong.push('Endurance - Excellent 12-min run distance')
  else if (runScore === 'beginner') weak.push('Endurance - Try interval training to build stamina')

  const pushupScore = getScore(data.pushups, 'pushups')
  if (pushupScore === 'good') strong.push('Upper Body - Great push-up strength')
  else if (pushupScore === 'beginner') weak.push('Upper Body - Start with knee push-ups')

  const plankScore = getScore(data.plank, 'plank')
  if (plankScore === 'good') strong.push('Core - Excellent plank hold')
  else if (plankScore === 'beginner') weak.push('Core - Focus on form before duration')

  if (data['hip-mobility'] === 'Good' || data['shoulder-flex'] === 'Good') strong.push('Flexibility - Great mobility')
  if (data['hip-mobility'] === 'Poor') weak.push('Flexibility - Daily stretching needed')

  return (
    <motion.div
      className="section analysis"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className="analysis-grid">
        <motion.div
          className="analysis-card strong"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3>💪 Strong Areas</h3>
          {strong.length > 0 ? (
            <ul>{strong.map((s, i) => <li key={i}>{s}</li>)}</ul>
          ) : (
            <p className="empty">Complete tests to see strong areas</p>
          )}
        </motion.div>

        <motion.div
          className="analysis-card weak"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3>⚠️ Needs Work</h3>
          {weak.length > 0 ? (
            <ul>{weak.map((w, i) => <li key={i}>{w}</li>)}</ul>
          ) : (
            <p className="empty">No major weak areas detected</p>
          )}
        </motion.div>

        <motion.div
          className="analysis-card next"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3>🎯 Next Steps</h3>
          <ul>
            {strong.length > 0 || weak.length > 0 ? (
              <>
                <li>Repeat tests next week at same time</li>
                <li>Focus on weak areas with targeted exercises</li>
                <li>Track progress daily</li>
              </>
            ) : (
              <li>Enter test results to get personalized recommendations</li>
            )}
          </ul>
        </motion.div>
      </div>
    </motion.div>
  )
}

export default App