import { useState } from 'react'
import Login from './components/Login'
import Header from './components/Header'
import TabelaMoedas from './components/TabelaMoedas'
import DetalheMoeda from './components/DetalheMoeda'
import Rodape from './components/Rodape'
import './App.css'

function App() {
  const [usuario, setUsuario] = useState(null)
  const [moedaSelecionada, setMoedaSelecionada] = useState(null)
  const [pagina, setPagina] = useState("home")

  return (
    <>
      {!usuario ? (
        <Login onLogin={setUsuario} />
      ) : (
        <div className="site">

          <Header
            nomeUsuario={usuario}
            onLogout={() => {
              setUsuario(null)
              setMoedaSelecionada(null)
            }}
            setPagina={setPagina}
          />

          <main className="conteudo">

            {pagina === "noticias" ? (
              <Noticias />
            ) : moedaSelecionada ? (
              <DetalheMoeda
                moeda={moedaSelecionada}
                voltar={() => setMoedaSelecionada(null)}
              />
            ) : (
              <TabelaMoedas onSelectMoeda={setMoedaSelecionada} />
            )}

          </main>

          <Rodape />

        </div>
      )}
    </>
  )
}

export default App