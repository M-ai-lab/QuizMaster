require('dotenv').config();
const mongoose = require('mongoose');
const Question = require('./models/Question');

// Format: [question, correct answer, wrong 1, wrong 2, wrong 3]
const DATA = {
  Science: [
    ['Which planet in our solar system is known as the Red Planet?', 'Mars', 'Venus', 'Jupiter', 'Saturn'],
    ['Which gas do plants absorb from the atmosphere for photosynthesis?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Hydrogen'],
    ['What is the chemical formula of water?', 'H2O', 'CO2', 'O2', 'NaCl'],
    ['What is the hardest natural substance?', 'Diamond', 'Gold', 'Iron', 'Quartz'],
    ['How many bones are in an adult human body?', '206', '201', '212', '198'],
    ['Which part of the cell is called its powerhouse?', 'Mitochondria', 'Nucleus', 'Ribosome', 'Golgi apparatus'],
    ['What is the approximate speed of light?', '300,000 km/s', '150,000 km/s', '30,000 km/s', '3,000,000 km/s'],
    ['Which is the largest planet in our solar system?', 'Jupiter', 'Saturn', 'Neptune', 'Earth'],
    ['Who proposed the theory of relativity?', 'Albert Einstein', 'Isaac Newton', 'Niels Bohr', 'Galileo Galilei'],
    ['What is the atomic number of carbon?', '6', '12', '8', '14'],
    ['Which star is closest to Earth?', 'The Sun', 'Proxima Centauri', 'Sirius', 'Betelgeuse'],
    ['Which force keeps the planets in orbit around the Sun?', 'Gravity', 'Magnetism', 'Friction', 'Inertia'],
    ['Which blood group is known as the universal donor?', 'O negative', 'AB positive', 'A positive', 'B negative'],
    ['Which vitamin does our body make from sunlight?', 'Vitamin D', 'Vitamin C', 'Vitamin A', 'Vitamin K'],
    ['What is the process of a liquid turning into a gas called?', 'Evaporation', 'Condensation', 'Freezing', 'Melting'],
  ],
  History: [
    ['Who was the first President of the United States?', 'George Washington', 'Abraham Lincoln', 'Thomas Jefferson', 'John Adams'],
    ['In which year did India gain independence?', '1947', '1945', '1950', '1942'],
    ['Which ancient civilization built the pyramids of Giza?', 'Egyptians', 'Romans', 'Mayans', 'Greeks'],
    ['In which year did World War II end?', '1945', '1939', '1943', '1948'],
    ['Who led the Salt March in 1930?', 'Mahatma Gandhi', 'Jawaharlal Nehru', 'Subhas Chandra Bose', 'Bhagat Singh'],
    ['The French Revolution began in which year?', '1789', '1776', '1804', '1815'],
    ['Who was the first Emperor of Rome?', 'Augustus', 'Julius Caesar', 'Nero', 'Constantine'],
    ['Which wall fell in 1989, symbolising the end of the Cold War?', 'Berlin Wall', 'Great Wall of China', "Hadrian's Wall", 'Western Wall'],
    ['Who is credited with reaching the Americas in 1492?', 'Christopher Columbus', 'Vasco da Gama', 'Ferdinand Magellan', 'James Cook'],
    ['Which empire was founded by Genghis Khan?', 'Mongol Empire', 'Ottoman Empire', 'Persian Empire', 'Roman Empire'],
    ['Which Mughal emperor built the Taj Mahal?', 'Shah Jahan', 'Akbar', 'Babur', 'Aurangzeb'],
    ['In which year did the Titanic sink?', '1912', '1905', '1920', '1898'],
    ['Who was the first Prime Minister of independent India?', 'Jawaharlal Nehru', 'Sardar Vallabhbhai Patel', 'Lal Bahadur Shastri', 'Rajendra Prasad'],
    ["Which battle ended Napoleon's rule in 1815?", 'Battle of Waterloo', 'Battle of Trafalgar', 'Battle of Austerlitz', 'Battle of Leipzig'],
    ['Emperor Ashoka belonged to which empire?', 'Maurya Empire', 'Gupta Empire', 'Chola Empire', 'Maratha Empire'],
  ],
  Geography: [
    ['What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
    ['Which river flows through Cairo?', 'Nile', 'Amazon', 'Danube', 'Ganges'],
    ['Which is the largest continent by area?', 'Asia', 'Africa', 'Europe', 'North America'],
    ['What is the capital of Japan?', 'Tokyo', 'Kyoto', 'Osaka', 'Seoul'],
    ['Which is the largest hot desert in the world?', 'Sahara', 'Gobi', 'Kalahari', 'Thar'],
    ['Which is the smallest country in the world by area?', 'Vatican City', 'Monaco', 'San Marino', 'Liechtenstein'],
    ['Mount Everest lies on the border of Nepal and which country?', 'China', 'India', 'Bhutan', 'Pakistan'],
    ['What is the capital of Canada?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal'],
    ['Which is the largest ocean on Earth?', 'Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'],
    ['Which river is considered the holiest in India?', 'Ganga', 'Yamuna', 'Godavari', 'Krishna'],
    ['Which country is known as the Land of the Rising Sun?', 'Japan', 'China', 'Thailand', 'South Korea'],
    ['What is the capital of Brazil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'],
    ['Which strait separates Europe from Africa?', 'Strait of Gibraltar', 'Bosphorus', 'Strait of Hormuz', 'Strait of Malacca'],
    ['Which is the largest country in the world by area?', 'Russia', 'Canada', 'China', 'United States'],
    ['Nairobi is the capital of which country?', 'Kenya', 'Ethiopia', 'Tanzania', 'Uganda'],
  ],
  Technology: [
    ['What does HTML stand for?', 'HyperText Markup Language', 'High Text Machine Language', 'HyperTool Markup Language', 'Home Text Markup Language'],
    ['Who founded Microsoft?', 'Bill Gates and Paul Allen', 'Steve Jobs', 'Mark Zuckerberg', 'Larry Page'],
    ['What does CPU stand for?', 'Central Processing Unit', 'Central Program Utility', 'Computer Personal Unit', 'Core Processing Unit'],
    ['Which language is used to style web pages?', 'CSS', 'Python', 'SQL', 'Java'],
    ['What does AI stand for?', 'Artificial Intelligence', 'Automated Input', 'Applied Interface', 'Advanced Integration'],
    ['Which company owns the Android operating system?', 'Google', 'Apple', 'Microsoft', 'Nokia'],
    ['What does URL stand for?', 'Uniform Resource Locator', 'Universal Resource Link', 'Uniform Retrieval Locator', 'Unified Resource Location'],
    ['Which of these is a document-oriented database?', 'MongoDB', 'MySQL', 'PostgreSQL', 'Oracle'],
    ['Which programming language was created by Guido van Rossum?', 'Python', 'Java', 'C++', 'Ruby'],
    ['What does RAM stand for?', 'Random Access Memory', 'Read Access Memory', 'Rapid Application Memory', 'Run Anytime Memory'],
    ['Which protocol is used for secure web browsing?', 'HTTPS', 'FTP', 'SMTP', 'HTTP'],
    ['Which version control system was created by Linus Torvalds?', 'Git', 'SVN', 'Mercurial', 'CVS'],
    ['Which JavaScript runtime is built on Chrome’s V8 engine?', 'Node.js', 'Django', 'Flask', 'Laravel'],
    ['How many bits are in one byte?', '8', '4', '16', '10'],
    ['Which company makes the iPhone?', 'Apple', 'Samsung', 'Google', 'Sony'],
  ],
  Sports: [
    ['How many players from one team are on the field in cricket?', '11', '9', '12', '10'],
    ['Which country won the 2011 Cricket World Cup?', 'India', 'Sri Lanka', 'Australia', 'Pakistan'],
    ['Which city hosted the Olympic Games that were held in 2021?', 'Tokyo', 'Paris', 'Rio de Janeiro', 'London'],
    ['Which sport is Wimbledon associated with?', 'Tennis', 'Golf', 'Cricket', 'Badminton'],
    ["Which cricketer is known as the 'Master Blaster'?", 'Sachin Tendulkar', 'Virat Kohli', 'MS Dhoni', 'Rahul Dravid'],
    ['How many rings are on the Olympic flag?', '5', '4', '6', '7'],
    ['Which country won the 2022 FIFA World Cup?', 'Argentina', 'France', 'Croatia', 'Brazil'],
    ['Which sport uses a shuttlecock?', 'Badminton', 'Tennis', 'Squash', 'Table tennis'],
    ['In which country is the Tour de France held?', 'France', 'Italy', 'Spain', 'Belgium'],
    ['How many points is a shot from beyond the arc worth in basketball?', '3', '2', '4', '1'],
    ['Who captained India to the 1983 Cricket World Cup win?', 'Kapil Dev', 'Sunil Gavaskar', 'Mohinder Amarnath', 'Bishan Bedi'],
    ['What is the distance of a full marathon?', '42.195 km', '21.097 km', '26 km', '50 km'],
    ['Usain Bolt is famous for which sport?', 'Sprinting', 'Swimming', 'Boxing', 'Long jump'],
    ['What does IPL stand for?', 'Indian Premier League', 'International Premier League', 'Indian Pro League', 'Indian Players League'],
    ['How many players of one team are on court in volleyball?', '6', '5', '7', '8'],
  ],
  Movies: [
    ['Who directed the 1997 film Titanic?', 'James Cameron', 'Steven Spielberg', 'Christopher Nolan', 'Ridley Scott'],
    ["Which film features the line 'I'll be back'?", 'The Terminator', 'Rambo', 'Die Hard', 'RoboCop'],
    ['Who directed the film Baahubali?', 'S. S. Rajamouli', 'Shankar', 'Mani Ratnam', 'Sukumar'],
    ['Which animated film features a lion named Simba?', 'The Lion King', 'Aladdin', 'Frozen', 'Moana'],
    ['Who plays Iron Man in the Marvel Cinematic Universe?', 'Robert Downey Jr.', 'Chris Evans', 'Chris Hemsworth', 'Mark Ruffalo'],
    ['Which song from RRR won the Oscar for Best Original Song?', 'Naatu Naatu', 'Jai Ho', 'Kesariya', 'Chaiyya Chaiyya'],
    ['Who directed the film Inception?', 'Christopher Nolan', 'Quentin Tarantino', 'Martin Scorsese', 'David Fincher'],
    ['Hogwarts is a school in which film series?', 'Harry Potter', 'The Lord of the Rings', 'Narnia', 'Twilight'],
    ['Who played Jack Dawson in Titanic?', 'Leonardo DiCaprio', 'Brad Pitt', 'Tom Cruise', 'Johnny Depp'],
    ['Which film is set in the fictional nation of Wakanda?', 'Black Panther', 'Thor', 'Doctor Strange', 'Aquaman'],
    ['Which 1975 Bollywood film has the villain Gabbar Singh?', 'Sholay', 'Deewar', 'Don', 'Zanjeer'],
    ['Who directed Jurassic Park?', 'Steven Spielberg', 'George Lucas', 'Peter Jackson', 'Tim Burton'],
    ['In The Matrix, which pill does Neo choose?', 'Red pill', 'Blue pill', 'Green pill', 'Yellow pill'],
    ['Which film series features the character Jack Sparrow?', 'Pirates of the Caribbean', 'Treasure Island', 'Hook', 'Waterworld'],
    ['Who directed the film 3 Idiots?', 'Rajkumar Hirani', 'Karan Johar', 'Farhan Akhtar', 'Anurag Kashyap'],
  ],
  Literature: [
    ['Who wrote Romeo and Juliet?', 'William Shakespeare', 'Charles Dickens', 'Jane Austen', 'Mark Twain'],
    ['Who is the author of the Harry Potter books?', 'J. K. Rowling', 'J. R. R. Tolkien', 'Roald Dahl', 'C. S. Lewis'],
    ["Who wrote India's national anthem?", 'Rabindranath Tagore', 'Bankim Chandra Chatterjee', 'Sarojini Naidu', 'Premchand'],
    ['Who wrote Pride and Prejudice?', 'Jane Austen', 'Emily Brontë', 'Charlotte Brontë', 'George Eliot'],
    ['Who wrote the novel 1984?', 'George Orwell', 'Aldous Huxley', 'Ray Bradbury', 'H. G. Wells'],
    ['Who is traditionally credited with writing the Ramayana?', 'Valmiki', 'Vyasa', 'Kalidasa', 'Tulsidas'],
    ["Which novel begins with the line 'Call me Ishmael'?", 'Moby-Dick', 'Treasure Island', 'Great Expectations', 'Ulysses'],
    ['Who wrote The Alchemist?', 'Paulo Coelho', 'Gabriel García Márquez', 'Khaled Hosseini', 'Haruki Murakami'],
    ['Who wrote the autobiography Wings of Fire?', 'A. P. J. Abdul Kalam', 'Chetan Bhagat', 'Arundhati Roy', 'R. K. Narayan'],
    ['Who wrote The Great Gatsby?', 'F. Scott Fitzgerald', 'Ernest Hemingway', 'John Steinbeck', 'William Faulkner'],
    ['Who created the detective Sherlock Holmes?', 'Arthur Conan Doyle', 'Agatha Christie', 'Edgar Allan Poe', 'Dan Brown'],
    ['Who wrote Malgudi Days?', 'R. K. Narayan', 'Ruskin Bond', 'Mulk Raj Anand', 'Khushwant Singh'],
    ['Who wrote Les Misérables?', 'Victor Hugo', 'Alexandre Dumas', 'Leo Tolstoy', 'Gustave Flaubert'],
    ['Who wrote The Hobbit?', 'J. R. R. Tolkien', 'C. S. Lewis', 'Philip Pullman', 'Neil Gaiman'],
    ['Who wrote Don Quixote?', 'Miguel de Cervantes', 'Dante Alighieri', 'Homer', 'Franz Kafka'],
  ],
  'General Knowledge': [
    ['How many days are there in a leap year?', '366', '365', '364', '367'],
    ['Which is the national animal of India?', 'Tiger', 'Lion', 'Elephant', 'Leopard'],
    ['What is the currency of Japan?', 'Yen', 'Won', 'Yuan', 'Ringgit'],
    ['Which is the largest mammal on Earth?', 'Blue whale', 'African elephant', 'Giraffe', 'Hippopotamus'],
    ['How many continents are there?', '7', '6', '5', '8'],
    ['How many colours are there in a rainbow?', '7', '6', '8', '5'],
    ['Which festival is known as the festival of lights?', 'Diwali', 'Holi', 'Eid', 'Pongal'],
    ['Which is the national flower of India?', 'Lotus', 'Rose', 'Marigold', 'Jasmine'],
    ['Who is known as the Father of the Nation in India?', 'Mahatma Gandhi', 'Jawaharlal Nehru', 'Sardar Patel', 'B. R. Ambedkar'],
    ['Which is the largest organ of the human body?', 'Skin', 'Liver', 'Heart', 'Lungs'],
    ['Which language has the most native speakers in the world?', 'Mandarin Chinese', 'English', 'Hindi', 'Spanish'],
    ['Which metal is liquid at room temperature?', 'Mercury', 'Iron', 'Aluminium', 'Lead'],
    ['How many minutes are there in a day?', '1440', '1240', '1640', '2400'],
    ['Which is the tallest animal in the world?', 'Giraffe', 'Elephant', 'Camel', 'Ostrich'],
    ['How many pieces does each player start with in chess?', '16', '12', '18', '20'],
  ],
};

// Extra questions and new categories live in questionsExtra.js
const EXTRA = require('./questionsExtra');
for (const [cat, rows] of Object.entries(EXTRA)) DATA[cat] = [...(DATA[cat] || []), ...rows];
const MORE = require('./questionsMore');
for (const [cat, rows] of Object.entries(MORE)) DATA[cat] = [...(DATA[cat] || []), ...rows];

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Question.deleteMany({});
  const docs = [];
  for (const [category, rows] of Object.entries(DATA)) {
    for (const [text, right, ...wrong] of rows) {
      const options = shuffle([right, ...wrong]);
      docs.push({ category, text, options, correctIndex: options.indexOf(right) });
    }
  }
  await Question.insertMany(docs);
  console.log(`Seeded ${docs.length} questions in ${Object.keys(DATA).length} categories`);
  await mongoose.disconnect();
})();
