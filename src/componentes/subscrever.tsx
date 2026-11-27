import { enderecoPublico } from '@/lib/ics'
import type { Organizacao } from '@/lib/dados'

/**
 * Caixa "Subscrever o calendário": descarregar o .ics ou subscrever (o calendário do telemóvel
 * atualiza-se sozinho). Sem dados pessoais e sem serviços de terceiros.
 */
export function SubscreverCalendario({ org }: { org: Organizacao }) {
  const caminho = `/${org.identificador}/calendario.ics`
  const webcal = `${enderecoPublico()}${caminho}`.replace(/^https?:\/\//, 'webcal://')
  const descricao =
    org.tipo === 'federacao' ? 'os capítulos e eventos de todas as confrarias' : 'os próximos capítulos e eventos da confraria'
  return (
    <aside className="lista-caixa subscrever" aria-labelledby="subscrever-titulo">
      <h2 id="subscrever-titulo">Levar o calendário consigo</h2>
      <p>Receba no calendário do telemóvel ou do computador {descricao}. Os eventos novos aparecem sozinhos.</p>
      <div className="botoes">
        <a className="botao" href={webcal}>
          Subscrever o calendário
        </a>
        <a className="botao botao--contorno" href={caminho} download={`${org.identificador}.ics`}>
          Descarregar (.ics)
        </a>
      </div>
    </aside>
  )
}
