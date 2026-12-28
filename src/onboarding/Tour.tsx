import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './tour.css';

type Step = { title: string; text: string; targets: string[] };

/** `locked`: o adulto tirou o botão Atividades, então o caminho é o cadeado. */
function steps(locked: boolean): Step[] {
  return [
    {
      title: 'Toque numa figura',
      text: 'A palavra é dita em voz alta e entra na barra de frase.',
      targets: ['.grid .cell', '.sentence-box'],
    },
    {
      title: 'Falar e apagar',
      text: 'O botão Falar diz a frase inteira. O outro apaga a última palavra.',
      targets: ['.control.speak', '[aria-label="Apagar a última"]'],
    },
    {
      title: 'Pastas',
      text: 'Figuras com aba abrem mais palavras. O botão da casa volta ao começo.',
      targets: ['.cell[data-class="folder"]', '.control.home'],
    },
    {
      title: locked ? 'Cadeado' : 'Atividades',
      text: locked
        ? 'Segure o cadeado para entrar na área do adulto.'
        : 'Aqui ficam a rotina, os apoios para se acalmar e as brincadeiras.',
      targets: [locked ? '.lock' : '.menu-button'],
    },
    {
      title: 'Área do adulto',
      text: `${locked ? 'No cadeado' : 'Dentro de Atividades'}, com um código, você muda as figuras, ajusta o app e salva uma cópia de segurança.`,
      targets: [locked ? '.lock' : '.menu-button'],
    },
  ];
}

type Box = { left: number; top: number; width: number; height: number };

const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));

/** O canto da tela em que o balão cobre menos do que está sendo mostrado. */
function place(card: { width: number; height: number }, holes: Box[]) {
  const edge = 12;
  const right = window.innerWidth - card.width - edge;
  const bottom = window.innerHeight - card.height - edge;
  const centerX = (window.innerWidth - card.width) / 2;
  const centerY = (window.innerHeight - card.height) / 2;
  const spots = [
    [centerX, centerY],
    [centerX, bottom],
    [centerX, edge],
    [edge, bottom],
    [right, bottom],
    [edge, centerY],
    [right, centerY],
  ].map(([left, top]) => ({ left: Math.max(edge, left), top: Math.max(edge, top), ...card }));
  const covered = (spot: Box) => holes.reduce((sum, hole) => sum + overlap(spot, hole), 0);
  return spots.reduce((best, spot) => (covered(spot) < covered(best) ? spot : best));
}

/** Tour de primeiro uso, por cima da prancha. É para o adulto, e dá para pular a qualquer hora. */
type Props = { locked: boolean; onClose: () => void };

export function Tour({ locked, onClose }: Props) {
  const [list] = useState(() => steps(locked));
  const [index, setIndex] = useState(0);
  const [holes, setHoles] = useState<Box[]>([]);
  const [position, setPosition] = useState<{ left: number; top: number }>();
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const step = list[index];
  const last = index === list.length - 1;

  useLayoutEffect(() => {
    function measure() {
      const found = step.targets
        // em pastas, todas; nos outros alvos, só o primeiro
        .flatMap((selector) => {
          const all = [...document.querySelectorAll(selector)];
          return selector.includes('folder') ? all : all.slice(0, 1);
        })
        .map((element) => element.getBoundingClientRect())
        .filter((r) => r.width > 0)
        .map((r) => ({
          left: r.left - 6,
          top: r.top - 6,
          width: r.width + 12,
          height: r.height + 12,
        }));
      setHoles(found);
      const size = card.current!.getBoundingClientRect();
      // só a posição: o tamanho fica com o CSS, para acompanhar a tela
      const { left, top } = place({ width: size.width, height: size.height }, found);
      setPosition({ left, top });
    }
    measure();
    // a prancha se rearruma depois que a janela muda, então mede no quadro seguinte
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => (frame = requestAnimationFrame(measure)));
    };
    window.addEventListener('resize', later);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', later);
    };
  }, [step]);

  // o foco só entra depois que o balão fica visível
  const placed = position !== undefined;
  useEffect(() => next.current?.focus(), [index, placed]);

  return (
    <div className="tour" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <svg className="tour-shade" aria-hidden="true">
        <mask id="tour-holes">
          <rect width="100%" height="100%" fill="#fff" />
          {holes.map((h, i) => (
            <rect key={i} x={h.left} y={h.top} width={h.width} height={h.height} rx="22" />
          ))}
        </mask>
        <rect className="tour-dim" width="100%" height="100%" mask="url(#tour-holes)" />
        {holes.map((h, i) => (
          <rect
            key={i}
            className="tour-ring"
            x={h.left}
            y={h.top}
            width={h.width}
            height={h.height}
            rx="22"
          />
        ))}
      </svg>
      <div
        ref={card}
        className="tour-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
        style={position ?? { visibility: 'hidden' }}
      >
        <p className="tour-count">
          {index + 1} de {list.length}
        </p>
        <h2 id="tour-title">{step.title}</h2>
        <p id="tour-text">{step.text}</p>
        <div className="tour-actions">
          {!last && (
            <button type="button" className="tour-skip" onClick={onClose}>
              Pular
            </button>
          )}
          {index > 0 && (
            <button type="button" onClick={() => setIndex(index - 1)}>
              Voltar
            </button>
          )}
          <button
            ref={next}
            type="button"
            className="primary"
            onClick={() => (last ? onClose() : setIndex(index + 1))}
          >
            {last ? 'Começar' : 'Próximo'}
          </button>
        </div>
      </div>
    </div>
  );
}
