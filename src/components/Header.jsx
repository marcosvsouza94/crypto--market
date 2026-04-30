import './Header.css'

function Header({ nomeUsuario, onLogout, setPagina }) {
  return (
    <header className="header">
      

      <div className="header-esquerda">
        <img src="/logo.png" alt="Logo" className="logo-img" />
        <h1>Crypto Market</h1>
      </div>

 
      <ul className="menu">
        <li onClick={() => setPagina("home")}>Home</li>
        <li className="menu-disabled">Notícias</li>
      </ul>

    
      <div className="header-direita">
        <span className="usuario-nome">Olá, {nomeUsuario}</span>
        <button onClick={onLogout} className="btn-sair">Sair</button>
      </div>

    </header>
  )
}

export default Header