const paths = {
  home: 'M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z',
  house: 'M6 21V4h12v17M10 8h1.5M12.5 8H14M10 12h1.5M12.5 12H14M10 16h4v5h-4z',
  paper: 'M6 3.5h8l4 4V20.5H6zM9 12h6M9 15.5h6M9 8.5h2',
  box: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9',
  coin: 'M5 7h14v12H5zM5 7l2-3h10l2 3M9 11a3 3 0 0 0 6 0',
  back: 'M15 5l-7 7 7 7',
  edit: 'M5 19l1-4L16 5l3 3L9 18z',
  close: 'M6 6l12 12M18 6 6 18',
  calendar: 'M5 6h14v14H5zM5 10h14M9 3.5V7M15 3.5V7',
}

export type IconName = keyof typeof paths

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
)
