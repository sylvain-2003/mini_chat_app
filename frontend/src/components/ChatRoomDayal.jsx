import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  MoreVertical,
  Phone,
  Video,
  Mail,
  Check,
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
import { io } from 'socket.io-client';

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
  const callSocketRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pendingCandidatesRef = useRef([]);

  const [incomingCall, setIncomingCall] = useState(null);
  const [callStatus, setCallStatus] = useState('idle');
  const [callType, setCallType] = useState(null);
  const startCall = async (type) => {
    if (!activeContact.id || activeContact.type === 'channel') {
      alert('Appel impossible pour ce contact.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type === 'video',
      });

      localStreamRef.current = stream;

      const peer = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      });

      peerConnectionRef.current = peer;

      stream.getTracks().forEach((track) => {
        peer.addTrack(track, stream);
      });

      peer.ontrack = (event) => {
        if (remoteAudioRef.current) {
          remoteAudioRef.current.srcObject = event.streams[0];
        }
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      peer.onicecandidate = (event) => {
        if (event.candidate) {
          callSocketRef.current?.emit('call:ice-candidate', {
            to: activeContact.id,
            candidate: event.candidate,
          });
        }
      };

      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);

      callSocketRef.current?.emit('call:offer', {
        to: activeContact.id,
        from: currentUser.id,
        offer,
        type,
      });

      setCallType(type);
      setCallStatus('calling');
    } catch (error) {
      alert("Impossible de démarrer l'appel. Vérifie les autorisations du microphone et de la caméra.");
    }
  };
  const acceptCall = async () => {
    if (!incomingCall) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: incomingCall.type === 'video',
      });

      localStreamRef.current = stream;

      const peer = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      });

      peerConnectionRef.current = peer;

      stream.getTracks().forEach((track) => {
        peer.addTrack(track, stream);
      });

      peer.ontrack = (event) => {
        if (remoteAudioRef.current) {
          remoteAudioRef.current.srcObject = event.streams[0];
        }
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      peer.onicecandidate = (event) => {
        if (event.candidate) {
          callSocketRef.current?.emit('call:ice-candidate', {
            to: incomingCall.from,
            candidate: event.candidate,
          });
        }
      };

      await peer.setRemoteDescription(
        new RTCSessionDescription(incomingCall.offer)
      );
      for (const candidate of pendingCandidatesRef.current) {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      }
      pendingCandidatesRef.current = [];

      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);

      callSocketRef.current?.emit('call:answer', {
        to: incomingCall.from,
        answer,
      });

      setCallType(incomingCall.type);
      setCallStatus('connected');
      setIncomingCall(null);
    } catch (error) {
      alert("Impossible d'accepter l'appel. Vérifie les autorisations.");
    }
  };
  const endCall = (notifyRemote = true) => {
    const targetId = incomingCall?.from || activeContact.id;

    if (notifyRemote) {
      callSocketRef.current?.emit('call:end', {
        to: targetId,
      });
    }

    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;

    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;

    pendingCandidatesRef.current = [];
    setIncomingCall(null);
    setCallStatus('idle');
    setCallType(null);
  };
  const handleIncomingCall = ({ from, offer, type }) => {
    setIncomingCall({ from, offer, type });
    setCallStatus('incoming');
  };

  const handleIceCandidate = async ({ candidate }) => {
    const peer = peerConnectionRef.current;

    if (peer && peer.remoteDescription) {
      await peer.addIceCandidate(new RTCIceCandidate(candidate));
    } else {
      pendingCandidatesRef.current.push(candidate);
    }
  };

  const handleCallAnswered = async ({ answer }) => {
    const peer = peerConnectionRef.current;
    if (!peer) return;

    await peer.setRemoteDescription(
      new RTCSessionDescription(answer)
    );

    for (const candidate of pendingCandidatesRef.current) {
      await peer.addIceCandidate(new RTCIceCandidate(candidate));
    }

    pendingCandidatesRef.current = [];
    setCallStatus('connected');
  };
  useEffect(() => {
    if (!currentUser?.id) return;

    const socket = io('https://mini-chat-app-koi7.onrender.com');
    callSocketRef.current = socket;
    socket.on('message:status', ({ messageId, status }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, status } : msg
        )
      );
    });

    socket.on('connect', () => {
      socket.emit('user:join', currentUser.id);
    });
    socket.on('call:incoming', handleIncomingCall)
    socket.on('call:ice-candidate', handleIceCandidate)
    socket.on('call:answered', handleCallAnswered) 
    socket.on('call:ended', () => {
      endCall(false)
    })
    return () => {
      socket.off('call:incoming', handleIncomingCall);
      socket.off('call:ice-candidate', handleIceCandidate);
      socket.off('call:answered', handleCallAnswered);
      socket.off('call:ended');
      socket.disconnect();
      callSocketRef.current = null;
    };
  }, [currentUser?.id]);
  const isSubscribed = Boolean(currentUser);
  const isNewDiscussion = Boolean(conversation?.isFirstContact || conversation?.isNew);

  const contactTitle = conversation?.title || conversation?.name || 'Nouveau contact';
  const shortName = contactTitle.trim().split(/\s+/)[0] || 'contact';

  const activeContact = {
    id: conversation?.userId || conversation?.id || null,
    conversationId: conversation?.id || null,
    title: contactTitle,
    name: contactTitle,
    badge: conversation?.badge || conversation?.role || '',
    role: conversation?.role || conversation?.badge || '',
    email: conversation?.email || '',
    avatar: conversation?.photo
  ? `https://mini-chat-app-koi7.onrender.com${conversation.photo}`
  : DEFAULT_AVATAR,
    type: conversation?.type || 'direct', // 'direct' | 'channel'
    iconType: conversation?.iconType || null,
    online: conversation?.online ?? true,
  };
  console.log('Contact actif :', activeContact);
  console.log('Email du contact :', activeContact.email);

  const [newMessage, setNewMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [isTyping, setIsTyping] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const [messages, setMessages] = useState([]);
    useEffect(() => {
    if (Array.isArray(conversation?.messages)) {
      setMessages(conversation.messages);
    }
  }, [conversation?.messages]);
  useEffect(() => {
  const socket = callSocketRef.current;
    if (!socket?.connected || !activeContact.id) return;

    messages.forEach((msg) => {
      if (msg.sender === 'other' && msg.id) {
        socket.emit('message:read', {
          messageId: msg.id,
          senderId: activeContact.id
        });
      }
    });
  }, [messages, activeContact.id]);
  const messagesEndRef = useRef(null);
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm'
        });

        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (error) {
      alert("Impossible d'accéder au microphone. Vérifiez l'autorisation.");
    }
  };
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }

    mediaRecorderRef.current?.stream?.getTracks().forEach((track) => track.stop());

    setIsRecording(false);
    setAudioBlob(null);
    setAudioUrl('');
  };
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
      status: 'sent',
      isFirstMessage: messages.length === 0,
    };

    setMessages((prev) => [...prev, messageObj]);
    setNewMessage('');

    if (onSendMessage) {
      onSendMessage(activeContact, messageObj);
    }
  };
  const handleSendAudio = async () => {
    if (!audioBlob) return;

    const messageObj = {
      id: Date.now(),
      sender: 'me',
      type: 'audio',
      audioBlob,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      }),
      read: false,
      status: 'sent'
    };

    try {
      if (onSendMessage) {
        await onSendMessage(activeContact, messageObj);
      }

      setAudioBlob(null);
      setAudioUrl('');
    } catch (error) {
      alert("Impossible d'envoyer le vocal.");
    }
  };
  const handleSendFile = async () => {
    if (!selectedFile) return;

    const messageObj = {
      id: Date.now(),
      sender: 'me',
      type: 'file',
      fileName: selectedFile.name,
      fileSize: `${(selectedFile.size / 1024).toFixed(1)} Ko`,
      fileType: selectedFile.type || 'Fichier',
      file: selectedFile,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      }),
      read: false,
      status: 'sent'
    };

    try {
      if (onSendMessage) {
        await onSendMessage(activeContact, messageObj);
      }
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      alert("Impossible d'envoyer le fichier.");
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
              src={
                  currentUser?.photo
                    ? `https://mini-chat-app-koi7.onrender.com${currentUser.photo}`
                    : DEFAULT_AVATAR
                }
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
            <button
              type="button"
              className="action-circle-btn"
              aria-label="Appel audio"
              onClick={() => startCall('audio')}
            >
                <Phone size={18} />
            </button>

            <button
              type="button"
              className="action-circle-btn"
              aria-label="Appel vidéo"
              onClick={() => startCall('video')}
            >
                <Video size={18} />
            </button>

            <button
              type="button"
              className="action-circle-btn"
              aria-label="Envoyer un e-mail"
              disabled={!activeContact.email}
              onClick={() => {
                if (!activeContact.email) return;

                window.open(
                  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(activeContact.email)}`,
                  '_blank',
                  'noopener,noreferrer'
                );
              }}
            >
              <Mail size={18} />
            </button>
          </div>
        </section>

        {/* 3. Zone des messages (vide au départ pour une nouvelle discussion) */}
        {incomingCall && (
          <div className="incoming-call-box">
            <p>Appel {incomingCall.type === 'video' ? 'vidéo' : 'audio'} entrant</p>
            <button type="button" onClick={acceptCall}>
              Accepter l'appel
            </button>
          </div>
        )}
        <audio ref={remoteAudioRef} autoPlay />

        {callStatus !== 'idle' && (
          <div className="video-call-stage">
            {(callType === 'video' || incomingCall?.type === 'video') && (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                muted
                className="remote-video"
              />
            )}

            <button
              type="button"
              className="end-call-btn"
              onClick={endCall}
            >
              <Phone size={18} />
              Terminer l'appel
            </button>
          </div>
        )}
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
                        {msg.status === 'sent' && (
                          <Check size={15} className="check-sent" />
                        )}

                        {msg.status === 'delivered' && (
                          <CheckCheck size={15} className="check-sent" />
                        )}

                        {msg.status === 'read' && (
                          <CheckCheck size={15} className="check-read" />
                        )}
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
                        <a
                          href={msg.fileUrl}
                          download={msg.fileName}
                          className="file-download-btn"
                          aria-label="Télécharger le document"
                        >
                          <Download size={18} />
                        </a>
                      </button>
                    </div>
                    <div className="msg-meta-inside">
                      <span>{msg.time}</span>
                      {msg.status === 'sent' && <Check size={15} className="check-sent" />}
                      {msg.status === 'delivered' && <CheckCheck size={15} className="check-sent" />}
                      {msg.status === 'read' && <CheckCheck size={15} className="check-read" />}
                    </div>
                  </div>
                )}
                {msg.type === 'audio' && (
                  <div className={`message-bubble ${msg.sender}`}>
                    <audio
                      src={msg.audioUrl}
                      controls
                      style={{ width: '220px', maxWidth: '100%' }}
                    />
                    <div className="msg-meta-inside">
                      <span>{msg.time}</span>
                      {msg.sender === 'me' && (
                        <>
                          {msg.status === 'sent' && <Check size={15} className="check-sent" />}
                          {msg.status === 'delivered' && <CheckCheck size={15} className="check-sent" />}
                          {msg.status === 'read' && <CheckCheck size={15} className="check-read" />}
                        </>
                      )}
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
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={(e) => setSelectedFile(e.target.files[0])}
            />

            <button
              type="button"
              className="input-action-btn"
              aria-label="Joindre un fichier"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip size={20} />
            </button>
            {selectedFile && (
              <div className="selected-file">
                <span>{selectedFile.name}</span>
                <button type="button" onClick={handleSendFile}>
                  Envoyer
                </button>
                <button type="button" onClick={() => setSelectedFile(null)}>
                  Annuler
                </button>
              </div>
            )}
            {isRecording && (
              <span style={{ color: 'red', fontSize: '12px' }}>
                ● Enregistrement...
              </span>
            )}

            {audioUrl && !isRecording && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <audio src={audioUrl} controls style={{ width: '130px' }} />
                <button type="button" onClick={cancelRecording}>
                  Annuler
                </button>

                <button
                  type="button"
                  onClick={handleSendAudio}
                >
                  Envoyer
                </button>
              </div>
            )}
            <input
              type="text"
              placeholder={`Écrire un message à ${shortName}...`}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />

            <button
              type="button"
              className="input-action-btn"
              aria-label={isRecording ? "Arrêter l'enregistrement" : "Enregistrer un vocal"}
              onClick={isRecording ? stopRecording : startRecording}
              style={{ color: isRecording ? 'red' : 'inherit' }}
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