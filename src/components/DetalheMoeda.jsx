import { useEffect, useState } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import './DetalheMoeda.css'

function formatarPreco(valor) {
  const numero = Number(valor)
  if (!numero || isNaN(numero)) return 'R$ 0,00'
  return 'R$ ' + numero.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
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

function formatarSuprimento(valor) {
  const numero = Number(valor)
  if (!numero || isNaN(numero) || numero === 0) return 'N/A'

  if (numero >= 1e12) return (numero / 1e12).toFixed(2) + 'T'
  if (numero >= 1e9) return (numero / 1e9).toFixed(2) + 'B'
  if (numero >= 1e6) return (numero / 1e6).toFixed(2) + 'M'
  if (numero >= 1e3) return (numero / 1e3).toFixed(2) + 'K'
  return numero.toLocaleString('pt-BR')
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p>{formatarPreco(payload[0].value)}</p>
      </div>
    )
  }
  return null
}
// PROPS
function DetalheMoeda({ moeda, voltar }) {
  if (!moeda) return <p>Carregando...</p>

  const precoBase = Number(moeda.preco) || 0
  const variacaoBase = Number(moeda.variacao) || 0

  const [dados, setDados] = useState([])
  const [periodo, setPeriodo] = useState('1')
  const [loading, setLoading] = useState(true)
  const [precoAtual, setPrecoAtual] = useState(precoBase)
  const [variacaoAtual, setVariacaoAtual] = useState(variacaoBase)

  const positivo = variacaoAtual > 0
  const cor = positivo? '#16C784' : '#EA3943'

  const mapaIds = {
    BTC: 'bitcoin',
    ETH: 'ethereum',
    BNB: 'binancecoin',
    SOL: 'solana',
    XRP: 'ripple',
    ADA: 'cardano',
    DOGE: 'dogecoin',
    USDT: 'tether',
    USDC: 'usd-coin'
  }

  const idMoeda = mapaIds[moeda.sigla] || 'bitcoin'

  function gerarMockData(precoBase) {
    return Array.from({ length: 60 }, (_, i) => ({
      name: i,
      preco: precoBase + (Math.sin(i / 5) * precoBase * 0.01) + (Math.random() - 0.5) * precoBase * 0.005
    }))
  }
     // Aqui e o cache 
  function getCache(key) {
    try {
      const item = localStorage.getItem(key)
      if (!item) return null
      const { data, timestamp } = JSON.parse(item)
    
      if (Date.now() - timestamp > 5 * 60 * 1000) return null
      return data
    } catch {
      return null
    }
  }

  function setCache(key, data) {
    localStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }))
  }

  useEffect(() => {
    async function buscarDados() {
      setLoading(true)
      const cacheKey = `grafico_${idMoeda}_${periodo}`
      const cached = getCache(cacheKey)

      if (cached) {
        setDados(cached)
        setLoading(false)
        return
      }
        // PRImeIRO FETHC
      try {
        const resGrafico = await fetch(idMoed
          `/api/coins/${a}/market_chart?vs_currency=brl&days=${periodo}`
        )

        if (!resGrafico.ok) throw new Error('Rate limit')

        const jsonGrafico = await resGrafico.json()
        if (!jsonGrafico.prices) throw new Error('Sem dados')

        const dadosFormatados = jsonGrafico.prices.map((item, index) => ({
          name: index,
          preco: Number(item[1].toFixed(2))
        }))

        setDados(dadosFormatados)
        setCache(cacheKey, dadosFormatados)
         // segundo fetCH
        const resPreco = await fetch(
          `/api/simple/price?ids=${idMoeda}&vs_currencies=brl&include_24hr_change=true`
        )
        const jsonPreco = await resPreco.json()

        if (jsonPreco[idMoeda]) {
          setPrecoAtual(jsonPreco[idMoeda].brl)
          setVariacaoAtual(jsonPreco[idMoeda].brl_24h_change)
        }

      } catch (erro) {
        console.error('Erro ao buscar dados:', erro)
        const mock = gerarMockData(precoBase)
        setDados(mock)
        setCache(cacheKey, mock)
      } finally {
        setLoading(false)
      }
    }

    buscarDados()
  }, [idMoeda, periodo, precoBase])

 
  useEffect(() => {
    if (periodo!== '1') return

    const intervalo = setInterval(() => {
      setDados(dadosAtuais => {
        if (dadosAtuais.length === 0) return dadosAtuais
        const ultimoPreco = dadosAtuais[dadosAtuais.length - 1].preco
        const variacao = (Math.random() - 0.5) * ultimoPreco * 0.001
        const novoDado = {
          name: dadosAtuais[dadosAtuais.length - 1].name + 1,
          preco: ultimoPreco + variacao
        }
        return [...dadosAtuais.slice(1), novoDado]
      })
    }, 3000)

    return () => clearInterval(intervalo)
  }, [periodo])

  function handleComprar() {
    alert(`Compra simulada: ${moeda.nome} por ${formatarPreco(precoAtual)}`)
  }

  return (   //botao voltar para o incio
    <div className="detalhe-container">
       
      <button onClick={voltar} className="btn-voltar">
         Voltar
      </button>

      <div className="moeda-header">
        <div className="moeda-titulo">
          <h1>{moeda.nome}</h1>
          <span className="moeda-sigla">{moeda.sigla}</span>
        </div>

        <div className="moeda-preco">
          <h2>{formatarPreco(precoAtual)}</h2>
          <p className={`variacao ${positivo? 'positiva' : 'negativa'}`}>
            {positivo? '▲' : '▼'} {Math.abs(variacaoAtual).toFixed(2)}%
          </p>
        </div>
      </div>

      <div className="acoes-container">
        <div className="periodo-botoes">
          <button
            className={periodo === '1'? 'ativo' : ''}
            onClick={() => setPeriodo('1')}
          >
            1D
          </button>
          <button  // interaçao dos botoes
            className={periodo === '7'? 'ativo' : ''}
            onClick={() => setPeriodo('7')}
          >
            7D
          </button>
          <button
            className={periodo === '30'? 'ativo' : ''}
            onClick={() => setPeriodo('30')}
          >
            1M
          </button>
        </div>

        <button className="btn-comprar" onClick={handleComprar}>
          Comprar {moeda.sigla}
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Market Cap</span>
          <span className="stat-value">{formatarGrande(moeda.marketCap)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Volume 24h</span>
          <span className="stat-value">{formatarGrande(moeda.volume24h)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">FDV</span>
          <span className="stat-value">{formatarGrande(moeda.fdv)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Suprimento Circ.</span>
          <span className="stat-value">
            {formatarSuprimento(moeda.suprimentoCirc)} {moeda.sigla}
          </span>
        </div>
      </div>

      <div className="grafico-container">
        {loading? (
          <div className="grafico-loading">
            <p>Carregando gráfico...</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={dados} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPreco" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={cor} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={cor} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" hide={true} />
              <YAxis
                stroke="#A1A7BB"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => formatarGrande(value).replace('R$ ', '')}
                domain={['dataMin', 'dataMax']}
                width={70}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ stroke: '#A1A7BB', strokeWidth: 1, strokeDasharray: '3 3' }}
              />
              <Area
                type="monotone"
                dataKey="preco"
                stroke={cor}
                strokeWidth={2}
                fill="url(#colorPreco)"
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="descricao-card">
        <h3>Sobre {moeda.nome}</h3>
        <p>
          {moeda.nome} ({moeda.sigla}) é uma criptomoeda usada para transações digitais descentralizadas.
          {moeda.rank && ` Atualmente ocupa a posição #${moeda.rank} no ranking de market cap.`}
        </p>
      </div>

    </div>
  )
}

export default DetalheMoeda