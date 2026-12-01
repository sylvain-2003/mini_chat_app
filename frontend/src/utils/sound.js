
import { toast } from "react-toastify";

let audioCtx = null;

export async function playNotificationSound(url = " C:\Projetcs\Brief Mini Chat\mini_chat_app\frontend\public\sounds\mixkit-bell-notification-933.mp33") {
  try {
    const audio = new Audio(url);
    await audio.play();
  } catch {
    // Fallback léger via Web Audio API si le fichier ou l'autoplay est bloqué
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = audioCtx || new AudioContext();
      if (audioCtx.state === "suspended") await audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch {
      // Ignorer si l'utilisateur n'a pas encore interagi avec la page
    }
  }
}

export function showMessageToast({ senderName, content, onClick }) {
  playNotificationSound();

  toast.info(
    <div onClick={onClick} style={{ cursor: "pointer" }}>
      <strong>{senderName}</strong>
      <div style={{ fontSize: "0.9em", marginTop: 2 }}>{content}</div>
    </div>,
    {
      position: "top-right",
      autoClose: 4000,
    }
  );
}