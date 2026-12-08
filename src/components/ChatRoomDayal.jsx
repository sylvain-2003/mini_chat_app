import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  MoreVertical,
  Phone,
  Video,
  CheckCheck,
  FileText,
  Download,
  Paperclip,
  Mic,
  Send,
  Hash,
  Shield,
  Megaphone
} from 'lucide-react';
import '../index.css';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80';

const ChatRoomDayal = ({
  currentUser,
  conversation,
  onBack,
  onOpenContact,
  onSendMessage,
  onRequireRegister,
}) => {
  const isSubscribed = Boolean(currentUser);
  const isNewDiscussion = Boolean(conversation?.isFirstContact || conversation?.isNew);

  const contactTitle = conversation?.title || conversation?.name || 'Nouveau contact';
  const shortName = contactTitle.trim().split(/\s+/)[0] || 'contact';

  const activeContact = {
    id: conversation?.id || null,
    title: contactTitle,
    name: contactTitle,
    badge: conversation?.badge || conversation?.role || '',
    role: conversation?.role || conversation?.badge || '',
    email: conversation?.email || '',
    avatar: conversation?.avatar || DEFAULT_AVATAR,
    type: conversation?.type || 'direct', // 'direct' | 'channel'
    iconType: conversation?.iconType || null,
    online: conversation?.online ?? true,
  };

  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!isSubscribed) {
      setMessages([]);
      setIsTyping(false);
      return;
    }

    if (isNewDiscussion || !Array.isArray(conversation?.messages)) {
      // Aucun message au préalable : zone de discussion totalement vide
      setMessages([]);
      setIsTyping(false);
      return;
    }

    setMessages(conversation.messages);
    setIsTyping(Boolean(conversation?.isTyping));
  }, [isSubscribed, isNewDiscussion, conversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!isSubscribed) {
      onRequireRegister && onRequireRegister();
      return;
    }

    const trimmed = newMessage.trim();
    if (!trimmed) return;

    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const messageObj = {
      id: Date.now(),
      sender: 'me',
      type: 'text',
      text: trimmed,
      time: currentTime,
      read: false,
      isFirstMessage: messages.length === 0,
    };

    setMessages((prev) => [...prev, messageObj]);
    setNewMessage('');

    if (onSendMessage) {
      onSendMessage(activeContact, messageObj);
    }
  };

  const renderAvatarOrChannel = (sizeClass = 'contact-avatar') => {
    if (activeContact.type === 'channel') {
      return (
        <div className={`conv-channel-box ${activeContact.iconType || 'hash'} ${sizeClass}`}>
          {activeContact.iconType === 'shield' && <Shield size={20} />}
          {activeContact.iconType === 'megaphone' && <Megaphone size={20} />}
          {(!activeContact.iconType || activeContact.iconType === 'hash') && <Hash size={22} />}
        </div>
      );
    }

    return (
      <img
        src={activeContact.avatar}
        alt={activeContact.title}
        className={sizeClass}
      />
    );
  };

  if (!isSubscribed) {
    return (
      <div className="chat-page-wrapper">
        <div className="chat-mobile-container">
          <header className="chat-top-navbar">
            <div className="navbar-left">
              <button
                type="button"
                className="icon-btn"
                onClick={onBack}
                aria-label="Retour"
              >
                <ArrowLeft size={22} />
              </button>
              <div className="brand-logo-mini">
                <span> Dayal</span>
              </div>
            </div>
            <h1 className="navbar-title">Accès restreint</h1>
            <div className="navbar-right" />
          </header>

          <main className="chat-messages-area">
            <div className="locked-contacts-box">
              <p className="locked-contacts-title">Inscription requise</p>
              <p className="locked-contacts-desc">
                Veuillez vous inscrire pour accéder aux salons de discussion.
              </p>
              <button
                type="button"
                className="locked-register-btn"
                onClick={() => onRequireRegister && onRequireRegister()}
              >
                S&apos;inscrire maintenant
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-page-wrapper">
      <div className="chat-mobile-container">
        {/* 1. Barre de navigation supérieure */}
        <header className="chat-top-navbar">
          <div className="navbar-left">
            <button
              type="button"
              className="icon-btn"
              onClick={onBack}
              aria-label="Retour"
            >
              <ArrowLeft size={22} />
            </button>
            <div className="brand-logo-mini">
              <span> Dayal</span>
            </div>
          </div>

          <h1 className="navbar-title">
            {isNewDiscussion && messages.length === 0
              ? 'Nouvelle discussion'
              : activeContact.title.length > 13
              ? `${activeContact.title.slice(0, 11)}...`
              : activeContact.title}
          </h1>

          <div className="navbar-right">
            <button type="button" className="icon-btn" aria-label="Options">
              <MoreVertical size={20} />
            </button>
            <img
              src={currentUser?.avatar || DEFAULT_AVATAR}
              alt="Profil utilisateur"
              className="navbar-user-avatar"
            />
          </div>
        </header>

        {/* 2. En-tête du contact / canal */}
        <section className="chat-contact-header">
          <div
            className="contact-info-group contact-clickable"
            role="button"
            tabIndex={0}
            title="Voir la fiche contact"
            onClick={() => onOpenContact && onOpenContact(activeContact)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenContact && onOpenContact(activeContact);
              }
            }}
          >
            <div className="contact-avatar-wrapper">
              {renderAvatarOrChannel('contact-avatar')}
              {activeContact.online && <span className="online-dot"></span>}
            </div>

            <div className="contact-details">
              <div className="contact-name-row">
                <h2 className="contact-name">{activeContact.title}</h2>
                {activeContact.badge && (
                  <span className="role-badge">{activeContact.badge}</span>
                )}
              </div>
              <p className="contact-status-text">
                {activeContact.online ? (
                  <>
                    <span className="status-online-label">● En ligne</span> • Messagerie chiffrée E2EE
                  </>
                ) : (
                  'Hors ligne • Messagerie chiffrée E2EE'
                )}
              </p>
            </div>
          </div>

          <div className="contact-actions">
            <button type="button" className="action-circle-btn" aria-label="Appel audio">
              <Phone size={18} />
            </button>
            <button type="button" className="action-circle-btn" aria-label="Appel vidéo">
              <Video size={18} />
            </button>
          </div>
        </section>

        {/* 3. Zone des messages (vide au départ pour une nouvelle discussion) */}
        <main className="chat-messages-area">
          {messages.length > 0 && (
            <div className="date-separator">
              <span>AUJOURD&apos;HUI</span>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`message-row ${msg.sender === 'me' ? 'sent' : 'received'}`}
            >
              {msg.sender === 'other' && renderAvatarOrChannel('msg-avatar')}

              <div className="message-content-wrapper">
                {msg.type === 'text' && (
                  <div className={`message-bubble ${msg.sender}`}>
                    <p>{msg.text}</p>
                    {msg.sender === 'me' && (
                      <div className="msg-meta-inside">
                        <span>{msg.time}</span>
                        <CheckCheck
                          size={15}
                          className={msg.read ? 'check-read' : 'check-sent'}
                        />
                      </div>
                    )}
                  </div>
                )}

                {msg.type === 'file' && (
                  <div className="message-bubble me file-bubble">
                    <div className="file-card-top">
                      <div className="file-icon-box">
                        <FileText size={22} color="#dc2626" />
                      </div>
                      <div className="file-info">
                        <span className="file-name">{msg.fileName}</span>
                        <span className="file-meta">
                          {msg.fileSize} • {msg.fileType}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="file-download-btn"
                        aria-label="Télécharger le document"
                      >
                        <Download size={18} />
                      </button>
                    </div>
                    <div className="msg-meta-inside">
                      <span>{msg.time}</span>
                      <CheckCheck
                        size={15}
                        className={msg.read ? 'check-read' : 'check-sent'}
                      />
                    </div>
                  </div>
                )}

                {msg.sender === 'other' && (
                  <span className="msg-time-outside">{msg.time}</span>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="message-row received typing-row">
              {renderAvatarOrChannel('msg-avatar')}
              <div className="typing-wrapper">
                <div className="typing-bubble">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
                <span className="typing-label">
                  {shortName} est en train d&apos;écrire...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </main>

        {/* 4. Barre de saisie flottante en bas */}
        <footer className="chat-input-footer">
          <form className="chat-input-bar" onSubmit={handleSendMessage}>
            <button
              type="button"
              className="input-action-btn"
              aria-label="Joindre un fichier"
            >
              <Paperclip size={20} />
            </button>

            <input
              type="text"
              placeholder={`Écrire un message à ${shortName}...`}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />

            <button
              type="button"
              className="input-action-btn"
              aria-label="Message vocal"
            >
              <Mic size={20} />
            </button>

            <button
              type="submit"
              className="send-btn"
              aria-label="Envoyer le message"
            >
              <Send size={18} />
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
};

export default ChatRoomDayal;