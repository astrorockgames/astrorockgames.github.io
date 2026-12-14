import careers from '../../content/careers.json';

export const SITE = {
  name: 'Astro Rock Games',
  email: 'astrorockgames@gmail.com',
  location: 'India',
  description:
    'Astro Rock Games is an independent game studio making playful games for mobile, VR, mixed reality and PC.',
};

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/games/', label: 'Our Games' },
  { href: '/about', label: 'About Us' },
  ...(careers.showPage ? [{ href: '/careers', label: 'Careers' }] : []),
  { href: '/contact', label: 'Contact' },
];
