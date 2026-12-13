import styles from './auth.module.css';

function Ribbon({ reverse }: { reverse?: boolean }) {
  return (
    <g className={reverse ? styles.echo : styles.wave}>
      {Array.from({ length: 52 }, (_, i) => {
        const t = i / 51;
        return (
          <path
            key={i}
            opacity={(0.22 + 0.64 * Math.sin(Math.PI * t)).toFixed(3)}
            d={`M -120 ${120 + 460 * t} C 180 ${800 - 520 * t} 290 ${60 + 460 * t} 720 455 S 1130 ${820 - 850 * t} 1560 ${180 + 450 * t}`}
          />
        );
      })}
    </g>
  );
}

export function Backdrop() {
  return (
    <div className={styles.backdrop} aria-hidden>
      <svg viewBox='0 0 1440 900' preserveAspectRatio='none' fill='none' strokeWidth='.85'>
        <defs>
          <linearGradient id='silk'>
            <stop stopColor='currentColor' stopOpacity='.15' />
            <stop offset='.16' stopColor='currentColor' stopOpacity='.85' />
            <stop offset='.5' stopColor='currentColor' stopOpacity='.04' />
            <stop offset='.84' stopColor='currentColor' stopOpacity='.85' />
            <stop offset='1' stopColor='currentColor' stopOpacity='.15' />
          </linearGradient>
        </defs>
        <g stroke='url(#silk)'>
          <Ribbon />
          <g transform='translate(0 910) scale(1 -1)'>
            <Ribbon reverse />
          </g>
        </g>
      </svg>
    </div>
  );
}
