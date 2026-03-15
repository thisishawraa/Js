import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAQhIU82AAaZfj7F4vTP_hndU2WGd7cwsM",
  authDomain: "cloud-honeypot-system-615c8.firebaseapp.com",
  projectId: "cloud-honeypot-system-615c8",
  storageBucket: "cloud-honeypot-system-615c8.firebasestorage.app",
  messagingSenderId: "342555752072",
  appId: "1:342555752072:web:c252ebcd2955896b83113d",
  measurementId: "G-NL9B8D267F"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function parseUserAgent() {
  const ua = navigator.userAgent;

  let browser = "Unknown";
  let os = "Unknown";
  let device = "Desktop";

  if (/Edg/i.test(ua)) browser = "Edge";
  else if (/Chrome/i.test(ua)) browser = "Chrome";
  else if (/Firefox/i.test(ua)) browser = "Firefox";
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = "Safari";
  else if (/OPR|Opera/i.test(ua)) browser = "Opera";

  if (/Windows NT/i.test(ua)) os = "Windows";
  else if (/Mac OS X/i.test(ua)) os = "macOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  if (/Mobile|Android|iPhone|iPad|iPod/i.test(ua)) device = "Mobile";

  return { browser, os, device, userAgent: ua };
}
async function getIPAndGeo() {
  try {

    const res = await fetch("https://ipwho.is/");
    const data = await res.json();

    return {
      ip: data.ip,
      country: data.country,
      city: data.city,
      region: data.region,
      latitude: data.latitude,
      longitude: data.longitude,
      isp: data.connection?.isp || "Unknown"
    };

  } catch (error) {

    return {
      ip: "Unknown",
      country: "Unknown",
      city: "Unknown",
      region: "Unknown",
      latitude: null,
      longitude: null,
      isp: "Unknown"
    };

  }
}

export async function logAttack(type, payload = "", page = "", extra = {}) {
  const uaInfo = parseUserAgent();
  const geoInfo = await getIPAndGeo();

  await addDoc(collection(db, "attacks"), {
    type,
    payload,
    page,
    ...uaInfo,
    ...geoInfo,
    ...extra,
    time: serverTimestamp()
  });
}

export { app, db };
