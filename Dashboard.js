import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import Image from "next/image";

// ✅ Firebase
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

// ✅ Firebase-Konfiguration – Deine Daten eintragen!
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [tiktokFollowers, setTiktokFollowers] = useState(0);
  const [instagramFollowers, setInstagramFollowers] = useState(0);
  const [youtubeSubs, setYoutubeSubs] = useState(0);
  const [ebookSales, setEbookSales] = useState(0);
  const [creatorRewards, setCreatorRewards] = useState(0);
  const [youtubeRevenue, setYoutubeRevenue] = useState(0);
  const [scripts, setScripts] = useState([]);
  const [newScript, setNewScript] = useState("");
  const [optimizedScript, setOptimizedScript] = useState("");
  const [hashtags, setHashtags] = useState("");

  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  const addScript = () => {
    if (newScript.trim() !== "") {
      setScripts([...scripts, newScript]);
      setNewScript("");
    }
  };

  const optimizeScript = () => {
    setOptimizedScript(newScript + " ✨ (Optimiert)");
    setHashtags("#Mindset #Motivation #Erfolg #Selbstwert #Klarheit");
  };

  const handleProfileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleLogin = () => {
    signInWithPopup(auth, provider)
      .then((result) => {
        setUser(result.user);
        loadData(result.user.uid);
      })
      .catch((error) => console.error(error));
  };

  const handleLogout = () => {
    signOut(auth).then(() => setUser(null));
  };

  const saveData = async () => {
    if (!user) return;
    const docRef = doc(db, "users", user.uid);
    await setDoc(docRef, {
      tiktokFollowers,
      instagramFollowers,
      youtubeSubs,
      ebookSales,
      creatorRewards,
      youtubeRevenue,
      scripts,
    });
  };

  const loadData = async (uid) => {
    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      setTiktokFollowers(data.tiktokFollowers || 0);
      setInstagramFollowers(data.instagramFollowers || 0);
      setYoutubeSubs(data.youtubeSubs || 0);
      setEbookSales(data.ebookSales || 0);
      setCreatorRewards(data.creatorRewards || 0);
      setYoutubeRevenue(data.youtubeRevenue || 0);
      setScripts(data.scripts || []);
    }
  };

  const totalRevenue = creatorRewards + youtubeRevenue + ebookSales * 9;
  const revenueGoal = 2000;
  const progress = Math.min((totalRevenue / revenueGoal) * 100, 100);

  const data = [
    { platform: "TikTok", followers: tiktokFollowers },
    { platform: "Instagram", followers: instagramFollowers },
    { platform: "YouTube", followers: youtubeSubs },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      console.log("🔄 Automatische Datenaktualisierung...");
      saveData();
    }, 86400000);
    return () => clearInterval(interval);
  }, [tiktokFollowers, instagramFollowers, youtubeSubs, ebookSales, creatorRewards, youtubeRevenue, scripts]);

  return (
    <motion.div
      className="p-6 max-w-4xl mx-auto bg-gradient-to-b from-purple-100 via-white to-purple-50 rounded-2xl shadow-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex items-center gap-4 mb-4">
        {previewImage ? (
          <Image src={previewImage} alt="Profilbild" width={50} height={50} className="rounded-full" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-purple-200 flex items-center justify-center text-purple-700 font-bold">M</div>
        )}
        <h1 className="text-4xl font-extrabold text-purple-700">Mindset5553 Dashboard</h1>
      </div>

      {!user ? (
        <button className="bg-purple-500 hover:bg-purple-600 mb-4 p-2 text-white rounded" onClick={handleLogin}>
          Mit Google anmelden
        </button>
      ) : (
        <div className="flex gap-2 mb-4">
          <span className="text-purple-700">Eingeloggt als {user.displayName}</span>
          <button className="bg-gray-300 hover:bg-gray-400 p-2 rounded" onClick={handleLogout}>
            Abmelden
          </button>
        </div>
      )}

      <div className="bg-white p-4 rounded-xl shadow mb-4">
        <h2 className="text-xl font-bold mb-2">📊 Überblick</h2>
        <input
          type="number"
          placeholder="TikTok Follower"
          value={tiktokFollowers}
          onChange={(e) => setTiktokFollowers(Number(e.target.value))}
          className="border p-2 mb-2 w-full"
        />
        <input
          type="number"
          placeholder="Instagram Follower"
          value={instagramFollowers}
          onChange={(e) => setInstagramFollowers(Number(e.target.value))}
          className="border p-2 mb-2 w-full"
        />
        <input
          type="number"
          placeholder="YouTube Abonnenten"
          value={youtubeSubs}
          onChange={(e) => setYoutubeSubs(Number(e.target.value))}
          className="border p-2 mb-2 w-full"
        />
        <input
          type="number"
          placeholder="eBook Verkäufe"
          value={ebookSales}
          onChange={(e) => setEbookSales(Number(e.target.value))}
          className="border p-2 mb-2 w-full"
        />
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <XAxis dataKey="platform" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="followers" fill="#9b5de5" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 rounded-xl shadow mb-4">
        <h2 className="text-xl font-bold mb-2">📝 Skripte</h2>
        <textarea
          placeholder="Neues Skript hier eingeben..."
          value={newScript}
          onChange={(e) => setNewScript(e.target.value)}
          className="border p-2 w-full mb-2"
        />
        <div className="flex gap-2">
          <button className="bg-purple-500 text-white px-4 py-2 rounded" onClick={addScript}>Skript speichern</button>
          <button className="bg-pink-400 text-white px-4 py-2 rounded" onClick={optimizeScript}>Mit KI optimieren</button>
        </div>
        {optimizedScript && (
          <div className="mt-4 p-2 bg-green-100 rounded-xl">
            <h3 className="font-semibold text-purple-700">Optimiertes Skript:</h3>
            <p>{optimizedScript}</p>
            <h4 className="mt-2 font-semibold text-purple-700">Hashtags:</h4>
            <p>{hashtags}</p>
          </div>
        )}
        <ul className="mt-4 space-y-2">
          {scripts.map((s, i) => (
            <li key={i} className="p-2 bg-purple-50 border border-purple-200 rounded-xl">{s}</li>
          ))}
        </ul>
      </div>

      <div className="bg-white p-4 rounded-xl shadow mb-4">
        <h2 className="text-xl font-bold mb-2">💰 Einnahmen</h2>
        <input
          type="number"
          placeholder="TikTok Creator Rewards (€)"
          value={creatorRewards}
          onChange={(e) => setCreatorRewards(Number(e.target.value))}
          className="border p-2 mb-2 w-full"
        />
        <input
          type="number"
          placeholder="YouTube Einnahmen (€)"
          value={youtubeRevenue}
          onChange={(e) => setYoutubeRevenue(Number(e.target.value))}
          className="border p-2 mb-2 w-full"
        />
        <input
          type="number"
          placeholder="eBook Verkäufe"
          value={ebookSales}
          onChange={(e) => setEbookSales(Number(e.target.value))}
          className="border p-2 mb-2 w-full"
        />
        <div className="mt-4 p-2 bg-blue-100 rounded-xl">
          <h3 className="font-semibold text-purple-700">Gesamteinnahmen:</h3>
          <p>{totalRevenue.toFixed(2)} €</p>
          <h4 className="mt-2 font-semibold text-purple-700">Fortschritt zum Ziel (2000 €):</h4>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div className="bg-purple-500 h-4 rounded-full" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="text-xl font-bold mb-2">⚙️ Einstellungen</h2>
        <input type="file" accept="image/*" onChange={handleProfileUpload} className="border p-2 mb-2 w-full" />
        <button className="bg-purple-500 text-white px-4 py-2 rounded" onClick={saveData}>Speichern</button>
      </div>
    </motion.div>
  );
}