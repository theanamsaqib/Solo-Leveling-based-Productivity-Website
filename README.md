# **Level Up Daily ⚔️**

A gamified productivity application inspired by "Solo Leveling". Track your daily tasks as quests, earn XP and Coins, gamble your earnings in the Shadow Casino, and upgrade your hunter profile.

## **Features**

* **Dashboard:** Create and complete daily quests (Easy, Medium, Hard).  
* **Gamification:** Earn XP to level up and Coins to spend.  
* **Hunter Profile:** Visual stats (Strength, Intelligence, etc.) that grow with you.  
* **Shadow Casino:** Risk your coins in mini-games like "7 Up Down", "Number Match", and "Range Guess".  
* **Shop:** Buy cosmetic upgrades and titles.  
* **Stats:** View productivity analytics and rank progress.  
* **Authentication:** Sign up, Login, or Guest access supported.

## **Prerequisites**

Before you begin, ensure you have **Node.js** installed on your computer.

## **Installation**

1. **Clone or Download** this repository.  
2. Open your terminal/command prompt in the project folder.  
3. Install the required dependencies:  
   npm install

## **Firebase Configuration (Crucial Step)**

This app requires a Firebase backend to store user data.

1. Go to the [Firebase Console](https://console.firebase.google.com/).  
2. Create a new project.  
3. Navigate to **Build** \> **Authentication** and enable **Email/Password** and **Anonymous** sign-in methods.  
4. Navigate to **Build** \> **Firestore Database** and create a database (start in **Test Mode** for easier setup).  
5. Click the **Gear Icon** (Project Settings) \> **General**.  
6. Scroll down to "Your apps", click the **Web (\</\>)** icon to register a web app.  
7. Copy the firebaseConfig object provided.  
8. Open src/App.jsx in your code editor.  
9. Find the firebaseConfig section and replace the placeholder keys with your real keys:  
   // src/App.jsx  
   const firebaseConfig \= {  
       apiKey: "AIzaSy...",  
       authDomain: "your-project.firebaseapp.com",  
       projectId: "your-project",  
       storageBucket: "your-project.appspot.com",  
       messagingSenderId: "123...",  
       appId: "1:123..."  
   };

## **Running the App**

Once configured, start the development server:

npm start

Open [http://localhost:3000](https://www.google.com/search?q=http://localhost:3000) to view it in your browser.

## **Deployment**

To share your app with the world, you can deploy it for free using **Vercel**:

1. Push your code to a GitHub repository.  
2. Go to [Vercel.com](https://vercel.com) and sign in.  
3. Click "Add New Project" and select your repository.  
4. Click **Deploy**.

(I combined all the code into single file because my PC did not have enough storage)