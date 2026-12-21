const icons = {
  quill: <>
    <path d="M14 2h8v8h-2v3h-3v3h-3v2H8v2H6v2H2v-3h2v-2h2v-6h2V8h2V6h2V4h2Z"/>
    <path fill="#baa1ff" d="M14 5h5v5h-2v3h-4v2H8v-4h2V9h2V7h2Z"/>
    <path fill="#fff" d="M15 4h5v2h-5v2h-2v2h-2v2H9v-2h2V8h2V6h2Z"/>
    <path fill="#6549a7" d="M15 9h2v2h-2v2h-2v2h-2v2H8v-2h3v-2h2v-2h2Z"/>
  </>,
  magnet: <>
    <path d="M2 3h8v11h4V3h8v13h-2v3h-3v2H7v-2H4v-3H2Z"/>
    <path fill="#f26052" d="M4 9h4v7h8V9h4v6h-2v2h-2v2H8v-2H6v-2H4Z"/>
    <path fill="#d4eeff" d="M4 5h4v3H4zm12 0h4v3h-4Z"/>
  </>,
  berry: <>
    <path d="M4 2h5v2h2V1h3v3h5v3h2v9h-3v3h-3v3H9v-3H6v-3H3V7h3V5H4Z"/>
    <path fill="#f15060" d="M5 9h14v6h-3v3h-2v2h-4v-2H8v-3H5Z"/>
    <path fill="#6aba4c" d="M7 4h2v2h5V5h3v2h-3v3h-4V8H7Z"/>
    <path fill="#fff4a2" d="M6 10h2v3H6zm5 4h2v2h-2zm4-3h2v2h-2Z"/>
  </>,
  moon: <>
    <path d="M9 2h6v3h-3v6h2v2h3v1h5v4h-3v2h-3v2H8v-2H5v-3H2V8h2V6h2V4h3Z"/>
    <path fill="#ffbd45" d="M9 5h1v7h2v2h3v2h4v1h-3v2H8v-2H6v-2H4V9h2V7h3Z"/>
    <path fill="#fff4a9" d="M7 8h2v6h2v2H7v-2H5v-4h2Z"/>
    <path fill="#e48436" d="M18 3h2v2h2v2h-2v2h-2V7h-2V5h2Z"/>
  </>,
  potion: <>
    <path d="M7 1h10v6h-1v2h3v2h2v9h-3v2H6v-2H3v-9h2V9h3V7H7Z"/>
    <path fill="#e9fff6" d="M10 7h4v4h3v1h2v6h-3v2H8v-2H5v-6h2v-1h3Z"/>
    <path fill="#1dc9b2" d="M5 13h5v2h3v-2h6v5h-3v2H8v-2H5Z"/>
    <path fill="#f0a045" d="M9 3h6v2H9Z"/><path fill="white" d="M7 13h2v4H7zm8 3h2v2h-2Z"/>
  </>,
  sprout: <>
    <path d="M1 4h8v2h3V4h3V2h8v8h-3v2h-6v7h4v3H6v-3h5v-5H5v-2H3v-2H1Z"/>
    <path fill="#61bc5e" d="M3 6h5v2h2v4H6v-2H3zm11 0h2V4h5v5h-3v1h-4Z"/>
    <path fill="#d0f673" d="M4 6h4v2H4zm12-2h5v2h-5Z"/>
  </>,
  mail: <>
    <path d="M1 4h22v16H1Z"/><path fill="#fff2ce" d="M3 6h18v12H3Z"/>
    <path fill="#e3a368" d="M3 7h3v2h3v2h6V9h3V7h3v3h-3v2h-3v2H9v-2H6v-2H3Z"/>
    <path fill="#d94d49" d="M9 10h6v5H9Z"/>
  </>,
  stall: <>
    <path d="M4 2h16v3h1v2h1v2h1v4h-2v9H3v-9H1V9h1V7h1V5h1Z"/>
    <path fill="#e8674f" d="M5 4h14v2h1v2h1v3h-3v-1h-4v1h-4v-1H6v1H3V8h1V6h1Z"/>
    <path fill="#fff6d3" d="M8 4h2v7H6V8h1V6h1zm6 0h2v2h1v2h1v3h-4Z"/>
    <path fill="#f3b565" d="M5 12h2v5h10v-5h2v8H5Z"/>
    <path fill="#fff3a8" d="M5 17h14v1H5zm4-3h3v2H9Z"/>
  </>,
  lamp: <>
    <path d="M9 1h6v2h2v4h2v2h2v2h-2v7h2v4H3v-4h2v-7H3V9h2V7h2V3h2Z"/>
    <path fill="#cf6137" d="M7 7h10v2H7zM5 19h14v2H5Z"/>
    <path fill="#ffbf40" d="M10 3h4v2h-4zm-3 8h10v6H7Z"/>
    <path fill="#fffad4" d="M11 9h2v3h2v3h-2v2h-2v-2H9v-3h2Z"/>
  </>,
  glass: <>
    <path d="M4 2h16v4h-2v4h-2v2h-2v1h2v2h2v3h2v4H4v-4h2v-3h2v-2h2v-1H8v-2H6V6H4Z"/>
    <path fill="#68c6e1" d="M6 3h12v2H6zm0 16h12v2H6Z"/>
    <path fill="#f2ffff" d="M8 6h8v3h-2v2h-4V9H8zm3 7h2v2h2v3H9v-3h2Z"/>
    <path fill="#ffac32" d="M8 7h8v2h-2v2h-4V9H8zm3 5h2v5h3v1H8v-1h3Z"/>
  </>,
  cup: <>
    <path d="M5 2h14v2h4v7h-2v2h-4v2h-3v3h3v2h2v3H5v-3h2v-2h3v-3H7v-2H3v-2H1V4h4Z"/>
    <path fill="#ffb632" d="M7 4h10v7h-2v2H9v-2H7zm4 9h2v6h-2zm-3 6h8v2H8ZM3 6h2v4H3zm16 0h2v4h-2Z"/>
    <path fill="#fff7ac" d="M7 4h8v2H7zm1 2h2v5H8zm2 13h3v2h-3Z"/>
  </>,
  palace: <>
    <path d="M2 5h2V3h2v2h2v3h2V4h1V2h2v2h1v4h2V5h2V3h2v2h2v16H2Z"/>
    <path fill="#75acf2" d="M3 7h4v3H3zm14 0h4v3h-4zm-6-1h2v4h-2Z"/>
    <path fill="#ffedb1" d="M4 12h2v7H4zm14 0h2v7h-2zm-10 0h8v7h-2v-4h-4v4H8Z"/>
  </>,
  library: <>
    <path d="M2 4h5v1h3v1h4V5h3V4h5v15h-6v1h-2v1h-4v-1H8v-1H2Z"/>
    <path fill="#fff4c6" d="M4 6h3v1h3v1h1v10H9v-1H4zm16 0h-3v1h-3v1h-1v10h2v-1h5Z"/>
    <path fill="#d99751" d="M5 9h4v2H5zm10 0h4v2h-4zm0 4h4v1h-4zm-10 0h4v1H5Z"/>
  </>,
  decks: <>
    <path d="M2 7h4V3h16v15h-4v4H2Z"/>
    <path fill="#80b6fb" d="M8 5h12v11h-2V7H8Z"/>
    <path fill="#e1f3ff" d="M4 9h12v11H4Z"/><path fill="#5386cf" d="M9 10h2v2h2v2h2v1h-2v2h-2v2H9v-2H7v-2H5v-1h2v-2h2Z"/>
  </>,
  favorites: <>
    <path d="M10 2h4v4h2v2h6v4h-2v2h-2v3h1v5h-4v-2h-2v-1h-2v1H9v2H5v-5h1v-3H4v-2H2V8h6V6h2Z"/>
    <path fill="#ffbc3d" d="M11 5h2v3h2v2h5v1h-2v2h-2v4h1v2h-2v-2H9v2H7v-2h1v-4H6v-2H4v-1h5V8h2Z"/>
    <path fill="#fff4a9" d="M11 8h2v3h-2zm-3 3h3v2H8Z"/>
  </>,
  games: <>
    <path d="M4 5h6v1h4V5h6v2h2v3h1v9h-5v-2h-2v-2H8v2H6v2H1v-9h1V7h2Z"/>
    <path fill="#a4cdfc" d="M5 7h4v1h6V7h4v2h1v3h1v5h-2v-2h-2v-2H7v2H5v2H3v-5h1V9h1Z"/>
    <path d="M6 8h2v2h2v2H8v2H6v-2H4v-2h2Z"/><path fill="#d14246" d="M15 11h2v2h-2zM17 8h2v2h-2Z"/>
  </>,
  coin: <>
    <path fill="#773e2b" d="M8 2h8v2h3v3h2v10h-2v3h-3v2H8v-2H5v-3H3V7h2V4h3Z"/>
    <path fill="#ffaa19" d="M8 4h8v2h2v2h1v8h-1v2h-2v2H8v-2H6v-2H5V8h1V6h2Z"/>
    <path fill="#ffe85c" d="M8 4h8v2h2v2h-3v8h-2v2H8v-2H6V8h2Z"/>
    <path fill="#cb711c" d="M10 7h4v10h-4Z"/><path fill="#fffcd9" d="M8 6h3v2H8zM6 8h2v4H6zm6 0h2v7h-2Z"/>
  </>,
  trail: <>
    <path d="M5 2h14v2h2v16h-2v2H5v-2H3V4h2Z"/>
    <path fill="#86cfff" d="M5 4h14v16H5Z"/>
    <path fill="#fff0a2" d="M11 5h2v4h2v2h3v2h-3v2h-2v4h-2v-4H9v-2H6v-2h3V9h2Z"/>
    <path fill="#e79834" d="M11 10h2v4h-2Z"/>
  </>,
  gem: <>
    <path d="M6 3h12v2h2v3h2v5h-2v2h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-2H2V8h2V5h2Z"/>
    <path fill="#6e6bda" d="M4 10h16v2h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4Z"/>
    <path fill="#82dffd" d="M6 5h12v2h2v2H4V7h2zm3 6h6v3h-2v3h-2v-3H9Z"/>
    <path fill="#fff" d="M8 5h4v2H8zM6 7h2v2H6Z"/>
  </>,
  paw: <>
    <path d="M2 8h4v5H2zm5-5h4v6H7zm6 0h4v6h-4zm5 5h4v5h-4zm-9 3h6v2h2v2h2v5h-2v2h-4v-1h-2v1H7v-2H5v-5h2v-2h2Z"/>
    <path fill="#ff9981" d="M10 13h4v2h2v2h1v3h-3v-1h-4v1H7v-3h1v-2h2Z"/>
  </>,
  flag: <>
    <path d="M5 2h2v1h6v2h8v10h-9v-2H7v7h3v2H2v-2h3Z"/>
    <path fill="#ee6953" d="M7 5h5v2h7v6h-5v-2H7Z"/><path fill="#ffdb76" d="M8 6h2v4H8Z"/>
  </>,
};

export function PixelIcon({ name, size = 24 }: { name: keyof typeof icons; size?: number }) {
  return <svg aria-hidden="true" className="pixel-icon" width={size} height={size}
    viewBox="0 0 24 24" fill="#203557" shapeRendering="crispEdges">{icons[name]}</svg>;
}
