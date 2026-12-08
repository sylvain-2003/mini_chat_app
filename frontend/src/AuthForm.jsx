
import { useState } from 'react'
import { MessageCircle, User, Lock, Eye, EyeOff } from 'lucide-react'
import './AuthForm.css'

const API_URL = 'https://mini-chat-app-koi7.onrender.com/api/auth'

function AuthForm({ onLogin, onRegisterSuccess, onCancel }) {
  const [isRegister, setIsRegister] = useState(Boolean(onRegisterSuccess))
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(
        `${API_URL}/${isRegister ? 'register' : 'login'}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, password })
        }
      )

      const data = await response.json()

      if (!response.ok) throw new Error(data.message)

      if (isRegister) {
        if (isRegister) {
            if (onRegisterSuccess) {
                onRegisterSuccess(data.user)
            } else {
                setIsRegister(false)
                setPassword('')
                setError('Compte créé ! Connecte-toi maintenant.')
            }
        }
      } else {
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        onLogin(data.user)
      }
    } catch (err) {
      setError(err.message || 'Impossible de contacter le serveur.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">
            <MessageCircle size={30} />
          </div>
          <h1>Mini<span>Chat</span></h1>
          <p>Reste connecté à ceux qui comptent.</p>
        </div>

        <div className="auth-heading">
          <h2>{isRegister ? 'Créer un compte' : 'Bon retour !'}</h2>
          <p>
            {isRegister
              ? 'Rejoins notre communauté dès maintenant.'
              : 'Connecte-toi pour retrouver tes conversations.'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Nom d'utilisateur</label>
          <div className="auth-input">
            <User size={19} />
            <input
              type="text"
              placeholder="Entre ton nom"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <label>Mot de passe</label>
          <div className="auth-input">
            <Lock size={19} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Ton mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Afficher ou masquer le mot de passe"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading
              ? 'Patiente...'
              : isRegister
                ? 'Créer mon compte'
                : 'Se connecter'}
          </button>
        </form>
        {onCancel && (
            <button type="button" onClick={onCancel}>
                Retour
            </button>
        )}

        <div className="auth-switch">
          {isRegister ? 'Tu as déjà un compte ?' : 'Tu n’as pas encore de compte ?'}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister)
              setError('')
            }}
          >
            {isRegister ? 'Se connecter' : 'Créer un compte'}
          </button>
        </div>

        <div className="auth-footer">
          © 2026 Mini Chat · Tous droits réservés
        </div>
      </div>
    </div>
  )
}

export default AuthForm
