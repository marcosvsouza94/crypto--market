import './Rodape.css'

function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape-conteudo">
        <div className="rodape-col">
          <h4>Crypto Market</h4>
          <p>Projeto de React pra acompanhar preço de crypto. Dados da CoinGecko API.</p>
          <p className="autor">Desenvolvido por: EU</p>
        </div>

        <div className="rodape-col">
          <h4>Referências</h4>
          <ul>
            <li><a href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko API</a></li>
            <li><a href="https://www.coingecko.com/en/api/documentation" target="_blank" rel="noreferrer">Documentação da API</a></li>
          </ul>
        </div>
      </div>

      <div className="rodape-baixo">
        <p>Projeto Final - 2026 </p>
      </div>
    </footer>
  )
}

export default Rodape