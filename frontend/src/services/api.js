const API_URL = 'https://mini-chat-app-koi7.onrender.com';
// INSCRIPTION
export async function registerUser(name, password, email) {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name, password, email })
  })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de l'inscription")
  }

  return data
}

// CONNEXION
export async function loginUser(name, password) {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name, password })
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Erreur de connexion')
  }

  localStorage.setItem('token', data.token)

  return data
}

// UTILISATEURS
export async function getUsers() {
  const response = await fetch(`${API_URL}/api/users`)

  if (!response.ok) {
    throw new Error('Impossible de récupérer les utilisateurs')
  }

  const data = await response.json()
  return data.users
}

// CRÉER UNE CONVERSATION
export async function createConversation(userId, otherUserId) {
  const token = localStorage.getItem('token')

  const response = await fetch(`${API_URL}/api/conversations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ userId, otherUserId })
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Erreur de création de conversation')
  }

  return data
}

// MESSAGES
export async function getMessages(conversationId, userId) {
  const response = await fetch(
    `${API_URL}/api/messages/${conversationId}?userId=${userId}`
  )

  if (!response.ok) {
    throw new Error('Impossible de récupérer les messages')
  }

  const data = await response.json()
  return data.messages
}

// RÉCUPÉRER LES CONVERSATIONS
export async function getConversations(userId) {
  const response = await fetch(`${API_URL}/api/conversations/${userId}`)

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Impossible de récupérer les conversations')
  }

  return data.conversations
}

// ENVOYER UN MESSAGE VOCAL
export async function sendAudioMessage(conversationId, senderId, audioBlob) {
  const formData = new FormData();

  formData.append('conversationId', conversationId);
  formData.append('senderId', senderId);
  formData.append('audio', audioBlob, 'vocal.webm');

  const response = await fetch(`${API_URL}/api/messages`, {
    method: 'POST',
    body: formData
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de l'envoi du vocal");
  }

  return data.data;
}
// ENVOYER UNE PIÈCE JOINTE
export async function sendFileMessage(conversationId, senderId, file) {
  const formData = new FormData();

  formData.append('conversationId', conversationId);
  formData.append('senderId', senderId);
  formData.append('file', file);

  const response = await fetch(`${API_URL}/api/messages`, {
    method: 'POST',
    body: formData
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de l'envoi du fichier");
  }

  return data.data;
}

// MODIFIER LA PHOTO DE PROFIL
export async function updateProfilePhoto(userId, file) {
  const formData = new FormData();
  formData.append('photo', file);

  const response = await fetch(`${API_URL}/api/users/${userId}/photo`, {
    method: 'PATCH',
    body: formData
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de l'envoi de la photo");
  }

  return data.photo;
}
// RÉCUPÉRER LE PROFIL D'UN UTILISATEUR
export async function getUser(userId) {
  const response = await fetch(`${API_URL}/api/users/${userId}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Impossible de récupérer le profil.");
  }

  return data.user;
}
