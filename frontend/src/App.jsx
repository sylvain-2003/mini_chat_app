
import {
  getUsers,
  createConversation,
  getMessages,
  getConversations,
  sendAudioMessage,
  sendFileMessage,
  getUser,
  updateProfilePhoto
} from './services/api'
import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import { showMessageToast } from './utils/sound'
import {
  Send,
  MessageCircle,
  Search,
  Paperclip,
  Smile,
  MoreVertical,
  Phone,
  Video,
  Plus
} from 'lucide-react'
import RegisterForm from './components/RegisterForm'
import DiscussionsListDayal from './components/DiscussionsListDayal'
import NewDiscussionDayal from './components/NewDiscussionDayal'
import './App.css'

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [message, setMessage] = useState('')

  const [users, setUsers] = useState([])
  const [conversations, setConversations] = useState([])
  const [selectedContact, setSelectedContact] = useState(null)
  const [conversationId, setConversationId] = useState(null)
  const [showNewDiscussion, setShowNewDiscussion] = useState(false)
  const [showRegisterForm, setShowRegisterForm] = useState(false)
  const [messages, setMessages] = useState([])
  const [socket, setSocket] = useState(null)
  
  const handleProfilePhotoChange = async (file) => {
    try {
      const photo = await updateProfilePhoto(currentUser.id, file);

      const updatedUser = {
        ...currentUser,
        photo
      };

      setCurrentUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      alert("Photo de profil mise à jour !");
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };
  useEffect(() => {
    if (!currentUser?.id) return;

    getUser(currentUser.id)
      .then((user) => {
        setCurrentUser(user);
        localStorage.setItem('user', JSON.stringify(user));
      })
      .catch((error) => console.error("Erreur chargement profil :", error));
  }, []);
  useEffect(() => {
    if (!currentUser) return

    const newSocket = io('https://mini-chat-app-koi7.onrender.com')

    newSocket.on('connect', () => {
      console.log('Socket connecté :', newSocket.id)
      newSocket.emit('user:join', currentUser.id)
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
      setSocket(null)
    }
  }, [currentUser])
  useEffect(() => {
    if (!socket || !conversationId) return

    socket.emit('conversation:join', conversationId)

    console.log('Salon rejoint :', conversationId)
  }, [socket, conversationId])
  useEffect(() => {
    if (!socket) return

    const handleReceiveMessage = (newMessage) => {
      if (Number(newMessage.sender_id) !== Number(currentUser.id)) {
        console.log('Message reçu, accusé envoyé :', newMessage.id)

        socket.emit('message:delivered', {
          messageId: newMessage.id,
          senderId: newMessage.sender_id
        })
      }
      if (
        Number(newMessage.conversation_id) !== Number(conversationId)
      ) return

      setMessages((prev) => {
        if (prev.some((msg) => Number(msg.id) === Number(newMessage.id))) {
          return prev
        }

        return [...prev, newMessage]
      })
    }

    socket.on('message:receive', handleReceiveMessage)
    socket.on('message:status', ({ messageId, status }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          Number(msg.id) === Number(messageId)
            ? { ...msg, status }
            : msg
        )
      )
    })
    return () => {
      socket.off('message:receive', handleReceiveMessage)
      socket.off('message:status')
    }
  }, [socket, conversationId])
    useEffect(() => {
    if (!socket) return

    const handleNotification = ({ message, senderName }) => {
      if (Number(message?.sender_id) === Number(currentUser?.id)) return

      showMessageToast({
        senderName,
        content: message?.type === 'text'
          ? message.content
          : 'Vous a envoyé un fichier.'
      })
    }

    socket.on('message:notification', handleNotification)

    return () => {
      socket.off('message:notification', handleNotification)
    }
  }, [socket, currentUser])
  console.log("Liste des utilisateurs :", users);
  const formattedConversations = conversations.map((conv) => ({
    id: conv.conversation_id,
    userId: conv.user_id,
    title: conv.user_name,
    name: conv.user_name,
    photo: conv.photo,
    email: users.find(
      (user) => Number(user.id) === Number(conv.user_id)
    )?.email || '',
    category: 'direct',
    type: 'direct',
    preview: conv.last_message || 'Nouvelle discussion',
    timeAgo: '',
    unreadCount: 0,
    messages:
      Number(conv.conversation_id) === Number(conversationId)
        ? messages.map((msg) => ({
            id: msg.id,
            sender:
              Number(msg.sender_id) === Number(currentUser.id)
                ? 'me'
                : 'other',
            type: msg.type || 'text',
            text: msg.type === 'text' || !msg.type ? msg.content : '',
            audioUrl: msg.type === 'audio'
              ? `https://mini-chat-app-koi7.onrender.com${msg.content}`
              : null,
            fileUrl: msg.type === 'file'
              ? `https://mini-chat-app-koi7.onrender.com${msg.content}`
              : null,
            fileName: msg.type === 'file'
              ? msg.content.split('/').pop()
              : null,
            time: msg.created_at
              ? new Date(msg.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : '',
            read: false,
            status: msg.status || 'sent'
          }))
        : []
  }))
  const getFormattedMessages = () =>
  messages.map((msg) => ({
    id: msg.id,
    sender:
      Number(msg.sender_id) === Number(currentUser.id) ? 'me' : 'other',
    type: msg.type || 'text',
    text: msg.type === 'text' || !msg.type ? msg.content : '',
    audioUrl: msg.type === 'audio'
      ? `https://mini-chat-app-koi7.onrender.com${msg.content}`
      : null,
    fileUrl: msg.type === 'file'
      ? `http://localhosthttps://mini-chat-app-koi7.onrender.com:5000${msg.content}`
      : null,
    fileName: msg.type === 'file'
      ? msg.content.split('/').pop()
      : null,
    time: msg.created_at
      ? new Date(msg.created_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })
      : '',
    read: false,
    status: msg.status || 'sent'
  }))
  useEffect(() => {
  getUsers()
    .then((data) => {
      console.log("Résultat de getUsers :", data);
      setUsers(data);
    })
  .catch((error) => console.error("Erreur getUsers :", error));
  if (currentUser) {
    getConversations(currentUser.id)
      .then(setConversations)
      .catch((error) => console.error(error))
  }
}, [currentUser])

  const sendMessage = async (e) => {
  e.preventDefault()

  if (!message.trim() || !conversationId) return

    try {
      const response = await fetch('https://mini-chat-app-koi7.onrender.com/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          conversationId,
          senderId: currentUser.id,
          content: message.trim()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de l’envoi')
      }

      const newMessages = await getMessages(conversationId, currentUser.id)
      setMessages(newMessages || [])
      setMessage('')
    } catch (error) {
      console.error(error)
      alert(error.message)
      throw error
    }
  }
  
  const handleDayalSendMessage = async (contact, messageObj) => {
    if (!conversationId) {
      alert("Aucune conversation sélectionnée.")
      return
    }

    try {
      if (messageObj.type === 'file') {
        await sendFileMessage(
          conversationId,
          currentUser.id,
          messageObj.file
        )
      } else
      if (messageObj.type === 'audio') {
        await sendAudioMessage(
          conversationId,
          currentUser.id,
          messageObj.audioBlob
        )
      } else {
        const response = await fetch('https://mini-chat-app-koi7.onrender.com/api/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            conversationId,
            senderId: currentUser.id,
            content: messageObj.text
          })
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Erreur lors de l'envoi")
        }
      }

      const updatedMessages = await getMessages(conversationId, currentUser.id)
      setMessages(updatedMessages || [])

      const updatedConversations = await getConversations(currentUser.id)
      setConversations(updatedConversations)

    } catch (error) {
      console.error(error)
      alert(error.message)
    }
  }

  // Afficher la connexion si personne n'est connecté
  if (!currentUser) {
    return <RegisterForm onLogin={setCurrentUser} />
  }
  if (showRegisterForm) {
    return (
      <RegisterForm
        onRegisterSuccess={async (newUser) => {
          try {
            const data = await createConversation(currentUser.id, newUser.id)

            const updatedUsers = await getUsers()
            setUsers(updatedUsers)

            setSelectedContact(newUser)
            setConversationId(data.conversationId)

            const conversationMessages = await getMessages(
              data.conversationId,
              currentUser.id
            )

            setMessages(conversationMessages || [])
            setShowRegisterForm(false)
          } catch (error) {
            alert(error.message)
          }
        }}
        onCancel={() => setShowRegisterForm(false)}
      />
    )
  }

    if (showNewDiscussion) {
      return (
        <NewDiscussionDayal
          currentUser={currentUser}
          onProfilePhotoChange={handleProfilePhotoChange}
          onBack={() => setShowNewDiscussion(false)}
          onCreateContactAndChat={async (contact) => {
            try {
              const foundUser = users.find(
                (user) =>
                  user.name.toLowerCase() === contact.email.toLowerCase()
              )

              if (!foundUser) {
                alert('Aucun utilisateur trouvé avec cette adresse e-mail.')
                return
              }

              const data = await createConversation(currentUser.id, foundUser.id)

              const updatedConversations = await getConversations(currentUser.id)
              setConversations(updatedConversations)

              setConversationId(data.conversationId)
              setSelectedContact(foundUser)
              setShowNewDiscussion(false)

              const conversationMessages = await getMessages(
                data.conversationId,
                currentUser.id
              )
              setMessages(conversationMessages || [])
            } catch (error) {
              alert(error.message)
            }
          }}
        />
      )
    }
return (
  <DiscussionsListDayal
    currentUser={currentUser}
    contacts={users.filter((user) => user.id !== currentUser.id)}
    conversations={formattedConversations}
    selectedConversationId={conversationId}
    onSelectConversation={async (item) => {
      try {
        let activeConversationId

        if (item.userId) {
          activeConversationId = item.id
        } else {
          const data = await createConversation(currentUser.id, item.id)
          activeConversationId = data.conversationId

          const updatedConversations = await getConversations(currentUser.id)
          setConversations(updatedConversations)
        }

        setSelectedContact(item)
        setConversationId(activeConversationId)

        const conversationMessages = await getMessages(
          activeConversationId,
          currentUser.id
        )

        setMessages(conversationMessages || [])
      } catch (error) {
        alert(error.message)
      }
    }}
        onSendMessage={handleDayalSendMessage}
        onNewDiscussion={() => setShowNewDiscussion(true)}
        onProfilePhotoChange={handleProfilePhotoChange}
    onLogout={() => {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setCurrentUser(null)
    }}
  />
)
}

export default App
