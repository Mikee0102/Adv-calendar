import React from 'react';

interface CelestialClusterProps {
  className?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
}

/**
 * Constelación ilustrativa inspirada en estrellas rellenas, contorneadas,
 * concéntricas, luna creciente, destellos de 4 puntas y círculos finos.
 */
export const CelestialCluster: React.FC<CelestialClusterProps> = ({
  className = '',
  primaryColor = '#C69C4A',
  secondaryColor = '#7A1E2E',
  accentColor = '#1E4332',
}) => (
  <svg
    viewBox="0 0 180 220"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Estrella grande rellena */}
    <path
      d="M108 18L116.5 41.5L141 43L122 58.5L128 82.5L108 69L88 82.5L94 58.5L75 43L99.5 41.5L108 18Z"
      fill={primaryColor}
      fillOpacity="0.82"
    />

    {/* Estrella contorneada izquierda */}
    <path
      d="M52 54L57.5 69L73.5 70L61 80L65 95.5L52 86.5L39 95.5L43 80L30.5 70L46.5 69L52 54Z"
      stroke={secondaryColor}
      strokeWidth="2.4"
      strokeLinejoin="round"
    />

    {/* Estrella concéntrica derecha */}
    <g transform="translate(106 68)">
      <path
        d="M28 2L34.2 19.5L52.8 20.5L38.2 31.8L43 50L28 39.5L13 50L17.8 31.8L3.2 20.5L21.8 19.5L28 2Z"
        stroke={primaryColor}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M28 13L31.5 23L42 23.6L33.8 30L36.5 40.3L28 34.4L19.5 40.3L22.2 30L14 23.6L24.5 23L28 13Z"
        stroke={secondaryColor}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </g>

    {/* Luna creciente con resplandor interior */}
    <path
      d="M44 106C31.5 111 23 123 23 137.5C23 156 38 171 56.5 171C63.5 171 70 168.8 75.3 165C63.5 166.5 52 158 49.2 146C46.4 133.5 53 120.5 64 115.5C57.8 110 51 106.5 44 106Z"
      fill={secondaryColor}
      fillOpacity="0.8"
    />
    {/* Rayos de destello junto a la luna */}
    <g stroke={primaryColor} strokeWidth="1.6" strokeLinecap="round">
      <circle cx="57" cy="138" r="2.8" fill="none" />
      <line x1="57" y1="126" x2="57" y2="131" />
      <line x1="57" y1="145" x2="57" y2="150" />
      <line x1="48" y1="138" x2="51.5" y2="138" />
      <line x1="62.5" y1="138" x2="66" y2="138" />
      <line x1="50.5" y1="131.5" x2="52.5" y2="133.5" />
      <line x1="61.5" y1="142.5" x2="63.5" y2="144.5" />
    </g>

    {/* Destello 4 puntas arriba de la luna */}
    <path
      d="M40 84L42 90L48 92L42 94L40 100L38 94L32 92L38 90L40 84Z"
      fill={primaryColor}
    />
    {/* Destellos dobles derecha */}
    <path
      d="M144 140L147 148L155 151L147 154L144 162L141 154L133 151L141 148L144 140Z"
      stroke={accentColor}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M128 152L130 157L135 159L130 161L128 166L126 161L121 159L126 157L128 152Z"
      stroke={primaryColor}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />

    {/* Estrella mediana inferior */}
    <path
      d="M96 146L101 160L116 161L104.5 170.5L108 185L96 176.5L84 185L87.5 170.5L76 161L91 160L96 146Z"
      fill={accentColor}
      fillOpacity="0.72"
    />
    {/* Estrella pequeña concéntrica abajo */}
    <path
      d="M68 184L71.2 193L80.8 193.6L73.4 199.6L75.8 209L68 203.5L60.2 209L62.6 199.6L55.2 193.6L64.8 193L68 184Z"
      stroke={primaryColor}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />

    {/* Círculos finos y micro puntos */}
    <circle cx="62" cy="40" r="3" stroke={primaryColor} strokeWidth="1.6" />
    <circle cx="152" cy="54" r="2.8" stroke={secondaryColor} strokeWidth="1.5" />
    <circle cx="121" cy="128" r="2.5" stroke={primaryColor} strokeWidth="1.5" />
    <circle cx="24" cy="176" r="2.6" stroke={accentColor} strokeWidth="1.5" />
    <circle cx="156" cy="124" r="1.6" fill={primaryColor} />
    <circle cx="82" cy="108" r="1.5" fill={secondaryColor} />
    <circle cx="112" cy="196" r="2.4" stroke={secondaryColor} strokeWidth="1.4" />
  </svg>
);

/**
 * Fondo sutil y distribuido de estrellas, destellos y círculos por toda la pantalla
 */
export const CelestialBackdrop: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
  >
    {/* Esquina superior izquierda */}
    <CelestialCluster
      className="animate-twinkle-slow absolute -left-8 top-14 h-56 w-44 opacity-35 sm:left-4 sm:opacity-45"
      primaryColor="#C69C4A"
      secondaryColor="#7A1E2E"
      accentColor="#1E4332"
    />

    {/* Esquina superior derecha */}
    <CelestialCluster
      className="animate-twinkle absolute -right-10 top-24 h-64 w-52 -scale-x-100 opacity-30 sm:right-6 sm:opacity-40"
      primaryColor="#C69C4A"
      secondaryColor="#1E4332"
      accentColor="#7A1E2E"
    />

    {/* Zona media izquierda */}
    <svg
      viewBox="0 0 120 160"
      fill="none"
      className="animate-twinkle absolute left-2 top-1/2 hidden h-40 w-32 opacity-35 md:block"
    >
      <path
        d="M36 22L40 34L52 35L42.5 42.5L45.5 54L36 47L26.5 54L29.5 42.5L20 35L32 34L36 22Z"
        stroke="#C69C4A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M72 72L75 81L84 84L75 87L72 96L69 87L60 84L69 81L72 72Z"
        fill="#7A1E2E"
        fillOpacity="0.6"
      />
      <circle cx="48" cy="108" r="2.5" stroke="#1E4332" strokeWidth="1.5" />
      <circle cx="88" cy="40" r="2" fill="#C69C4A" />
      <circle cx="24" cy="86" r="1.5" fill="#7A1E2E" />
    </svg>

    {/* Esquina inferior derecha */}
    <CelestialCluster
      className="animate-twinkle-slow absolute -bottom-8 -right-6 h-60 w-48 rotate-12 opacity-30 sm:right-6 sm:opacity-40"
      primaryColor="#C69C4A"
      secondaryColor="#7A1E2E"
      accentColor="#1E4332"
    />

    {/* Destellos flotantes en móvil y escritorio */}
    <svg
      viewBox="0 0 400 800"
      fill="none"
      preserveAspectRatio="none"
      className="h-full w-full opacity-45"
    >
      {/* Pequeñas estrellas de 4 puntas y círculos distribuidos */}
      <path
        d="M58 290L60 296L66 298L60 300L58 306L56 300L50 298L56 296L58 290Z"
        fill="#C69C4A"
      />
      <path
        d="M342 420L344.5 427L352 429.5L344.5 432L342 439L339.5 432L332 429.5L339.5 427L342 420Z"
        stroke="#7A1E2E"
        strokeWidth="1.3"
      />
      <path
        d="M46 580L48 585.5L53.5 587.5L48 589.5L46 595L44 589.5L38.5 587.5L44 585.5L46 580Z"
        stroke="#1E4332"
        strokeWidth="1.3"
      />
      <path
        d="M356 640L358 646L364 648L358 650L356 656L354 650L348 648L354 646L356 640Z"
        fill="#C69C4A"
      />
      <circle cx="118" cy="210" r="2.2" stroke="#C69C4A" strokeWidth="1.3" />
      <circle cx="290" cy="315" r="2.2" stroke="#7A1E2E" strokeWidth="1.2" />
      <circle cx="92" cy="495" r="1.6" fill="#1E4332" />
      <circle cx="310" cy="540" r="1.8" fill="#C69C4A" />
      <circle cx="145" cy="705" r="2.3" stroke="#C69C4A" strokeWidth="1.3" />
    </svg>
  </div>
);

/**
 * Motivo celestial compacto para esquinas de tarjetas y banners
 */
export const CardCelestialSparkle: React.FC<{
  variant: 'gold' | 'light' | 'wine' | 'forest';
  className?: string;
}> = ({ variant, className = '' }) => {
  const colors =
    variant === 'light'
      ? { main: '#D9B462', sub: '#FAF6F0' }
      : variant === 'wine'
        ? { main: '#C69C4A', sub: '#7A1E2E' }
        : variant === 'forest'
          ? { main: '#C69C4A', sub: '#1E4332' }
          : { main: '#C69C4A', sub: '#B38735' };

  return (
    <svg
      viewBox="0 0 72 56"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Estrella contorneada */}
      <path
        d="M48 6L51.3 15.2L61 15.8L53.5 22L56 31.5L48 26.2L40 31.5L42.5 22L35 15.8L44.7 15.2L48 6Z"
        stroke={colors.main}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeOpacity="0.6"
      />
      {/* Destello de 4 puntas */}
      <path
        d="M20 26L21.8 31.2L27 33L21.8 34.8L20 40L18.2 34.8L13 33L18.2 31.2L20 26Z"
        fill={colors.sub}
        fillOpacity="0.45"
      />
      {/* Micro círculos y puntos */}
      <circle cx="62" cy="39" r="2.2" stroke={colors.main} strokeWidth="1.2" strokeOpacity="0.55" />
      <circle cx="31" cy="46" r="1.4" fill={colors.main} fillOpacity="0.55" />
      <circle cx="29" cy="14" r="1.4" fill={colors.sub} fillOpacity="0.45" />
    </svg>
  );
};
