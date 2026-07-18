export const USER_NAV_SECTIONS = [
  {
    label: 'CORE',
    items: [
      { to: '/', icon: 'bi-bar-chart-line-fill', label: 'Dashboard', end: true },
      { to: '/trades', icon: 'bi-journal-text', label: 'Trades' },
      { to: '/profile', icon: 'bi-person-circle', label: 'Profile' },
    ],
  },
];

export const ADMIN_NAV_SECTIONS = [
  {
    label: 'ADMIN',
    items: [
      { to: '/admin', icon: 'bi-speedometer2', label: 'Overview', end: true },
      { to: '/admin/users', icon: 'bi-people-fill', label: 'Users' },
      { to: '/admin/trades', icon: 'bi-clipboard-data-fill', label: 'All Trades' },
    ],
  },
];
