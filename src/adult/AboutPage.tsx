import { symbolUrl } from '../app/symbols';
import { isApple } from '../pwa/platform';
import { useAppStatus, useUpdate } from '../pwa/status';
import type { Settings } from '../data/settings';

type Props = {
  onChange: (changes: Partial<Settings>) => void;
  onTour: () => void;
};

export function AboutPage({ onChange, onTour }: Props) {
  const status = useAppStatus();
  const { update, checkUpdate, applyUpdate } = useUpdate();

  return (
    <div className="settings">
      <h1>Sobre</h1>

      <section>
        <h2>Como usar</h2>
        <p>Um passeio rápido pela prancha, mostrando onde fica cada coisa.</p>
        <div className="row">
          <button type="button" onClick={onTour}>
            Ver o tour
          </button>
        </div>
      </section>

      <section>
        <h2>Por que Caanário</h2>
        <img className="about-bird" src={symbolUrl('curio-cantando')} alt="" />
        <p>
          O nome junta <strong>CAA</strong>, de Comunicação Aumentativa e Alternativa, com{' '}
          <strong>canário</strong>.
        </p>
        <p>
          O mascote é inspirado no canário-da-terra, um passarinho brasileiro que se destaca pelo
          canto. O canto é o jeito dele de se fazer notar. Cada pessoa também tem o seu jeito, e o
          app existe para que ele seja ouvido.
        </p>
      </section>

      <section>
        <h2>Por que a CAA importa</h2>
        <p>
          Algumas pessoas não falam, ou falam pouco. Elas também têm o que dizer. A CAA reúne outras
          formas de se comunicar, como gestos, figuras e aparelhos que falam, para somar à fala ou
          ficar no lugar dela.
        </p>
        <p>
          Com um meio de se comunicar, a pessoa pode pedir, recusar, perguntar, contar e dizer como
          se sente. Isso dá a ela mais escolha e participação em casa, na escola e onde estiver.
        </p>
        <p>
          Revisões de estudos com crianças autistas não encontraram sinal de que a CAA prejudique a
          fala. Algumas passam a falar mais, outras não. Comunicar-se já tem valor, com ou sem fala.
        </p>
        <p>
          Ajude usando as figuras enquanto conversa com a criança. O Caanário não substitui o
          acompanhamento de fonoaudiólogos e outros profissionais.
        </p>
      </section>

      <section>
        <h2>Aplicativo</h2>
        <p>
          Software livre, licença GPL-3.0.{' '}
          <a href="https://github.com/semzebra/caanario" target="_blank" rel="noreferrer">
            Código-fonte e contribuições
          </a>
        </p>
        <p>
          Versão {__APP_VERSION__} ·{' '}
          {status.offlineReady ? 'pronto para usar sem internet' : 'preparando uso sem internet'} ·{' '}
          {status.persisted ? 'dados protegidos' : 'dados ainda não protegidos'}
        </p>
        <p className="muted" role="status">
          {update.ready
            ? 'Há uma versão nova pronta para entrar.'
            : update.checking
              ? 'Procurando versão nova…'
              : update.checkedAt
                ? `Você está na versão mais recente. Última busca às ${new Date(update.checkedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`
                : 'O app procura versão nova sozinho quando há internet.'}
        </p>
        <div className="row">
          {update.ready ? (
            <button type="button" className="primary" onClick={applyUpdate}>
              Atualizar agora
            </button>
          ) : (
            <button type="button" disabled={update.checking} onClick={checkUpdate}>
              Procurar atualização
            </button>
          )}
        </div>
        {!status.installed && !status.install && (
          <p>
            Para instalar:{' '}
            {isApple()
              ? 'abra no Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.'
              : 'no Chrome, toque no menu ⋮ e em “Instalar app” ou “Adicionar à tela inicial”.'}{' '}
            O primeiro acesso baixa cerca de 1 MB; depois, funciona sem internet.
          </p>
        )}
        <div className="row">
          {status.install && (
            <button type="button" onClick={status.install}>
              Instalar no aparelho
            </button>
          )}
          <button type="button" onClick={() => onChange({ pin: '' })}>
            Trocar código
          </button>
        </div>
        <p>
          Se o código for trocado, o novo será pedido na próxima vez que a área do adulto for
          aberta.
        </p>
      </section>
    </div>
  );
}
