import { useState, useEffect } from 'react'
import './TabelaMoedas.css'


function formatarPreco(valor) {
  const numero = Number(valor)
  if (!numero || isNaN(numero)) return 'R$ 0,00'
  
  if (numero >= 1) {
    return 'R$ ' + numero.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }
  
  return 'R$ ' + numero.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6
  })
}


function formatarGrande(valor) {
  const numero = Number(valor)
  if (!numero || isNaN(numero) || numero === 0) return 'N/A'
  
  if (numero >= 1e12) return 'R$ ' + (numero / 1e12).toFixed(2) + 'T'
  if (numero >= 1e9) return 'R$ ' + (numero / 1e9).toFixed(2) + 'B'
  if (numero >= 1e6) return 'R$ ' + (numero / 1e6).toFixed(2) + 'M'
  if (numero >= 1e3) return 'R$ ' + (numero / 1e3).toFixed(2) + 'K'
  return 'R$ ' + numero.toFixed(2)
}

function TabelaMoedas({ onSelectMoeda }) {
  const [moedas, setMoedas] = useState([])
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    const buscar = async () => {
      try {
        const res = await fetch(
          'https://api.coingecko.com/api/v3/coins/markets?vs_currency=brl&order=market_cap_desc&per_page=20&page=1&sparkline=false'
        )

        const dados = await res.json()

        const lista = dados.map(m => ({
          id: m.id,
          nome: m.name,
          sigla: m.symbol.toUpperCase(),
          preco: m.current_price ?? 0,
          variacao: m.price_change_percentage_24h ?? 0,
          marketCap: m.market_cap ?? 0,
          volume24h: m.total_volume ?? 0,
          fdv: m.fully_diluted_valuation ?? 0,
          suprimentoTotal: m.max_supply ?? 0,
          suprimentoCirc: m.circulating_supply ?? 0,
          img: m.image,
          rank: m.market_cap_rank
        }))

        setMoedas(lista)

      } catch (e) {
        console.error('Erro API:', e)

        
        setMoedas([
          {
            id: 'bitcoin',
            nome: 'Bitcoin',
            sigla: 'BTC',
            preco: 300000,
            variacao: 1.2,
            marketCap: 500000000000,
            volume24h: 20000000000,
            fdv: 600000000000,
            suprimentoTotal: 21000000,
            suprimentoCirc: 19000000,
            img: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
            rank: 1
          }
        ])
      }

      setCarregando(false)
    }

    buscar()
  }, [])

  if (carregando) return <p className="tabela-carregando">Carregando...</p>

  return (
    <div className="tabela-container">
      <h2>Criptomoedas</h2>

      <table className="tabela-moedas">
        <thead>
          <tr>
            <th>#</th>
            <th>Nome</th>
            <th>Preço</th>
            <th>24h</th>
            <th>Market Cap</th>
            <th>Volume 24h</th>
          </tr>
        </thead>

        <tbody>
          {moedas.map((m, i) => {
            const positivo = Number(m.variacao) > 0
            
            return (
              <tr key={m.id} onClick={() => onSelectMoeda(m)}>
                <td>{m.rank || i + 1}</td>

                <td className="col-nome">
                  <img src={m.img} alt={m.nome} />
                  <span className="moeda-nome">{m.nome}</span>
                  <span className="moeda-sigla">{m.sigla}</span>
                </td>

                <td>{formatarPreco(m.preco)}</td>

                <td className={positivo ? 'verde' : 'vermelho'}>
                  {positivo ? '▲' : '▼'} {Math.abs(Number(m.variacao)).toFixed(2)}%
                </td>

                <td>{formatarGrande(m.marketCap)}</td>
                
                <td>{formatarGrande(m.volume24h)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default TabelaMoedas