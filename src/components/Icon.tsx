const paths = {
  home: 'M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z',
  house: 'M6 21V4h12v17M10 8h1.5M12.5 8H14M10 12h1.5M12.5 12H14M10 16h4v5h-4z',
  paper: 'M6 3.5h8l4 4V20.5H6zM9 12h6M9 15.5h6M9 8.5h2',
  box: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9',
  coin: 'M5 7h14v12H5zM5 7l2-3h10l2 3M9 11a3 3 0 0 0 6 0',
  back: 'M15 5l-7 7 7 7',
  edit: 'M5 19l1-4L16 5l3 3L9 18z',
  close: 'M6 6l12 12M18 6 6 18',
  sofa: 'M5 11V8.5A2.500 2.500 0 0 1 7.500 6h9A2.500 2.500 0 0 1 19 8.500V11M3.500 11.500a1.500 1.500 0 0 1 3 0V14h11v-2.500a1.500 1.500 0 0 1 3 0V18h-17zM6 18v1.500M18 18v1.500',
  link: 'M10 14a4 4 0 0 0 5.700 0l2.800-2.800a4 4 0 0 0-5.700-5.700L11.500 6.800M14 10a4 4 0 0 0-5.700 0l-2.800 2.800a4 4 0 0 0 5.700 5.700l1.300-1.300',
  calendar: 'M5 6h14v14H5zM5 10h14M9 3.5V7M15 3.5V7',
}

export type IconName = keyof typeof paths

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
)
