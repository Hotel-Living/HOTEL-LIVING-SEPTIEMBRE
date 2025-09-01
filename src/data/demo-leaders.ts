export type DemoLeader = {
  slug: string;
  full_name: string;
  age: number;
  city: string;
  country: string;
  bio: string;
  affinity: string;
  activities: string[];
  avatar_url: string;
  hotel_id?: string; // will be hydrated from approved hotels
};

// Initial seed (demo only). Hotel IDs are hydrated at runtime with approved hotels.
export const DEMO_LEADERS: DemoLeader[] = [
  {
    slug: 'laura-campos',
    full_name: 'Laura Campos',
    age: 29,
    city: 'Barcelona',
    country: 'España',
    bio: 'Organiza experiencias urbanas para nómadas digitales.',
    affinity: 'Remote work',
    activities: ['Cafés con laptop', 'Arte contemporáneo', 'Running'],
    avatar_url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=800&auto=format&fit=crop'
  },
  {
    slug: 'diego-mendez',
    full_name: 'Diego Méndez',
    age: 34,
    city: 'Ciudad de México',
    country: 'México',
    bio: 'Explorador gastronómico y amante de la cultura local.',
    affinity: 'Food & Local Culture',
    activities: ['Street food tours', 'Mercaditos', 'Fotografía'],
    avatar_url: '/src/assets/diego-mendez-avatar.jpg'
  },
  {
    slug: 'sofia-ribeiro',
    full_name: 'Sofia Ribeiro',
    age: 31,
    city: 'Lisboa',
    country: 'Portugal',
    bio: 'Creadora de grupos de bienestar y yoga en destinos soleados.',
    affinity: 'Wellness & Yoga',
    activities: ['Yoga al amanecer', 'Caminatas costeras', 'Brunch saludable'],
    avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop'
  },
  {
    slug: 'andrei-lucian',
    full_name: 'Andrei Lucian',
    age: 38,
    city: 'Cluj-Napoca',
    country: 'România',
    bio: 'Conecta profesionales tech con experiencias de naturaleza.',
    affinity: 'Tech & Nature',
    activities: ['Hiking', 'Coworking pop-ups', 'Catas locales'],
    avatar_url: 'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?q=80&w=800&auto=format&fit=crop'
  },
  {
    slug: 'martina-bianchi',
    full_name: 'Martina Bianchi',
    age: 27,
    city: 'Milano',
    country: 'Italia',
    bio: 'Curadora de experiencias artísticas y de diseño.',
    affinity: 'Art & Design',
    activities: ['Museos', 'Rutas de diseño', 'Sketch & coffee'],
    avatar_url: '/src/assets/martina-bianchi-avatar.jpg'
  },
  {
    slug: 'bruno-silva',
    full_name: 'Bruno Silva',
    age: 33,
    city: 'Rio de Janeiro',
    country: 'Brasil',
    bio: 'Lidera grupos de aventura suave y playas tranquilas.',
    affinity: 'Beach & Soft Adventure',
    activities: ['Senderismo leve', 'Playas escondidas', 'Fotografía al atardecer'],
    avatar_url: '/src/assets/bruno-silva-avatar.jpg'
  },
  {
    slug: 'emma-williams',
    full_name: 'Emma Williams',
    age: 30,
    city: 'Dublin',
    country: 'Ireland',
    bio: 'Conecta viajeros sociales con cafés, música y cowork.',
    affinity: 'Social & Music',
    activities: ['Live sessions', 'Pub culture', 'Cowork jams'],
    avatar_url: '/src/assets/emma-williams-avatar.jpg'
  }
];
