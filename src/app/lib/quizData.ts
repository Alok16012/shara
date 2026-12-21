export type QuizCategory = "gk" | "science" | "history" | "math" | "sports";

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  category: QuizCategory;
}

export const QUIZ_CATEGORIES: { id: QuizCategory | "all"; title: string; subtitle: string; count: number; badge: string }[] = [
  { id: "all", title: "Daily Mega GK Quiz", subtitle: "Mixed General Knowledge, Science & Logic", count: 10, badge: "POPULAR" },
  { id: "gk", title: "General Knowledge", subtitle: "India & World Awareness, Capitals & Facts", count: 8, badge: "DAILY" },
  { id: "science", title: "Science & Technology", subtitle: "Physics, Chemistry, Biology & Space", count: 8, badge: "STEM" },
  { id: "history", title: "India & World History", subtitle: "Freedom Struggle, Monuments & Heritage", count: 6, badge: "CLASSIC" },
  { id: "math", title: "Math & Logical Reasoning", subtitle: "Number Series, Speed Math & Puzzles", count: 6, badge: "BRAIN" },
  { id: "sports", title: "Sports & Culture", subtitle: "Cricket, Olympics, Awards & Literature", count: 6, badge: "FUN" },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Which planet is known as the Red Planet in our solar system?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    answerIndex: 1,
    explanation: "Mars appears reddish due to iron oxide (rust) on its surface.",
    category: "science",
  },
  {
    id: 2,
    question: "Who was the first Prime Minister of independent India?",
    options: ["Sardar Vallabhbhai Patel", "Dr. Rajendra Prasad", "Jawaharlal Nehru", "Subhas Chandra Bose"],
    answerIndex: 2,
    explanation: "Pandit Jawaharlal Nehru served as India's first Prime Minister from 1947 to 1964.",
    category: "history",
  },
  {
    id: 3,
    question: "What is the capital city of Japan?",
    options: ["Osaka", "Kyoto", "Tokyo", "Hiroshima"],
    answerIndex: 2,
    explanation: "Tokyo has been the capital of Japan since 1868.",
    category: "gk",
  },
  {
    id: 4,
    question: "Which gas makes up the largest percentage of Earth's atmosphere?",
    options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"],
    answerIndex: 2,
    explanation: "Earth's atmosphere consists of about 78% Nitrogen and 21% Oxygen.",
    category: "science",
  },
  {
    id: 5,
    question: "What is the next number in the series: 4, 9, 16, 25, 36, ...?",
    options: ["45", "48", "49", "52"],
    answerIndex: 2,
    explanation: "These are consecutive squares: 2², 3², 4², 5², 6², so the next is 7² = 49.",
    category: "math",
  },
  {
    id: 6,
    question: "Which Indian cricketer is famously nicknamed 'Master Blaster'?",
    options: ["Virat Kohli", "Sachin Tendulkar", "MS Dhoni", "Sunil Gavaskar"],
    answerIndex: 1,
    explanation: "Sachin Tendulkar is widely known as the Master Blaster and holds 100 international centuries.",
    category: "sports",
  },
  {
    id: 7,
    question: "Which is the largest ocean on Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean"],
    answerIndex: 2,
    explanation: "The Pacific Ocean covers more than 30% of Earth's surface, making it the largest ocean.",
    category: "gk",
  },
  {
    id: 8,
    question: "What is the chemical symbol for Gold?",
    options: ["Go", "Gd", "Ag", "Au"],
    answerIndex: 3,
    explanation: "Au comes from the Latin word for gold, 'Aurum'.",
    category: "science",
  },
  {
    id: 9,
    question: "In which year did India win its first Cricket World Cup?",
    options: ["1979", "1983", "1987", "2011"],
    answerIndex: 1,
    explanation: "Led by Kapil Dev, India won its first Cricket World Cup on 25 June 1983 at Lord's.",
    category: "sports",
  },
  {
    id: 10,
    question: "If a train travels at 60 km/h, how much distance will it cover in 45 minutes?",
    options: ["30 km", "40 km", "45 km", "50 km"],
    answerIndex: 2,
    explanation: "45 minutes is 3/4 of an hour. 60 × (3/4) = 45 km.",
    category: "math",
  },
  {
    id: 11,
    question: "Who wrote the Indian National Anthem 'Jana Gana Mana'?",
    options: ["Bankim Chandra Chatterjee", "Rabindranath Tagore", "Sarojini Naidu", "Muhammad Iqbal"],
    answerIndex: 1,
    explanation: "Nobel Laureate Rabindranath Tagore composed 'Jana Gana Mana' in 1911.",
    category: "history",
  },
  {
    id: 12,
    question: "Which vitamin is primarily produced when human skin is exposed to sunlight?",
    options: ["Vitamin A", "Vitamin C", "Vitamin D", "Vitamin K"],
    answerIndex: 2,
    explanation: "Sunlight triggers Vitamin D synthesis in the skin, essential for bone health.",
    category: "science",
  },
  {
    id: 13,
    question: "Which monument is also known as the 'Symbol of Love' in Agra?",
    options: ["Qutub Minar", "Red Fort", "Taj Mahal", "Hawa Mahal"],
    answerIndex: 2,
    explanation: "The Taj Mahal was built in Agra by Emperor Shah Jahan in the 17th century.",
    category: "history",
  },
  {
    id: 14,
    question: "What is 15% of 200?",
    options: ["20", "25", "30", "35"],
    answerIndex: 2,
    explanation: "15% of 200 = (15 / 100) × 200 = 30.",
    category: "math",
  },
  {
    id: 15,
    question: "Which country is known as the 'Land of the Rising Sun'?",
    options: ["South Korea", "Thailand", "Japan", "Vietnam"],
    answerIndex: 2,
    explanation: "Japan is called Nippon/Nihon, meaning 'origin of the sun'.",
    category: "gk",
  },
  {
    id: 16,
    question: "How many players are there in a standard football (soccer) team on the field?",
    options: ["9", "10", "11", "12"],
    answerIndex: 2,
    explanation: "Each football team fields 11 players, including 1 goalkeeper.",
    category: "sports",
  },
  {
    id: 17,
    question: "Which organ in the human body pumps blood throughout the circulatory system?",
    options: ["Lungs", "Liver", "Heart", "Kidneys"],
    answerIndex: 2,
    explanation: "The heart acts as a muscular pump circulating oxygenated and deoxygenated blood.",
    category: "science",
  },
  {
    id: 18,
    question: "Which is the longest river in India?",
    options: ["Yamuna", "Godavari", "Ganga", "Narmada"],
    answerIndex: 2,
    explanation: "The Ganga flows over 2,525 km through India, making it the country's longest river.",
    category: "gk",
  },
  {
    id: 19,
    question: "Find the missing number: 3, 6, 12, 24, ?, 96",
    options: ["36", "42", "48", "54"],
    answerIndex: 2,
    explanation: "Each number is multiplied by 2: 24 × 2 = 48.",
    category: "math",
  },
  {
    id: 20,
    question: "Who is known as the 'Father of the Indian Constitution'?",
    options: ["Mahatma Gandhi", "Dr. B. R. Ambedkar", "C. Rajagopalachari", "Bal Gangadhar Tilak"],
    answerIndex: 1,
    explanation: "Dr. Bhimrao Ramji Ambedkar chaired the Drafting Committee of the Indian Constitution.",
    category: "history",
  },
  {
    id: 21,
    question: "What does 'CPU' stand for in computing?",
    options: ["Central Process Unit", "Central Processing Unit", "Computer Personal Unit", "Core Program Utility"],
    answerIndex: 1,
    explanation: "CPU stands for Central Processing Unit, the primary processor of a computer.",
    category: "science",
  },
  {
    id: 22,
    question: "Which Indian city is known as the 'Pink City'?",
    options: ["Udaipur", "Jodhpur", "Jaipur", "Bikaner"],
    answerIndex: 2,
    explanation: "Jaipur, the capital of Rajasthan, is famous as the Pink City for its terracotta-pink buildings.",
    category: "gk",
  },
  {
    id: 23,
    question: "How many rings are there in the Olympic symbol?",
    options: ["4", "5", "6", "7"],
    answerIndex: 1,
    explanation: "The 5 interlocking rings represent the five inhabited continents of the world.",
    category: "sports",
  },
  {
    id: 24,
    question: "What is the square root of 144?",
    options: ["11", "12", "13", "14"],
    answerIndex: 1,
    explanation: "12 × 12 = 144, so the square root of 144 is 12.",
    category: "math",
  },
  {
    id: 25,
    question: "Which space agency successfully landed Chandrayaan-3 near the Moon's south pole?",
    options: ["NASA", "ESA", "ISRO", "JAXA"],
    answerIndex: 2,
    explanation: "India's ISRO achieved the historic Chandrayaan-3 lunar south pole landing in August 2023.",
    category: "science",
  },
  {
    id: 26,
    question: "Which festival is famously known as the 'Festival of Lights' in India?",
    options: ["Holi", "Diwali", "Pongal", "Onam"],
    answerIndex: 1,
    explanation: "Diwali celebrates light over darkness with diyas, lamps, and festivities.",
    category: "sports",
  },
  {
    id: 27,
    question: "What is the currency of the United Kingdom?",
    options: ["Euro", "Dollar", "Pound Sterling", "Franc"],
    answerIndex: 2,
    explanation: "The official currency of the UK is the British Pound Sterling (GBP).",
    category: "gk",
  },
  {
    id: 28,
    question: "If 5 pens cost ₹75, what is the cost of 8 pens?",
    options: ["₹100", "₹110", "₹120", "₹135"],
    answerIndex: 2,
    explanation: "1 pen costs 75 / 5 = ₹15. Therefore, 8 pens cost 8 × 15 = ₹120.",
    category: "math",
  },
  {
    id: 29,
    question: "Who was the first Indian woman to go to space?",
    options: ["Sunita Williams", "Kalpana Chawla", "Tessy Thomas", "Ritu Karidhal"],
    answerIndex: 1,
    explanation: "Kalpana Chawla first flew to space in 1997 aboard Space Shuttle Columbia.",
    category: "history",
  },
  {
    id: 30,
    question: "Which instrument is used to measure atmospheric pressure?",
    options: ["Thermometer", "Barometer", "Hygrometer", "Anemometer"],
    answerIndex: 1,
    explanation: "A barometer measures atmospheric pressure and helps forecast weather changes.",
    category: "science",
  },
];

export function getQuizForMarket(topicOrCat?: string, count: number = 10): QuizQuestion[] {
  const key = (topicOrCat || "all").toLowerCase();
  const matched =
    key === "all"
      ? QUIZ_QUESTIONS
      : QUIZ_QUESTIONS.filter((q) => q.category === key || key.includes(q.category));
  const pool = matched.length >= 4 ? matched : QUIZ_QUESTIONS;
  const shuffled = [...pool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
