import { useState } from 'react'
import './Login.css'

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      onLogin(username)
      setLoading(false)
    }, 1200)
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <form onSubmit={handleSubmit}>
          <h2>LOGIN</h2>
          <div className="input-group">
            <i className="fas fa-user"></i>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
            <label>Nome</label>
          </div>
          <div className="input-group">
            <i className="fas fa-lock"></i>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <label>Senha</label>
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Verifying...' : 'Entrar'}
          </button>
          <p className="signup-link">Novo Aqui? <a href="#" onClick={(e) => e.preventDefault()}>Criar conta</a></p>
        </form>
      </div>
    </div>
  )
}

export default Login