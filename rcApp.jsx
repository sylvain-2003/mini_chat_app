[1mdiff --git a/frontend/src/App.jsx b/frontend/src/App.jsx[m
[1mindex 2f7c54e..ba3b76a 100644[m
[1m--- a/frontend/src/App.jsx[m
[1m+++ b/frontend/src/App.jsx[m
[36m@@ -1,133 +1,16 @@[m
[31m-import { useState } from 'react'[m
[31m-import {[m
[31m-  Send,[m
[31m-  MessageCircle,[m
[31m-  Search,[m
[31m-  Paperclip,[m
[31m-  Smile,[m
[31m-  MoreVertical,[m
[31m-  Phone,[m
[31m-  Video,[m
[31m-  User,[m
[31m-  Plus[m
[31m-} from 'lucide-react'[m
[32m+[m[32mimport { ToastContainer } from "react-toastify";[m
[32m+[m[32mimport "react-toastify/dist/ReactToastify.css";[m
[32m+[m
 import './App.css'[m
 [m
 function App() {[m
[31m-  const [message, setMessage] = useState('')[m
[31m-[m
[31m-  const [messages, setMessages] = useState([[m
[31m-    {[m
[31m-      id: 1,[m
[31m-      text: 'Salut ! Bienvenue dans notre mini chat.',[m
[31m-      sender: 'other'[m
[31m-    },[m
[31m-    {[m
[31m-      id: 2,[m
[31m-      text: 'Merci ! Comment vas-tu ?',[m
[31m-      sender: 'me'[m
[31m-    }[m
[31m-  ])[m
[31m-[m
[31m-  const sendMessage = (e) => {[m
[31m-    e.preventDefault()[m
[31m-[m
[31m-    if (!message.trim()) return[m
[31m-[m
[31m-    setMessages([[m
[31m-      ...messages,[m
[31m-      {[m
[31m-        id: Date.now(),[m
[31m-        text: message,[m
[31m-        sender: 'me'[m
[31m-      }[m
[31m-    ])[m
[31m-[m
[31m-    setMessage('')[m
[31m-  }[m
[32m+[m[41m  [m
 [m
   return ([m
[31m-    <div className="chat-app">[m
[31m-      <aside className="sidebar">[m
[31m-        <h2><MessageCircle /> Mini Chat</h2>[m
[31m-[m
[31m-        <div className="search">[m
[31m-          <Search size={18} />[m
[31m-          <input placeholder="Rechercher..." />[m
[31m-        </div>[m
[31m-[m
[31m-        <h3>Conversations</h3>[m
[31m-[m
[31m-        <div className="contact active">[m
[31m-          <div className="avatar">JD</div>[m
[31m-          <div>[m
[31m-            <strong>John Doe</strong>[m
[31m-            <p>Salut ! Comment vas-tu ?</p>[m
[31m-          </div>[m
[31m-        </div>[m
[31m-[m
[31m-        <div className="contact">[m
[31m-          <div className="avatar">AM</div>[m
[31m-          <div>[m
[31m-            <strong>Anna Marie</strong>[m
[31m-            <p>À bientôt !</p>[m
[31m-          </div>[m
[31m-        </div>[m
[31m-[m
[31m-        <button className="new-chat">[m
[31m-          <Plus size={18} /> Nouvelle conversation[m
[31m-        </button>[m
[31m-      </aside>[m
[31m-[m
[31m-      <main className="chat">[m
[31m-        <header className="chat-header">[m
[31m-          <div className="avatar">JD</div>[m
[31m-          <div className="user-info">[m
[31m-            <strong>John Doe</strong>[m
[31m-            <span>En ligne</span>[m
[31m-          </div>[m
[31m-[m
[31m-          <div className="header-actions">[m
[31m-            <Phone />[m
[31m-            <Video />[m
[31m-            <MoreVertical />[m
[31m-          </div>[m
[31m-        </header>[m
[31m-[m
[31m-        <div className="messages">[m
[31m-          {messages.map((msg) => ([m
[31m-            <div[m
[31m-              key={msg.id}[m
[31m-              className={`message ${msg.sender}`}[m
[31m-            >[m
[31m-              {msg.text}[m
[31m-            </div>[m
[31m-          ))}[m
[31m-        </div>[m
[31m-[m
[31m-        <form className="message-form" onSubmit={sendMessage}>[m
[31m-          <button type="button" aria-label="Joindre un fichier">[m
[31m-            <Paperclip />[m
[31m-          </button>[m
[31m-[m
[31m-          <input[m
[31m-            type="text"[m
[31m-            placeholder="Écrire un message..."[m
[31m-            value={message}[m
[31m-            onChange={(e) => setMessage(e.target.value)}[m
[31m-          />[m
[31m-[m
[31m-          <button type="button" aria-label="Emoji">[m
[31m-            <Smile />[m
[31m-          </button>[m
[31m-[m
[31m-          <button type="submit" className="send-btn" aria-label="Envoyer">[m
[31m-            <Send />[m
[31m-          </button>[m
[31m-        </form>[m
[31m-      </main>[m
[31m-    </div>[m
[32m+[m[32m    <>[m
[32m+[m[41m     [m
[32m+[m[32m    </>[m
   )[m
 }[m
 [m
[31m-export default App[m
\ No newline at end of file[m
[32m+[m[32mexport default App[m
